/**
 * Real-Time Multi-Device CRM Lead Management
 * Utils.gs - Concurrency, Sheet Helpers, Hashing, Responses, and System Initialization
 */

const CRM_SALT = "WINDOORS_TECH_CRM_SECURE_SALT_2026";
const TOKEN_EXPIRY_HOURS = 72; // 3 days

/**
 * Standard JSON Response helper with CORS headers
 */
function createJsonResponse(data, statusCode) {
  var output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

function successResponse(data, message) {
  return createJsonResponse({
    success: true,
    data: data || {},
    message: message || "Operation completed successfully"
  });
}

function errorResponse(message, errorType, statusCode) {
  return createJsonResponse({
    success: false,
    error: errorType || "Error",
    message: message || "An unexpected error occurred"
  });
}

const SPREADSHEET_ID = "1V3y-oyZHIYOUrw3vbmnPTPHrEJn5ft858uEWKKOfHpE";

/**
 * Get active spreadsheet instance (container-bound or standalone)
 */
function getSpreadsheet() {
  try {
    var active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (e) {}
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

/**
 * Get or create a sheet tab by name
 */
function getOrCreateSheet(sheetName) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  return sheet;
}

/**
 * Compute secure SHA-256 password hash
 */
function hashPassword(password) {
  var rawBytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    password + CRM_SALT,
    Utilities.Charset.UTF_8
  );
  var hash = "";
  for (var i = 0; i < rawBytes.length; i++) {
    var byteVal = rawBytes[i];
    if (byteVal < 0) byteVal += 256;
    var byteStr = byteVal.toString(16);
    if (byteStr.length == 1) byteStr = "0" + byteStr;
    hash += byteStr;
  }
  return hash;
}

/**
 * Generate a secure session token
 */
function generateSessionToken(username, role) {
  var payload = {
    u: username,
    r: role,
    t: new Date().getTime(),
    nonce: Utilities.getUuid()
  };
  var str = JSON.stringify(payload);
  var base64 = Utilities.base64Encode(str);
  var sigBytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    base64 + CRM_SALT,
    Utilities.Charset.UTF_8
  );
  var sig = Utilities.base64Encode(sigBytes).substring(0, 16);
  return base64 + "." + sig;
}

/**
 * Verify session token and return user payload or null if invalid/expired
 */
function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  var parts = token.split(".");
  if (parts.length !== 2) return null;
  
  var base64 = parts[0];
  var sig = parts[1];
  
  var sigBytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    base64 + CRM_SALT,
    Utilities.Charset.UTF_8
  );
  var expectedSig = Utilities.base64Encode(sigBytes).substring(0, 16);
  if (sig !== expectedSig) return null;
  
  try {
    var decoded = Utilities.newBlob(Utilities.base64Decode(base64)).getDataAsString();
    var payload = JSON.parse(decoded);
    
    // Check expiry
    var now = new Date().getTime();
    var maxAge = TOKEN_EXPIRY_HOURS * 60 * 60 * 1000;
    if (now - payload.t > maxAge) {
      return null;
    }
    return payload;
  } catch (e) {
    return null;
  }
}

/**
 * Execute callback within LockService to ensure concurrency safety
 */
function withLock(callback, maxWaitMs) {
  var lock = LockService.getScriptLock();
  var waitTime = maxWaitMs || 10000;
  try {
    lock.waitLock(waitTime);
    return callback();
  } catch (e) {
    throw new Error("Concurrency Lock Error: Unable to obtain lock. " + e.message);
  } finally {
    try {
      lock.releaseLock();
    } catch (e) {
      // Ignore release error
    }
  }
}

/**
 * Read meta value from CRM_Meta sheet
 */
function getMetaValue(key, defaultValue) {
  var sheet = getOrCreateSheet("CRM_Meta");
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === key) {
      return data[i][1];
    }
  }
  return defaultValue;
}

/**
 * Set meta value in CRM_Meta sheet
 */
function setMetaValue(key, value) {
  var sheet = getOrCreateSheet("CRM_Meta");
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === key) {
      sheet.getRange(i + 1, 2).setValue(value);
      return;
    }
  }
  sheet.appendRow([key, value]);
}

/**
 * Increment global CRM revision version (triggers client sync)
 */
function incrementCrmVersion() {
  return withLock(function() {
    var currentVer = parseInt(getMetaValue("CRM_VERSION", "1000"), 10);
    if (isNaN(currentVer)) currentVer = 1000;
    var nextVer = currentVer + 1;
    setMetaValue("CRM_VERSION", nextVer);
    setMetaValue("LAST_UPDATED_AT", new Date().toISOString());
    return nextVer;
  });
}

/**
 * Generate Next Lead ID atomically using CRM_Meta counters and LockService
 * Social Media -> SM00001, SM00002...
 * Web/Call -> WC00001, WC00002...
 */
function generateNextLeadId(source) {
  return withLock(function() {
    var prefix = "SM";
    var counterKey = "COUNTER_SM";
    
    if (source === "Web/Call" || source === "Web / Direct Call" || source === "WC") {
      prefix = "WC";
      counterKey = "COUNTER_WC";
    }
    
    var currentCount = parseInt(getMetaValue(counterKey, "0"), 10);
    if (isNaN(currentCount)) currentCount = 0;
    var nextCount = currentCount + 1;
    setMetaValue(counterKey, nextCount);
    
    // Format e.g. SM00001
    var numStr = ("00000" + nextCount).slice(-5);
    return prefix + numStr;
  });
}

