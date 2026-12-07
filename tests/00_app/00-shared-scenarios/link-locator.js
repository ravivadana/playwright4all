import { walkThroughFieldsVisibility } from "./walkthrough-visibility";
import {handleErrorResponse} from './error-handle.js';
import commonData from '../data/common-data.json';
const locateText = async function (container, item) {
  let existedItem = await container.locator(`text=${item}`);
  if (existedItem !== undefined &&
    existedItem !== null &&
    await existedItem.first().isVisible()) {
    await existedItem.first().highlight();
    await existedItem.first().click();
  }
}

const locateExactText = async function (container, item, isExact) {
  var existedItem = await container.getByText(item, { exact: isExact });
  if (existedItem !== undefined && existedItem !== null && await existedItem.isVisible()) {
    await existedItem.highlight();
    await existedItem.click();
  }
  else {
    await locateText(container, item);
  }
}
const itemPath = function (itemName, level) {
  console.log("    ".repeat(level), '└──>', itemName);
}
export const walkThrough = async function (page, navModule, level) {
  await page.waitForLoadState('domcontentloaded');
  page.on('console', msg => {
    if (msg.type() === 'error') {
      handleErrorResponse(page, msg);
    }
  });
  const moduleName = navModule.name;
  const modules = navModule.menuitems;
  if (modules?.length !== undefined) {
    console.log("   ".repeat(level), `└──> ${moduleName}  Subnav Items:`, modules?.length);
  }
  if (modules !== null && modules !== undefined) {
    for (const module of modules) {
      try {
        if (module.containerSelector !== undefined) {
          let containerSelector = page.locator(`${module.containerSelector}`);
          if (module.exact !== undefined) {
            itemPath(module.name, level);
            await locateExactText(containerSelector, module.name, module.exact);
          }
          else {
            itemPath(module.name, level);
            await locateText(page, module.name);
          }
        }
        else {
          if (module.exact !== undefined) {
            itemPath(module.name, level);
            await locateExactText(page, module.name, module.exact);
          }
          else {
            itemPath(module.name, level);
            await locateText(page, module.name);
          }
        }
        if (module.fields !== undefined && module.fields.length > 0) {
          let fieldsContainer = await page.locator(module.fieldsContainer);
          if (module.fieldsInIframe === true) {
            fieldsContainer = await page.frameLocator(module.fieldsContainer);
          }
          if (module.isList !== undefined && module.isList === true) {
              const selectItem=await page.locator(module.listItemSelector);
              if(selectItem!==undefined && selectItem!==null){
                const selectOptions=await selectItem.locator("option").all();
                if(selectOptions.length>0){
                  if(selectOptions[0].indexOf("No ")>-1){
                    continue;
                  }
                  await selectItem.selectOption({ index: 0 });
                  await page.getByRole("button", { name: module.editSelectorValue }).click();
                  await page.waitForLoadState('networkidle');
                  if(module.timeoutToLoad!==undefined && 
                    module.timeoutToLoad!==null){
                      await page.waitForTimeout(parseInt(module.timeoutToLoad));
                    }
                }
              }
          }
          await page.waitForLoadState('networkidle');
          await walkThroughFieldsVisibility(fieldsContainer, module.fields, level);
        }
        if (commonData.ENV_DATA.TEST_TYPE.indexOf("UPDATE") > -1) {
          if (module.submitSelectorValue !== undefined) {
            let buttonUpdate = await page.getByRole("button", { name: module.submitSelectorValue });
            if (buttonUpdate === undefined || buttonUpdate === null) {
              buttonUpdate = await page.getByText(module.submitSelectorValue);
            }
            try {
              if(buttonUpdate!==null && await buttonUpdate.isVisible()){
                buttonUpdate.click();
              }
            }
            catch (error) {
              //buttonUpdate.click();
            }
            finally {
              await itemPath(`${module.submitSelectorValue} ⏎`, (level + 1));
            }
          }
        }
        if (module.menuitems !== undefined) {         
          await walkThrough(page, module, (level + 1));
        }
        if (module.isBackRequired === true) {
          await page.goBack();
        }
        await page.waitForTimeout(1000);
      }
      catch (error) {
       // console.log(error);
        continue;
      }
    }
  }
}