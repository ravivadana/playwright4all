export const handleErrorResponse = async function (page, msg) {
    const text = msg.text();
    if (msg.type() === 'error') {
      let errorMessge = {
        "page": page.url(),
        "error": text,
        "source": msg.location()
      }
      console.log(errorMessge);

      // Flag mixed content errors
      if (text.toLowerCase().includes('mixed content') ||
          text.toLowerCase().includes('insecure')) {
        console.log('[MIXED CONTENT]', {
          "page": page.url(),
          "detail": text
        });
      }
    }

    if (msg.type() === 'warning') {
      if (text.toLowerCase().includes('mixed content') ||
          text.toLowerCase().includes('insecure')) {
        console.log('[MIXED CONTENT WARNING]', {
          "page": page.url(),
          "detail": text
        });
      }
    }
  }