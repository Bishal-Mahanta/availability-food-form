/**
 * A Little Planning — Google Sheets receiver
 * 1. Create a new Google Sheet.
 * 2. Open Extensions > Apps Script from that Sheet.
 * 3. Paste this entire file into Code.gs.
 * 4. Set NOTIFICATION_EMAIL to your email address.
 * 5. Deploy as a Web app: Execute as Me; Who has access: Anyone.
 */
const NOTIFICATION_EMAIL = 'YOUR_EMAIL@example.com';
const SHEET_NAME = 'Responses';


/** Run setup() once from the Apps Script editor before deploying. */
function setup() {
  const properties = PropertiesService.getScriptProperties();
  let spreadsheetId = properties.getProperty('SPREADSHEET_ID');
  let spreadsheet;
  if (spreadsheetId) {
    spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  } else {
    spreadsheet = SpreadsheetApp.create('A Little Planning — Responses');
    properties.setProperty('SPREADSHEET_ID', spreadsheet.getId());
  }
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Submitted at', 'Name', 'Weekdays', 'Available times', 'Food preferences', 'Dietary preference', 'Special request']);
    sheet.setFrozenRows(1);
  }
  // Request the email permission during setup so the first submission isn't interrupted.
  MailApp.getRemainingDailyQuota();
  Logger.log('Response sheet ready: ' + spreadsheet.getUrl());
  return spreadsheet.getUrl();
}

function doPost(e) {
  try {
    const payload = JSON.parse((e && e.parameter && e.parameter.payload) || '{}');
    if (!payload.name || !Array.isArray(payload.days) || !Array.isArray(payload.times) || !Array.isArray(payload.foods)) {
      throw new Error('The submitted response is incomplete.');
    }

    const properties = PropertiesService.getScriptProperties();
    let spreadsheetId = properties.getProperty('SPREADSHEET_ID');
    let spreadsheet;
    if (spreadsheetId) {
      spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    } else {
      spreadsheet = SpreadsheetApp.create('A Little Planning — Responses');
      properties.setProperty('SPREADSHEET_ID', spreadsheet.getId());
    }

    let sheet = spreadsheet.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Submitted at', 'Name', 'Weekdays', 'Available times', 'Food preferences', 'Dietary preference', 'Special request']);
      sheet.setFrozenRows(1);
    }

    const submittedAt = payload.submittedAt ? new Date(payload.submittedAt) : new Date();
    sheet.appendRow([
      submittedAt,
      String(payload.name),
      (payload.days || []).join(', '),
      (payload.times || []).join(', '),
      (payload.foods || []).join(', '),
      String(payload.dietaryPreference || ''),
      String(payload.specialRequest || '')
    ]);

    if (NOTIFICATION_EMAIL && NOTIFICATION_EMAIL !== 'YOUR_EMAIL@example.com') {
      const subject = 'New availability & food preferences received';
      const body = [
        'A new response has been submitted.',
        '',
        'Name: ' + payload.name,
        'Weekdays: ' + (payload.days || []).join(', '),
        'Available times: ' + (payload.times || []).join(', '),
        'Food preferences: ' + (payload.foods || []).join(', '),
        'Dietary preference: ' + (payload.dietaryPreference || ''),
        'Special request: ' + (payload.specialRequest || ''),
        '',
        'View responses: ' + spreadsheet.getUrl()
      ].join('\n');
      MailApp.sendEmail(NOTIFICATION_EMAIL, subject, body);
    }

    return HtmlService.createHtmlOutput('<p>Response received. You may close this window.</p>');
  } catch (error) {
    return HtmlService.createHtmlOutput('<p>Could not save the response: ' + escapeHtml_(error.message) + '</p>');
  }
}

function escapeHtml_(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character];
  });
}
