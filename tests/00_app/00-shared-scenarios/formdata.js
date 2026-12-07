export const getFormDataWithIframesRecursion = async function (page, frm) {
  const collectFormData = async (form) => {
    // Collect inputs/selects/checkboxes in this form
    const data = await form.evaluate(f => {
      const result = {};

      // Text inputs
      f.querySelectorAll('input[type="text"]').forEach(input => {
        const key = input.name || input.id || input.placeholder;
        if (key) result[key] = input.value;
      });

      // Selects
      f.querySelectorAll('select').forEach(select => {
        const key = select.name || select.id;
        if (!key) return;
        if (select.multiple) {
          result[key] = Array.from(select.selectedOptions).map(opt => opt.text);
        } else {
          const selectedOption = select.options[select.selectedIndex];
          result[key] = selectedOption ? selectedOption.text : null;
        }
      });

      // Checked checkboxes
      f.querySelectorAll('input[type="checkbox"]:checked').forEach(cb => {
        const key = cb.name || cb.id;
        if (!key) return;
        const value = cb.value || true;
        if (result[key]) {
          if (Array.isArray(result[key])) result[key].push(value);
          else result[key] = [result[key], value];
        } else {
          result[key] = value;
        }
      });

      // Return the collected data and iframe selectors
      const iframeSelectors = Array.from(f.querySelectorAll('iframe')).map(iframe => iframe.id || iframe.name || null).filter(Boolean);
      return { result, iframeSelectors };
    });

    const { result, iframeSelectors } = data;

    // 🔹 Handle iframes recursively
    for (const selector of iframeSelectors) {
      const iframeEl = await form.evaluateHandle((f, sel) => f.querySelector(`#${sel}, [name="${sel}"]`), selector);
      const frame = await iframeEl.contentFrame();
      if (frame) {
        const iframeForms = await frame.$$('form');
        for (const iframeForm of iframeForms) {
          const iframeData = await collectFormData(iframeForm);
          Object.assign(result, iframeData);
        }
      }
    }

    return result;
  };

  return await collectFormData(frm);
};
// formdata.js
export const getFormData = async function (page, frmLocator) {
  // Helper to collect data from an ElementHandle of a form
  const collectForm = async (formHandle) => {
    const data = await formHandle.evaluate(f => {
      const result = {};

      // Text inputs
      f.querySelectorAll('input[type="text"]').forEach(input => {
        const key = input.name || input.id || input.placeholder;
        if (key) result[key] = input.value;
      });

      // Selects
      f.querySelectorAll('select').forEach(select => {
        const key = select.name || select.id;
        if (!key) return;
        if (select.multiple) {
          result[key] = Array.from(select.selectedOptions).map(opt => opt.text);
        } else {
          const selectedOption = select.options[select.selectedIndex];
          result[key] = selectedOption ? selectedOption.text : null;
        }
      });

      // Checked checkboxes
      f.querySelectorAll('input[type="checkbox"]:checked').forEach(cb => {
        const key = cb.name || cb.id;
        if (!key) return;
        const value = cb.value || true;
        if (result[key]) {
          if (Array.isArray(result[key])) result[key].push(value);
          else result[key] = [result[key], value];
        } else {
          result[key] = value;
        }
      });

      return result;
    });

    return data;
  };

  // ✅ Get ElementHandle for the main form
  const frmHandle = await frmLocator.elementHandle();
  if (!frmHandle) throw new Error('Form element not found');

  // 1️⃣ Collect data from the main form
  const mainData = await collectForm(frmHandle);

  // 2️⃣ Collect data from one-level iframes inside the form
  const iframeElements = await frmHandle.$$('iframe'); // ElementHandles of iframes
  for (const iframeEl of iframeElements) {
    const frame = await iframeEl.contentFrame(); // Playwright Frame
    if (!frame) continue;

    const iframeForms = await frame.$$('form'); // Forms inside iframe
    for (const iframeForm of iframeForms) {
      const iframeData = await collectForm(iframeForm);
      Object.assign(mainData, iframeData); // Merge into main data
    }
  }

  return mainData;
};
export const getIframeFormData = async function (page, iframeSelector) {
  // 1️⃣ Get iframe element handle
  const iframeEl = await page.locator(iframeSelector).elementHandle();
  if (!iframeEl) throw new Error('Iframe not found');

  // 2️⃣ Get Playwright Frame
  const frame = await iframeEl.contentFrame();
  if (!frame) throw new Error('Unable to get frame from iframe');

  // 3️⃣ Evaluate inside iframe document
  const data = await frame.evaluate(() => {
    const result = {};

    // Text inputs
    document.querySelectorAll('input[type="text"]').forEach(input => {
      const key = input.name || input.id || input.placeholder;
      if (key) result[key] = input.value;
    });

    // Selects (selected text)
    document.querySelectorAll('select').forEach(select => {
      const key = select.name || select.id;
      if (!key) return;
      if (select.multiple) {
        result[key] = Array.from(select.selectedOptions).map(opt => opt.text);
      } else {
        const selectedOption = select.options[select.selectedIndex];
        result[key] = selectedOption ? selectedOption.text : null;
      }
    });

    // Checked checkboxes
    document.querySelectorAll('input[type="checkbox"]:checked').forEach(cb => {
      const key = cb.name || cb.id;
      if (!key) return;
      const value = cb.value || true;

      if (result[key]) {
        if (Array.isArray(result[key])) result[key].push(value);
        else result[key] = [result[key], value];
      } else {
        result[key] = value;
      }
    });

    return result;
  });

  return data;
};
