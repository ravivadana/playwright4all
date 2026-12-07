import { getTestData } from './api-connect.js';
import commonData from '../data/common-data.json';
import { test, expect } from '@playwright/test';
import modules from '../data/nav-data.json';
import { navigateToPage } from './navigation';
import { getJsonListFromTable } from './data-utility';
import { scanJsFiles } from './scan-content';
const fs = require('fs').promises;
const path = require('path');

export const getCommonData = async function (page, isExternal) {
  const data_model_file=`${process.env.ENV}-common-data-model.json`
  const filePath = path.join(__dirname, '..', 'models', data_model_file);
  const fileExists = await fs
    .access(filePath)
    .then(() => true)
    .catch(() => false);
  if (fileExists) {
    const fileContents = await fs.readFile(filePath, 'utf8');
    Object.assign(commonData, JSON.parse(fileContents));
    console.log(`common data loaded from ${data_model_file}`);
    return;
  } 
  
  //states
  const statesUrl = modules.menuitems.find(mi => mi.name == "States/Provinces").url;
  await navigateToPage(page, `${commonData.ENV_DATA.LA_WEB_BASE_URL}/${statesUrl}`);
  const statesForm = await page.locator("#statesForm");
  commonData.States = await getJsonListFromTable(page, statesForm);
  await fs.writeFile(filePath, JSON.stringify(commonData));
}