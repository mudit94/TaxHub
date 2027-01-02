import {expect,test} from '@playwright/test';

test('signed-in favorites are isolated from guest saves and other accounts',async ({page}) => {
  const member = id => ({id,email:id+'@example.com',role:'member'});
  let user = member('member-a');
  const writes = [];
  const favorites = new Map([['member-a',['IN']],['member-b',['US']]]);
  await page.addInitScript(() => localStorage.setItem('taxhub-favorites','["GB"]'));
  await page.route('https://**/*',route => route.abort());
  await page.route('**/api/account',route => route.fulfill({json:{enabled:true,user}}));
  await page.route('**/api/records',async route => {
    if (route.request().method() === 'GET') {
      return route.fulfill({json:{accountId:user.id,groups:[{category:'favorites',version:1,records:{'taxhub-favorites':favorites.get(user.id)}}]}});
    }
    const payload = route.request().postDataJSON();
    writes.push(payload);
    favorites.set(payload.accountId,payload.value);
    return route.fulfill({json:{category:'favorites',version:2}});
  });
  await page.goto('/#saved');
  await expect(page.getByRole('link',{name:'India',exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'United Kingdom',exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'Remove India from favorites'}).click();
  await expect(page.getByRole('link',{name:'India',exact:true})).toHaveCount(0);
  expect(writes).toEqual([{accountId:'member-a',key:'taxhub-favorites',value:[],versions:{favorites:1}}]);

  user = member('member-b');
  await page.reload();
  await expect(page.getByRole('link',{name:'United States',exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'India',exact:true})).toHaveCount(0);
  await page.goto('/#admin');
  await expect(page.getByText('Administrator access is required.')).toBeVisible();
  await expect(page.getByRole('button',{name:'Update access'})).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('taxhub-favorites'))).toBe('["GB"]');
});
