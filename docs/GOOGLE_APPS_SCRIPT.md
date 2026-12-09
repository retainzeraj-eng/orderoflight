# Google Apps Script hook (free) — membership petition form

This project is a static site (HTML/CSS/JS). To receive membership requests with **$0 cost** and no server, use a Google Apps Script **Web App** that writes submissions into a Google Sheet.

The front-end hook is already wired in `assets/app.js`. You only need to paste your Web App URL.

## What you get
- Free hosting-friendly backend (runs on Google)
- Submissions stored in a Google Sheet (your "ledger")
- No database/server to maintain
- Works with the existing form fields: `name`, `email`, `intent`, `consent`

## Step 1 — Create the Google Sheet
1. Go to https://sheets.google.com and create a new spreadsheet.
2. Name it something like `Illuminati Petitions`.
3. (Optional) Rename the first tab to `Petitions`.
4. Add headers in row 1 (optional; the script can work without, but headers help):

   | A | B | C | D | E | F |
   |---|---|---|---|---|---|
   | submittedAt | name | email | intent | consent | page |

## Step 2 — Create the Apps Script
1. In the Sheet, open **Extensions → Apps Script**.
2. Delete any code in `Code.gs` and paste this:

```javascript
/**
 * Membership petition receiver (zero-cost).
 * Accepts POST from the static site and appends a row to the sheet.
 */
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

    // The site sends JSON as text/plain to avoid CORS preflight.
    var data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (jsonErr) {
        // Fallback for form-encoded posts
        data = e.parameter || {};
      }
    } else {
      data = (e && e.parameter) || {};
    }

    var row = [
      data.submittedAt || new Date().toISOString(),
      data.name || "",
      data.email || "",
      data.intent || "",
      data.consent || "",
      data.page || ""
    ];

    sheet.appendRow(row);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Optional: lets you open the web app URL in a browser to confirm it's alive.
function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, status: "petition-endpoint" }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

3. Click **Save** (name the project e.g. `Petition Receiver`).

## Step 3 — Deploy as a Web App
1. Click **Deploy → New deployment**.
2. Click the gear icon next to "Select type" and choose **Web app**.
3. Set:
   - **Description:** `Petition endpoint`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone` (required so your public Vercel site can submit)
4. Click **Deploy**.
5. Authorize the script when prompted (Google will ask for permission to access the spreadsheet).
6. Copy the **Web app URL**. It looks like:
   `https://script.google.com/macros/s/AKfycb.../exec`

> Important: If you change the script later, you must **Deploy → Manage deployments → Edit → New version → Deploy** to publish the change. The URL stays the same when you deploy a new version of the same deployment.

## Step 4 — Connect the URL to the site (the "hook")
Open `assets/app.js` and set your URL:

```js
var GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec";
```

Alternative (no JS edit): add the endpoint directly on the form in `index.html`:

```html
<form class="form" id="petitionForm" data-endpoint="https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec" novalidate>
```

The JS will prefer `data-endpoint` if present.

## Step 5 — Test
1. Open the site (locally or on Vercel).
2. Fill the form and submit.
3. Check the Google Sheet — a new row should appear.
4. In the browser DevTools → Network, the request may show as an opaque/no-cors response; that's expected. The row in the Sheet is the source of truth.

## Troubleshooting
- **Nothing appears in the Sheet:** confirm you deployed as a *Web app* (not just saved), and that access is set to `Anyone`.
- **"Authorization required" / 401:** redeploy and make sure "Execute as: Me" and "Who has access: Anyone".
- **Changed code but behavior didn't change:** you edited the script but didn't deploy a *new version*.
- **Spam submissions:** this is a public endpoint. Add basic protections if needed (a honeypot field, rate limiting via script properties, or a simple shared secret checked in `doPost`). For a personal/demo site, the Sheet + manual review is usually enough.

## Privacy note
Submissions go to your Google account (the Sheet owner). Disclose this in your site's text if you collect real personal data. The included form copy already states "design demo" — update it before using it for real collection.
