import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

// These scripts share the existing classic-script scope. Only the shell is
// loaded up front; the feature manifest supplies dependency order on demand.
const core = ['data', 'tax-schedules', 'account-storage', 'scenario-storage', 'feature-loader',
  'global-search', 'homepage-ui', 'site-translation', 'app'];
const features = {
  income: {scripts:['tax-reliefs', 'income-tax', 'tax-estimate-ui']},
  ir35: {scripts:['ir35']},
  calculator: {scripts:['calculator'], needs:['income','ir35']},
  comparison: {scripts:['comparison'], needs:['savings']},
  'salary-comparator': {scripts:['salary-comparator-model', 'salary-relocation',
    'cost-of-living-uk-rents', 'cost-of-living-singapore-rents', 'cost-of-living',
    'salary-comparator-charts', 'salary-report-pdf', 'salary-comparison-reports', 'salary-comparator'],
    needs:['income','ir35']},
  savings: {scripts:['savings-country-details', 'savings'], needs:['income','ir35']},
  glossary: {scripts:['glossary'], needs:['ir35']},
  advisors: {scripts:['advisor-directory'], needs:['ir35']},
  planning: {scripts:['planning'], needs:['ir35']},
  'planning-data': {scripts:['planning-country-data']},
  filing: {scripts:['filing'], needs:['planning','planning-data','income']},
  deadlines: {scripts:['deadlines'], needs:['planning','planning-data','income']},
  scenarios: {scripts:['scenarios'], needs:['income','ir35']},
  moving: {scripts:['moving'], needs:['ir35']},
  quotes: {scripts:['quotes'], needs:['ir35']},
  account: {scripts:['account']},
  chat: {scripts:['chat-content','chat'], needs:['glossary','savings','filing','deadlines','moving']}
};

async function readScripts(scripts) {
  return (await Promise.all(scripts.map(name =>
    readFile(new URL(`../${name}.js`, import.meta.url), 'utf8')
  ))).join('\n;\n');
}

const publicDirectory = new URL('../public/', import.meta.url);
await mkdir(new URL('taxhub-features/', publicDirectory), {recursive:true});
const manifest = Object.fromEntries(await Promise.all(Object.entries(features).map(async ([name,{scripts,needs = []}]) => {
  const source = await readScripts(scripts) + `\n;\ntaxHubLoadedFeatures.add(${JSON.stringify(name)});\n`;
  const version = createHash('sha256').update(source).digest('hex').slice(0,12);
  const path = `taxhub-features/${name}.js`;
  await writeFile(new URL(path,publicDirectory),source);
  return [name,{url:`/${path}?v=${version}`,needs}];
})));
await writeFile(new URL('taxhub-runtime.js', publicDirectory),
  `const taxHubFeatures = ${JSON.stringify(manifest)};\n` + await readScripts(core));
await copyFile(new URL('../node_modules/jspdf/dist/jspdf.umd.min.js',import.meta.url),new URL('taxhub-pdf.js',publicDirectory));
await writeFile(new URL('deployment.json',publicDirectory),JSON.stringify({
  commit:process.env.COMMIT_REF || null,
  deployId:process.env.DEPLOY_ID || null
}));
