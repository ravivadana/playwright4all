import { walkThrough } from '../00-shared-scenarios/link-locator.js';
import { handleErrorResponse } from './error-handle.js';
import commonData from '../data/common-data.json';
import { expect, chromium } from '@playwright/test';
import login from '../00-setup/login.js';
import { scanData, scanPaymentsPages, scanJsFiles, getAllFrames } from '../00-shared-scenarios/scan-content.js';

export const navigate = async (page, url, module, level) => {
  if (!page || !url) {
    throw new Error(`error occure while accessing ${await page.url}}`);
  }

  await page.waitForLoadState('load');
  await navigateToPage(page, url);
  await walkThrough(page, module, level);
};
export const navigateToPage = async function (page, url) {
    if (page.isClosed()) return;
    try {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
} catch (err) {
  if (page.isClosed()) return;
  throw err;
}
    const laNotificationPopUp = page.getByText('LA Network Notification').first();

    // Popup handling must never abort the run: a loose getByText can match
    // multiple nodes (strict-mode throw) and isVisible() doesn't poll, so guard it.
    if (await laNotificationPopUp.isVisible().catch(() => false)) {
        await page.locator("button[title='close']").first().click().catch(() => {});
    }


    // await page.waitForLoadState('domcontentloaded');
    // await page.waitForTimeout(1000);
    // const laNotificationPopUp=await page.getByText("LA Network Notification");
    // if (laNotificationPopUp!== undefined &&
    //     laNotificationPopUp!==null &&
    //     await laNotificationPopUp.isVisible()) {
    //     await page.locator("button[title='close']")?.click();
    // }

    const currentPageUrl = await page.url();
    //await scanData(page);
    //await scanPaymentsPages(page);
    //await scanJsFiles(page,commonData.scanJsFile);
    await getAllFrames(page, page.mainFrame());
    if (currentPageUrl.indexOf("login.asp") > -1 && commonData.CompanyPrefernceLoaded === 1) {
        // Session expired -> re-authenticate instead of killing the whole runner.
        // process.exit(1) here force-kills the Playwright process and makes whatever
        // test is mid-action report a misleading "Test ended" on an unrelated line.
        await login(page);
        await page.goto(url, { waitUntil: 'domcontentloaded' });
    }
    page.on('console', msg => {
        if (msg.type() === 'error' || msg.type==='warn') {
            handleErrorResponse(page, msg);
        }
    });
}