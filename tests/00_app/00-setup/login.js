import { expect, chromium } from '@playwright/test';
import commonData from '../data/common-data.json';
import {initializeEnvData} from '../00-shared-scenarios/env-data.js';
import {getCommonData} from '../00-shared-scenarios/common-data.js';
import { navigateToPage } from '../00-shared-scenarios/navigation.js';

export default async function login(page, isExternal) {
  return;
  const config = require('../../../playwright.config.js');
  if(commonData.ENV_DATA.LA_WEB_BASE_URL===undefined){
    await initializeEnvData(process.env.ENV,false);
  }
  const baseURL = commonData.ENV_DATA.LA_WEB_BASE_URL;
  const storageState = config.use.storageState;
  const browser = await chromium.launch();
  const loginPageUrl = baseURL + '/admin/login.asp';
  await navigateToPage(page,loginPageUrl);

  var pageUrl = page.url();
  if (pageUrl !== loginPageUrl) {
    await page.waitForTimeout(100);
    if (commonData.CompanyPrefernceLoaded === 0) {
      await getCommonData(page, isExternal);
    }
    await browser.close();
    return;
  }

  //   fill in the login form
  await page.getByPlaceholder('Username').fill(commonData.ENV_DATA.UserId);
  await page.getByPlaceholder('Password').fill(commonData.ENV_DATA.Password);

  //   click the login button
  await page.getByRole('button', { name: 'LOG IN' }).click();

  //   wait for network idle
  //await page.waitForLoadState('networkidle');
  //await expect(page.locator(`a[aria-label="Reservations"] div`)).toBeVisible();
  await page.waitForResponse(res => res.status() === 200);
  if (commonData.CompanyPrefernceLoaded === 0) {
    await getCommonData(page, isExternal);
  }
 
  //   save storage state
  await page.context().storageState({ path: storageState });
  await browser.close();


}


