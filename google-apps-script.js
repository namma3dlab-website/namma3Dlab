/**
 * ============================================================================
 * NAMMA 3D LAB — GOOGLE APPS SCRIPT FOR CUSTOM ENQUIRIES & LEADS
 * ============================================================================
 *
 * SETUP INSTRUCTIONS:
 * 1. Open Google Sheets (https://sheets.google.com) and create a new sheet.
 * 2. In the menu, go to: Extensions > Apps Script.
 * 3. Replace all code in Code.gs with this entire script.
 * 4. In Apps Script: Project Settings > Script Properties, add:
 *    - WEBHOOK_SECRET = <strong random secret matching GOOGLE_SCRIPT_SECRET in .env.local>
 * 5. Click "Deploy" (top right) > "New deployment" > Type: "Web app".
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 * 6. Add the Web App URL and secret to your server-only .env.local file:
 *    GOOGLE_SCRIPT_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
 *    GOOGLE_SCRIPT_SECRET=<same random secret>
 *    (Do NOT prefix with NEXT_PUBLIC_!)
 */

const RECIPIENT_EMAIL = "namma3dlab@gmail.com";
const LAB_NAME = "Namma 3D Lab";

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeSheetCell(value) {
  const str = String(value == null ? "" : value).trim();
  // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    let data;
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        data = (e && e.parameter) || {};
      }
    } else {
      data = (e && e.parameter) || {};
    }

    // Verify shared secret if configured in Script Properties
    const expectedSecret = PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET");
    if (expectedSecret && data.secret !== expectedSecret) {
      return ContentService
        .createTextOutput(JSON.stringify({ status: "error", error: "Unauthorized" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Auto-create clean headers if row 1 is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Timestamp",
        "Customer Name",
        "WhatsApp Number",
        "Email",
        "Product Name",
        "Product Reference",
        "Selected Variants",
        "Quantity",
        "Customization Instructions",
        "Enquiry Source",
        "Status"
      ]);
      const headerRange = sheet.getRange(1, 1, 1, 11);
      headerRange.setBackground("#0A0D14");
      headerRange.setFontColor("#8DC63F");
      headerRange.setFontWeight("bold");
    }

    const timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    const name = String(data.name || "Customer").slice(0, 120);
    const phone = String(data.phone || "Not Provided").slice(0, 25);
    const email = String(data.email || "Not Provided").slice(0, 254);
    const productName = String(data.productName || "General Customization").slice(0, 160);
    const productReference = String(data.productReference || "GEN-CUSTOM").slice(0, 80);
    const variants = String(data.variants || "Standard").slice(0, 240);
    const quantity = Number(data.quantity) > 0 ? Math.min(Math.round(Number(data.quantity)), 10000) : 1;
    const instructions = String(data.instructions || "None").slice(0, 1500);
    const source = String(data.source || "General Customization").slice(0, 80);
    const status = String(data.status || "New").slice(0, 40);

    // Append sanitized row (formula-injection safe)
    sheet.appendRow([
      timestamp,
      sanitizeSheetCell(name),
      sanitizeSheetCell(phone),
      sanitizeSheetCell(email),
      sanitizeSheetCell(productName),
      sanitizeSheetCell(productReference),
      sanitizeSheetCell(variants),
      quantity,
      sanitizeSheetCell(instructions),
      sanitizeSheetCell(source),
      sanitizeSheetCell(status)
    ]);

    // Send instant HTML notification email with escaped fields
    try {
      const safeName = escapeHtml(name);
      const safePhone = escapeHtml(phone);
      const safeDigits = phone.replace(/[^0-9]/g, "");
      const safeEmail = escapeHtml(email);
      const safeProduct = escapeHtml(productName);
      const safeRef = escapeHtml(productReference);
      const safeVariants = escapeHtml(variants);
      const safeInstructions = escapeHtml(instructions).replace(/\n/g, "<br/>");
      const safeSource = escapeHtml(source);

      const subject = `New Custom Enquiry: ${name.replace(/[\r\n]/g, " ")} (${productName.replace(/[\r\n]/g, " ")} • Qty: ${quantity})`;
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden;">
          <div style="background: #0A0D14; padding: 20px; color: #FFFFFF;">
            <h2 style="margin: 0; color: #8DC63F; font-size: 18px;">${escapeHtml(LAB_NAME)} — Customization Enquiry</h2>
            <p style="margin: 5px 0 0; font-size: 12px; color: #94A3B8;">Source: ${safeSource} &bull; ${escapeHtml(timestamp)}</p>
          </div>
          
          <div style="padding: 24px; background: #FFFFFF; color: #334155;">
            <h3 style="border-bottom: 2px solid #8DC63F; padding-bottom: 6px; margin-top: 0; color: #0A0D14; font-size: 14px;">Customer Details</h3>
            <p style="margin: 6px 0;"><strong>Name:</strong> ${safeName}</p>
            <p style="margin: 6px 0;"><strong>WhatsApp:</strong> <a href="https://wa.me/${safeDigits}">${safePhone}</a></p>
            <p style="margin: 6px 0;"><strong>Email:</strong> ${safeEmail}</p>

            <h3 style="border-bottom: 2px solid #8DC63F; padding-bottom: 6px; margin-top: 20px; color: #0A0D14; font-size: 14px;">Product &amp; Customization Specs</h3>
            <p style="margin: 6px 0;"><strong>Product:</strong> ${safeProduct} (Ref: ${safeRef})</p>
            <p style="margin: 6px 0;"><strong>Variants / Preferences:</strong> ${safeVariants}</p>
            <p style="margin: 6px 0;"><strong>Requested Quantity:</strong> ${quantity}</p>

            <h3 style="border-bottom: 2px solid #8DC63F; padding-bottom: 6px; margin-top: 20px; color: #0A0D14; font-size: 14px;">Customer Instructions</h3>
            <div style="background: #F8FAFC; padding: 12px; border-radius: 6px; border: 1px solid #E2E8F0; font-size: 13px;">
              ${safeInstructions}
            </div>

            <div style="margin-top: 24px; text-align: center;">
              <a href="https://wa.me/${safeDigits}?text=Hi%20${encodeURIComponent(name)}%2C%20thank%20you%20for%20your%20customization%20enquiry%20regarding%20${encodeURIComponent(productName)}!" 
                 style="background: #25D366; color: #FFFFFF; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; display: inline-block;">
                Reply on WhatsApp &rarr;
              </a>
            </div>
          </div>
        </div>
      `;

      MailApp.sendEmail({
        to: RECIPIENT_EMAIL,
        subject: subject,
        htmlBody: htmlBody
      });
    } catch (mailErr) {
      Logger.log("Email notification error");
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: "success", message: "Custom enquiry logged to Google Sheet." }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", error: "Internal processing error" }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
