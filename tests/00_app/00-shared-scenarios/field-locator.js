export const getFieldsData = async function (container, fields) {
  let resuls = [];
  for (const field of fields) {
    const isExact = field.exact || false;
    let fieldResult = {};
    let fieldDom = null;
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
      fieldDom = await container.getByText(field.name);
    }
    else if (field.getByRole !== undefined &&
             field.getByRole !== null &&
             field.roleType !== undefined &&
             field.roleType !== null) 
             {
              fieldDom = await container.getByRole(field.roleType, { name: field.name });
    }
    fieldResult["name"] = field.name;
    if (fieldDom !== undefined && fieldDom !== null && await fieldDom.isVisible()) 
    {
      fieldResult["visibility"] = true;
      if(await fieldDom.value!==undefined){
        fieldResult["value"] = await fieldDom.value;
      }
      else if(await fieldDom.inputValue()!==undefined){
        fieldResult["value"] = await await fieldDom.inputValue();
      }
     
    }
    else {
      fieldResult["visibility"] = false;
    }
    resuls.push(fieldResult);
  }
  return resuls;
}