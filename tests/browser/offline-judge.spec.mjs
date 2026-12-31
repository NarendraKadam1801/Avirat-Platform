import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

test('offline judge file: source-matched evidence and model work without internet', async ({page,context},testInfo)=>{
 const expected=JSON.parse(readFileSync('docs/demo-impact-results.json','utf8'));
 const errors=[],external=[];
 page.on('pageerror',err=>errors.push(err.message));
 page.on('request',req=>{if(/^https?:/i.test(req.url()))external.push(req.url());});
 await context.setOffline(true);
 await page.goto(pathToFileURL(resolve('docs/judge-offline.html')).href);
 await expect(page.getByRole('heading',{name:'One identity. A lifetime of trusted records.'})).toBeVisible();
 await expect(page.getByText('Offline evidence, not the live application.',{exact:true})).toBeVisible();
 expect(JSON.parse(await page.locator('#recorded-evidence').textContent())).toEqual(expected);
 await expect(page.locator('#lookup-count')).toHaveText(String(expected.verifiedScopedLookupRequests));
 await expect(page.locator('#p50')).toHaveText(expected.measuredLocalMs.p50.toFixed(2)+' ms');
 await expect(page.locator('#step-title')).toHaveText(expected.verifiedLifecycleWalkthrough[0].step);
 await expect(page.getByRole('button',{name:'Previous',exact:true})).toBeDisabled();
 for(let i=1;i<expected.verifiedLifecycleWalkthrough.length;i++){
   await page.getByRole('button',{name:'Next',exact:true}).click();
   await expect(page.locator('#step-result')).toHaveText(expected.verifiedLifecycleWalkthrough[i].result);
 }
 await expect(page.getByRole('button',{name:'Next',exact:true})).toBeDisabled();
 await expect(page.getByText(/unauthorized health write rejected \(403\)/)).toBeVisible();
 await page.getByRole('button',{name:/Step 1:/}).click();
 await expect(page.locator('#step-title')).toHaveText(expected.verifiedLifecycleWalkthrough[0].step);
 await expect(page.locator('#before-entries')).toHaveText(String(expected.before.manuallyEnteredValues));
 await expect(page.locator('#after-entries')).toHaveText(String(expected.after.manuallyEnteredValues));
 await page.getByRole('slider').press('End');
 await expect(page.locator('#visit-count')).toHaveText('25');
 await expect(page.locator('#before-entries')).toHaveText('75');
 await expect(page.locator('#after-entries')).toHaveText('25');
 await expect(page.locator('#saving')).toHaveText('50 values and 25 copies avoided (model)');
 await page.getByRole('slider').press('Home');
 await expect(page.locator('#saving')).toHaveText('2 values and 1 copy avoided (model)');
 await page.getByRole('button',{name:'Reset to tested scenario'}).click();
 await expect(page.locator('#before-entries')).toHaveText(String(expected.before.manuallyEnteredValues));
 await expect(page.locator('#saving')).toHaveText('10 values and 5 copies avoided (model)');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 expect(errors).toEqual([]);
 expect(external).toEqual([]);
 await page.screenshot({path:testInfo.outputPath('offline-judge.png'),fullPage:true});
});
