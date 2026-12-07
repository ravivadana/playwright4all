import { expect } from '@playwright/test';

const itemPath = function (itemName, level) {
  console.log("    ".repeat(level), '--->', itemName);
}
export const walkThroughFieldsVisibility = async function (container, fields, level) {
  for (const field of fields) {
    const isExact = field.exact || false;
    const fieldVisibility = field.visibility || true;
    var fieldDom = null;
    if (field.selector !== undefined && field.selector !== null) {
      fieldDom = await container.locator(field.selector);
    }
    else if (field.getById !== undefined && field.getById !== null) {
      fieldDom = await container.locator(field.id);
    }
    else if (field.getByLabel !== undefined && field.getByLabel !== null) {
      fieldDom = await container.getByLabel(field.name, { exact: isExact });
    }
    else if (field.getByText !== undefined && field.getByText !== null) {
      var fieldDom = await container.getByText(field.name);
    }
    else if (field.getByRole !== undefined &&
      field.getByRole !== null &&
      field.roleType !== undefined &&
      field.roleType !== null) {
      var fieldDom = await container.getByRole(field.roleType, { name: field.name });
    }
    if (fieldDom !== undefined && fieldDom !== null) {
      if (await fieldDom.isVisible()) {
        await expect(await fieldDom).toBeVisible();
        //console.log("--->", field.name, "(Visible)")
        itemPath(`${field.name} (Visible)`, (level + 1));
      }
      else {
        await expect(await fieldDom).toBeHidden();
        //console.log("--->", field.name, "(Hidden)")
        itemPath(`${field.name} (Hidden)`, (level + 1));
      }
    }
  }
}