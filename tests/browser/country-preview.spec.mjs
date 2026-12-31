import {test,expect} from '@playwright/test';

test('national-only country policy sandbox: change defaults, preview and discard without policy mutation',async({page},testInfo)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const openNav=async()=>{const toggle=page.getByRole('button',{name:'Open navigation'});if(await toggle.isVisible())await toggle.click();await expect(page.getByRole('navigation',{name:'Workspace navigation'})).toBeVisible();};
 const enter=async profile=>{
  await page.getByRole('button',{name:'Government',exact:true}).click();
  await page.getByLabel('Choose planning role').selectOption(profile);
  await page.getByRole('button',{name:'Enter government demonstration'}).click();
  await expect(page.getByRole('heading',{name:'Government planning dashboard'})).toBeVisible();
  await openNav();
  await page.getByRole('navigation',{name:'Workspace navigation'}).getByRole('button',{name:'Country configuration',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Country configuration',exact:true})).toBeVisible();
 };
 await page.goto('/');await enter('national-planner');
 await expect(page.getByRole('heading',{name:'Country policy sandbox',exact:true})).toBeVisible();
 const original=await page.evaluate(async()=>{const r=await fetch('/api/government/country');if(!r.ok)throw new Error('Country endpoint '+r.status);return r.json();});
 expect(original.selected.id).toBe('avirat');
 await expect(page.getByLabel('Base fictional country')).toHaveValue('avirat');
 await page.getByLabel('Base fictional country').selectOption('meridia');
 await expect(page.getByLabel('Draft locale')).toHaveValue('en-GB');
 await expect(page.getByLabel('Draft currency')).toHaveValue('XMC');
 await expect(page.getByLabel('Voter review age')).toHaveValue('19');
 await page.getByLabel('Voter review age').fill('20');
 await page.getByLabel('School entry age').fill('7');
 const pending=page.waitForResponse(r=>r.url().endsWith('/api/government/country-preview')&&r.request().method()==='POST');
 await page.getByRole('button',{name:'Preview draft',exact:true}).click();
 const response=await pending;expect(response.status()).toBe(200);
 const request=response.request().postDataJSON();expect(request.baseCountry).toBe('meridia');expect(request.draft.voterAge).toBe(20);expect(request.draft.schoolEntryAge).toBe(7);
 const report=await response.json();expect(report.base.id).toBe('meridia');expect(Array.isArray(report.settings)).toBe(true);expect(Array.isArray(report.effects)).toBe(true);
 await expect(page.getByRole('region',{name:'Draft preview result',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Draft settings comparison',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Illustrative review effects',exact:true})).toBeVisible();
 await expect(page.getByLabel('School entry age')).toHaveValue('7');
 await expect(page.getByText('Preview only. Active configuration is unchanged.',{exact:true})).toBeVisible();
 const afterward=await page.evaluate(async()=>{const r=await fetch('/api/government/country');if(!r.ok)throw new Error('Country endpoint '+r.status);return r.json();});expect(afterward.selected).toEqual(original.selected);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('country-policy-sandbox.png'),fullPage:true});
 await page.getByLabel('Base fictional country').selectOption('avirat');
 await expect(page.getByRole('region',{name:'Draft preview result',exact:true})).toHaveCount(0);
 await expect(page.getByLabel('School entry age')).toHaveValue('5');
 await page.getByLabel('School entry age').fill('6');
 await page.getByRole('button',{name:'Discard draft',exact:true}).click();
 await expect(page.getByLabel('School entry age')).toHaveValue('5');
 for(const profile of ['district-collector','state-education']){
  await page.getByRole('button',{name:'Sign out',exact:true}).click();await enter(profile);
  await expect(page.getByRole('heading',{name:'Country policy sandbox',exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Preview draft',exact:true})).toHaveCount(0);
 }
 expect(errors).toEqual([]);
});
