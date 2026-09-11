// Khong hardcode Sheet ID nua - script nay da BOUND san vao dung Sheet cua ban
// (tao qua Extensions > Apps Script), nen dung getActiveSpreadsheet() la an toan
// nhat: luon dung file, khong phu thuoc quyen cua tai khoan dang chay web app.

function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('GeoMeta World')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

function getMapsKey() {
  return PropertiesService.getScriptProperties().getProperty('MAPS_API_KEY') || '';
}

function getUserEmail() {
  return Session.getActiveUser().getEmail();
}
