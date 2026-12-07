import { test } from '@playwright/test';
import login from '../00-setup/login.js';
import logout from '../00-setup/logout.js';
import {commonData} from  '../data/common-data.json'
import {AppWebNavigation} from '../00-shared-scenarios/app-navigation.js';
import { Reporter, TestCase, TestResult, FullResult, FullConfig, Suite } from "@playwright/test/reporter";

test.beforeEach(async ({ page }) => {
    await login(page);
});

test.afterEach(async ({ page }) => {
    //await logout(page);
});

test.afterAll(async()=>{
 
})

test.describe('Web APP', async () => {
     test('Navigation', async ({ page }, testInfo) => {
        testInfo.setTimeout(testInfo.timeout*2);
        await AppWebNavigation(page,commonData)
     });
});