/**
 * Helper to convert Sheet rows with header into Array of Objects
 */
function sheetToObjects(sheet) {
  var range = sheet.getDataRange();
  var values = range.getValues();
  if (values.length <= 1) return [];
  
  var headers = values[0];
  var results = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    var obj = { _rowIndex: i + 1 };
    for (var j = 0; j < headers.length; j++) {
      var headerName = headers[j];
      var val = row[j];
      if (val instanceof Date) {
        val = val.toISOString();
      }
      obj[headerName] = val;
    }
    results.push(obj);
  }
  return results;
}

/**
 * INITIALIZE CRM DATABASE
 * Creates all 6 required sheets, column headers, initial admin, initial sales executives, and meta values.
 * Run this function once from Apps Script Editor or via ?action=initializeCRM
 */
function initializeCRM() {
  return withLock(function() {
    var ss = getSpreadsheet();
    
    // 1. CRM_Leads
    var leadsSheet = getOrCreateSheet("CRM_Leads");
    if (leadsSheet.getLastRow() === 0) {
      leadsSheet.appendRow([
        "Lead ID",
        "Source",
        "Client Name",
        "Contact Number",
        "Client Details",
        "Location",
        "Assigned Employee",
        "Status",
        "RNR Since",
        "Remarks",
        "Next Follow-up",
        "Created At",
        "Updated At",
        "Created By",
        "Updated By",
        "Estimated Value",
        "Booking Value",
        "Lost Reason"
      ]);
      leadsSheet.setFrozenRows(1);
    }
    
    // 2. CRM_Users
    var usersSheet = getOrCreateSheet("CRM_Users");
    if (usersSheet.getLastRow() === 0) {
      usersSheet.appendRow([
        "User ID",
        "Username",
        "Password Hash",
        "Name",
        "Role",
        "Active",
        "Created At",
        "Updated At",
        "Last Login"
      ]);
      usersSheet.setFrozenRows(1);
      
      var now = new Date().toISOString();
      
      // Admin: admin / Mani1999winOK
      usersSheet.appendRow([
        "USR001",
        "admin",
        hashPassword("Mani1999winOK"),
        "Administrator",
        "Admin",
        true,
        now,
        now,
        ""
      ]);
      
      // Initial Sales Executives
      var execs = ["Ashwin", "Veda", "Soumya", "Sharad", "Arpitha", "EXE1", "EXE2", "EXE3"];
      for (var k = 0; k < execs.length; k++) {
        var execName = execs[k];
        usersSheet.appendRow([
          "USR" + ("00" + (k + 2)).slice(-3),
          execName.toLowerCase(),
          hashPassword("password123"),
          execName,
          "Sales Executive",
          true,
          now,
          now,
          ""
        ]);
      }
    }
    
    // 3. CRM_Audit_Logs
    var auditSheet = getOrCreateSheet("CRM_Audit_Logs");
    if (auditSheet.getLastRow() === 0) {
      auditSheet.appendRow([
        "Log ID",
        "Timestamp",
        "Username",
        "Role",
        "Action",
        "Lead ID",
        "Old Value",
        "New Value",
        "IP/Session Identifier",
        "Details"
      ]);
      auditSheet.setFrozenRows(1);
    }
    
    // 4. CRM_Meta
    var metaSheet = getOrCreateSheet("CRM_Meta");
    if (metaSheet.getLastRow() === 0) {
      metaSheet.appendRow(["Key", "Value"]);
      metaSheet.appendRow(["CRM_VERSION", 1001]);
      metaSheet.appendRow(["COUNTER_SM", 0]);
      metaSheet.appendRow(["COUNTER_WC", 0]);
      metaSheet.appendRow(["LAST_UPDATED_AT", new Date().toISOString()]);
      metaSheet.setFrozenRows(1);
    }
    
    // 5. CRM_Followups
    var followupsSheet = getOrCreateSheet("CRM_Followups");
    if (followupsSheet.getLastRow() === 0) {
      followupsSheet.appendRow([
        "Follow-up ID",
        "Lead ID",
        "Employee",
        "Follow-up Date",
        "Follow-up Time",
        "Remarks",
        "Completed",
        "Created At"
      ]);
      followupsSheet.setFrozenRows(1);
    }
    
    // 6. CRM_Settings
    var settingsSheet = getOrCreateSheet("CRM_Settings");
    if (settingsSheet.getLastRow() === 0) {
      settingsSheet.appendRow(["Key", "Value", "Description"]);
      settingsSheet.appendRow(["COMPANY_NAME", "Windoorstech", "Company Display Name"]);
      settingsSheet.appendRow(["WHATSAPP_TEMPLATE", "Hi {ClientName}, this is {EmployeeName} from Windoorstech. We are following up regarding your windows and doors requirement.", "Default WhatsApp follow-up message"]);
      settingsSheet.appendRow(["RNR_THRESHOLD_HOURS", 48, "Hours before RNR warning triggers"]);
      settingsSheet.setFrozenRows(1);
    }
    
    // Write an initialization audit log
    appendAuditLog({
      username: "SYSTEM",
      role: "System",
      action: "INITIALIZE_DATABASE",
      details: "CRM Sheets, initial admin, and sales executives initialized successfully"
    });
    
    return {
      message: "Google Sheets CRM initialized successfully with all 6 tables, initial Admin, and 8 Sales Executives."
    };
  });
}
