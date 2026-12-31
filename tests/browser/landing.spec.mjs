import {test,expect} from '@playwright/test';

test('updated public landing page presents governed features and preserves portal access',async({page},testInfo)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await expect(page.getByRole('heading',{name:/Every chapter, connected/i})).toBeVisible();
 const main=page.getByRole('main');
 const labels=['Access citizen portal','Institution portal','Government planning portal'];
 for(const label of labels)await expect(main.getByRole('button',{name:label,exact:true})).toBeVisible();
 const scenario=page.getByRole('complementary',{name:'Fictional education planning example'});
 await expect(scenario).toBeVisible();
 await expect(scenario.getByText('Fictional national sample · 2027',{exact:true})).toBeVisible();
 await expect(scenario.getByText('3,483',{exact:true})).toBeVisible();
 await expect(scenario.getByText('Model, not mandate.',{exact:true})).toBeVisible();
 const features=page.getByRole('region',{name:'A record is only the beginning.'});
 for(const label of ['Intelligence brief','Education capacity simulator','Life tasks','Trust quality','Country policy sandbox']){
  await expect(features.getByRole('heading',{name:label,exact:true})).toBeVisible();
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await main.getByRole('button',{name:'Access citizen portal',exact:true}).focus();
 await expect(main.getByRole('button',{name:'Access citizen portal',exact:true})).toBeFocused();
 await page.screenshot({path:testInfo.outputPath('updated-landing.png'),fullPage:true});
 await main.getByRole('button',{name:'Access citizen portal',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Citizen sign in'})).toBeVisible();
 await page.getByRole('button',{name:'Return home',exact:true}).click();
 await page.getByRole('main').getByRole('button',{name:'Institution portal',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Organization sign in'})).toBeVisible();
 await page.getByRole('button',{name:'Return home',exact:true}).click();
 await page.getByRole('main').getByRole('button',{name:'Government planning portal',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Government official sign in'})).toBeVisible();
 await page.getByLabel('Choose planning role').selectOption('district-collector');
 await page.getByRole('button',{name:'Enter government demonstration'}).click();
 await expect(page.getByRole('heading',{name:'Government planning dashboard'})).toBeVisible();
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
 await expect(page.getByRole('heading',{name:/Every chapter, connected/i})).toBeVisible();
 expect(errors).toEqual([]);
});
