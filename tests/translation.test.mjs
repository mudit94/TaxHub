import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {translateSiteContent} from '../translation-api.mjs';

test('translation preserves protected amounts, tax years, codes and source URLs', () => {
  const context = vm.createContext({countries:[],queueMicrotask:() => {}});
  vm.runInContext(readFileSync(new URL('../site-translation.js',import.meta.url),'utf8'),context);
  const result = vm.runInContext(`(() => {
    const {template,protectedParts} = translationTemplate('IR35, GBP 12,570 for 2026/27. https://gov.uk/tax');
    return {template, restored:restoreTranslation(template,protectedParts), invalid:restoreTranslation('⟦0⟧',protectedParts)};
  })()`,context);
  assert.match(result.template,/⟦0⟧/);
  assert.doesNotMatch(result.template,/12,570|gov\.uk/);
  assert.equal(result.restored,'IR35, GBP 12,570 for 2026/27. https://gov.uk/tax');
  assert.equal(result.invalid,null);
});

test('translation service validates localized batch requests and matches output order', async t => {
  assert.equal((await translateSiteContent('{"locale":"en","texts":["Tax"]}','test')).status,400);
  assert.equal((await translateSiteContent('x'.repeat(18001),'test')).status,413);
  const fetch = t.mock.method(globalThis,'fetch',async (url, options) => {
    assert.equal(url,'https://api.openai.com/v1/responses');
    const request = JSON.parse(options.body);
    assert.equal(request.store,false);
    assert.match(request.instructions,/French/);
    assert.deepEqual(JSON.parse(request.input),['Tax','Income ⟦0⟧']);
    return Response.json({output:[{content:[{type:'output_text',text:JSON.stringify({translations:['Impôt','Revenu ⟦0⟧']})}]}]});
  });
  const body = JSON.stringify({locale:'fr',texts:['Tax','Income ⟦0⟧']});
  assert.deepEqual(await translateSiteContent(body,'test'),{status:200,translations:['Impôt','Revenu ⟦0⟧']});
  fetch.mock.mockImplementation(async () => Response.json({output:[{content:[{type:'output_text',text:'{"translations":["Impôt"]}'}]}]}));
  assert.equal((await translateSiteContent(body,'test')).status,502);
});
