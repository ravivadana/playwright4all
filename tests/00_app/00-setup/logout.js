import { expect, chromium } from '@playwright/test';
import exp from 'constants';
import commonData from '../data/common-data.json'

export default async function logout(page) {
  const config = require('../../../playwright.config.js');

  const storageState = config.use.storageState;
  //const browser = await chromium.launch();
  
  // Click the log out button
  let logOutLink=await page.locator('a[href="/admin/logout.asp"]');
  if(logOutLink!==undefined && logOutLink!==null){
    commonData.CompanyPrefernceLoaded=0;
   await logOutLink.click();
  }

  //await expect(page.locator(`div.form-main-title`)).toBeVisible();

  // await page.context().addCookies(JSON.parse(await page.context().storageState({ path: storageState })));
  //await browser.close();
}
