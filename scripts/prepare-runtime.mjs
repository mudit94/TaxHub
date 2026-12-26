import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

// Keep the existing classic-script global scope and dependency ordering while
// the individual tools are progressively migrated to React components.
const scripts = [
  'data', 'advisor-directory', 'tax-schedules', 'tax-reliefs', 'ir35',
  'calculator', 'comparison', 'salary-comparator-model', 'salary-relocation', 'cost-of-living-uk-rents', 'cost-of-living-singapore-rents', 'cost-of-living', 'salary-comparator-charts', 'salary-report-pdf', 'salary-comparison-reports', 'salary-comparator', 'savings-country-details', 'savings', 'glossary', 'planning-country-data', 'planning',
  'filing', 'deadlines', 'scenarios', 'moving', 'quotes', 'global-search', 'homepage-ui', 'site-translation', 'app', 'chat-content', 'chat'
];
const sources = await Promise.all(scripts.map(name =>
  readFile(new URL(`../${name}.js`, import.meta.url), 'utf8')
));
const publicDirectory = new URL('../public/', import.meta.url);
await mkdir(publicDirectory, { recursive: true });
await writeFile(new URL('taxhub-runtime.js', publicDirectory), sources.join('\n;\n'));
await copyFile(new URL('../node_modules/jspdf/dist/jspdf.umd.min.js',import.meta.url),new URL('taxhub-pdf.js',publicDirectory));
await writeFile(new URL('deployment.json',publicDirectory),JSON.stringify({
  commit:process.env.COMMIT_REF || null,
  deployId:process.env.DEPLOY_ID || null
}));
