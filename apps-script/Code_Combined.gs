/**
 * =========================================================================
 * WINDOORSTECH CRM — COMPLETE GOOGLE APPS SCRIPT BACKEND (CONSOLIDATED)
 * Real-Time Multi-Device CRM Lead Management Engine
 * =========================================================================
 * 
 * Target Google Sheet ID: 1V3y-oyZHIYOUrw3vbmnPTPHrEJn5ft858uEWKKOfHpE
 * 
 * Instructions:
 * 1. Open your Google Sheet: https://docs.google.com/spreadsheets/d/1V3y-oyZHIYOUrw3vbmnPTPHrEJn5ft858uEWKKOfHpE/edit
 * 2. Click Extensions -> Apps Script.
 * 3. Delete any default code in Code.gs and paste THIS ENTIRE FILE into Code.gs.
 * 4. In the function dropdown, select `initializeCRM` and click "Run". Grant permissions when asked.
 * 5. Click Deploy -> New deployment -> Select type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL and paste it into Settings inside the CRM Web App.
 */

// =========================================================================
// SECTION 1: CONSTANTS, UTILITIES & CONCURRENCY LOCKS
// =========================================================================

const SPREADSHEET_ID = "1V3y-oyZHIYOUrw3vbmnPTPHrEJn5ft858uEWKKOfHpE";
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
    } catch (e) {}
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
 * INITIALIZE CRM DATABASE (Run once from Apps Script Editor)
 */
function initializeCRM() {
  return withLock(function() {
    var ss = getSpreadsheet();
    
    // 1. CRM_Leads
    var leadsSheet = getOrCreateSheet("CRM_Leads");
    if (leadsSheet.getLastRow() === 0) {
      leadsSheet.appendRow([
        "Lead ID", "Source", "Client Name", "Contact Number", "Client Details",
        "Location", "Assigned Employee", "Status", "RNR Since", "Remarks",
        "Next Follow-up", "Created At", "Updated At", "Created By", "Updated By",
        "Estimated Value", "Booking Value", "Lost Reason"
      ]);
      leadsSheet.setFrozenRows(1);
    }
    
    // 2. CRM_Users
    var usersSheet = getOrCreateSheet("CRM_Users");
    if (usersSheet.getLastRow() === 0) {
      usersSheet.appendRow([
        "User ID", "Username", "Password Hash", "Name", "Role", "Active", "Created At", "Updated At", "Last Login"
      ]);
      usersSheet.setFrozenRows(1);
      
      var now = new Date().toISOString();
      
      // Admin: admin / Mani1999winOK
      usersSheet.appendRow([
        "USR001", "admin", hashPassword("Mani1999winOK"), "Administrator", "Admin", true, now, now, ""
      ]);
      
      // Sales Executives: password123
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
        "Log ID", "Timestamp", "Username", "Role", "Action", "Lead ID", "Old Value", "New Value", "IP/Session Identifier", "Details"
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
        "Follow-up ID", "Lead ID", "Employee", "Follow-up Date", "Follow-up Time", "Remarks", "Completed", "Created At"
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

// =========================================================================
// SECTION 2: AUDIT LOGGING
// =========================================================================

function appendAuditLog(entry) {
  try {
    var sheet = getOrCreateSheet("CRM_Audit_Logs");
    var logId = "LOG" + new Date().getTime() + ("00" + Math.floor(Math.random() * 100)).slice(-2);
    var timestamp = new Date().toISOString();
    
    sheet.appendRow([
      logId,
      timestamp,
      entry.username || "UNKNOWN",
      entry.role || "User",
      entry.action || "GENERAL",
      entry.leadId || "",
      typeof entry.oldValue === "object" ? JSON.stringify(entry.oldValue) : (entry.oldValue || ""),
      typeof entry.newValue === "object" ? JSON.stringify(entry.newValue) : (entry.newValue || ""),
      entry.sessionId || "",
      entry.details || ""
    ]);
  } catch (e) {
    Logger.log("Failed to write audit log: " + e.message);
  }
}

function getAuditLogs(session, options) {
  if (!session || session.r !== "Admin") {
    return errorResponse("Unauthorized: Only administrators can view audit logs", "Forbidden", 403);
  }
  
  options = options || {};
  var limit = parseInt(options.limit || 100, 10);
  var actionFilter = options.action || "";
  var userFilter = options.username || "";
  var leadIdFilter = options.leadId || "";
  
  var sheet = getOrCreateSheet("CRM_Audit_Logs");
  var logs = sheetToObjects(sheet);
  
  logs.sort(function(a, b) {
    return new Date(b["Timestamp"]).getTime() - new Date(a["Timestamp"]).getTime();
  });
  
  var filtered = logs.filter(function(log) {
    if (actionFilter && log["Action"] !== actionFilter) return false;
    if (userFilter && log["Username"].toLowerCase() !== userFilter.toLowerCase()) return false;
    if (leadIdFilter && log["Lead ID"] !== leadIdFilter) return false;
    return true;
  });
  
  return successResponse({
    total: filtered.length,
    logs: filtered.slice(0, limit)
  });
}

// =========================================================================
// SECTION 3: AUTHENTICATION & SESSIONS
// =========================================================================

function handleLogin(payload) {
  var username = (payload.username || "").trim();
  var password = payload.password || "";
  var sessionId = payload.sessionId || "browser-session";
  
  if (!username || !password) {
    return errorResponse("Username and password are required", "BadRequest", 400);
  }
  
  var usersSheet = getOrCreateSheet("CRM_Users");
  var users = sheetToObjects(usersSheet);
  
  var inputHash = hashPassword(password);
  var matchedUser = null;
  var rowIndex = -1;
  
  for (var i = 0; i < users.length; i++) {
    var u = users[i];
    if (u["Username"] && u["Username"].toLowerCase() === username.toLowerCase()) {
      matchedUser = u;
      rowIndex = u._rowIndex;
      break;
    }
  }
  
  if (!matchedUser || matchedUser["Password Hash"] !== inputHash) {
    appendAuditLog({
      username: username,
      role: "Unknown",
      action: "LOGIN_FAILED",
      sessionId: sessionId,
      details: "Failed login attempt with invalid credentials"
    });
    return errorResponse("Invalid username or password", "Unauthorized", 401);
  }
  
  if (matchedUser["Active"] === false || matchedUser["Active"] === "FALSE" || matchedUser["Active"] === "false") {
    appendAuditLog({
      username: username,
      role: matchedUser["Role"],
      action: "LOGIN_BLOCKED",
      sessionId: sessionId,
      details: "Attempted login on deactivated account"
    });
    return errorResponse("Account is deactivated. Please contact Administrator.", "Forbidden", 403);
  }
  
  var now = new Date().toISOString();
  usersSheet.getRange(rowIndex, 9).setValue(now);
  
  var token = generateSessionToken(matchedUser["Username"], matchedUser["Role"]);
  
  appendAuditLog({
    username: matchedUser["Username"],
    role: matchedUser["Role"],
    action: "LOGIN",
    sessionId: sessionId,
    details: "User logged in successfully"
  });
  
  return successResponse({
    token: token,
    user: {
      userId: matchedUser["User ID"],
      username: matchedUser["Username"],
      name: matchedUser["Name"],
      role: matchedUser["Role"],
      lastLogin: now
    }
  }, "Logged in successfully");
}

function handleAuthMe(session) {
  if (!session) {
    return errorResponse("Invalid or expired session", "Unauthorized", 401);
  }
  
  var usersSheet = getOrCreateSheet("CRM_Users");
  var users = sheetToObjects(usersSheet);
  var matchedUser = null;
  for (var i = 0; i < users.length; i++) {
    var u = users[i];
    if (u["Username"] && u["Username"].toLowerCase() === session.u.toLowerCase()) {
      matchedUser = u;
      break;
    }
  }
  
  if (!matchedUser || matchedUser["Active"] === false || matchedUser["Active"] === "FALSE") {
    return errorResponse("User no longer active or found", "Forbidden", 403);
  }
  
  return successResponse({
    user: {
      userId: matchedUser["User ID"],
      username: matchedUser["Username"],
      name: matchedUser["Name"],
      role: matchedUser["Role"],
      lastLogin: matchedUser["Last Login"]
    }
  });
}

function handleLogout(session, payload) {
  if (session) {
    appendAuditLog({
      username: session.u,
      role: session.r,
      action: "LOGOUT",
      sessionId: (payload && payload.sessionId) || "",
      details: "User logged out"
    });
  }
  return successResponse({}, "Logged out successfully");
}

// =========================================================================
// SECTION 4: LEADS CRUD & CONCURRENCY
// =========================================================================

function handleGetLeads(session, params) {
  if (!session) {
    return errorResponse("Authentication required", "Unauthorized", 401);
  }
  
  var sheet = getOrCreateSheet("CRM_Leads");
  var leads = sheetToObjects(sheet);
  var isExecutive = (session.r === "Sales Executive");
  var currentUser = (session.u || "").toLowerCase();
  
  var filteredLeads = [];
  for (var i = 0; i < leads.length; i++) {
    var lead = leads[i];
    var assigned = (lead["Assigned Employee"] || "").toLowerCase();
    
    if (isExecutive && assigned !== currentUser) {
      continue;
    }
    
    filteredLeads.push({
      leadId: lead["Lead ID"],
      source: lead["Source"],
      clientName: lead["Client Name"],
      contactNumber: lead["Contact Number"],
      clientDetails: lead["Client Details"],
      location: lead["Location"],
      assignedEmployee: lead["Assigned Employee"],
      status: lead["Status"],
      rnrSince: lead["RNR Since"],
      remarks: lead["Remarks"],
      nextFollowup: lead["Next Follow-up"],
      createdAt: lead["Created At"],
      updatedAt: lead["Updated At"],
      createdBy: lead["Created By"],
      updatedBy: lead["Updated By"],
      estimatedValue: parseFloat(lead["Estimated Value"] || 0),
      bookingValue: parseFloat(lead["Booking Value"] || 0),
      lostReason: lead["Lost Reason"] || ""
    });
  }
  
  var currentVersion = parseInt(getMetaValue("CRM_VERSION", "1000"), 10);
  
  return successResponse({
    leads: filteredLeads,
    version: currentVersion,
    total: filteredLeads.length,
    serverTime: new Date().toISOString()
  });
}

function handleCreateLead(session, payload) {
  if (!session) return errorResponse("Authentication required", "Unauthorized", 401);
  if (!payload.clientName || !payload.contactNumber) {
    return errorResponse("Client name and contact number are required", "BadRequest", 400);
  }
  
  return withLock(function() {
    var sheet = getOrCreateSheet("CRM_Leads");
    var source = payload.source || "Social Media";
    var leadId = generateNextLeadId(source);
    var now = new Date().toISOString();
    var status = payload.status || "Valid UC";
    var rnrSince = (status === "RNR") ? now : "";
    
    var assignedEmployee = payload.assignedEmployee || session.u;
    if (session.r === "Sales Executive") {
      assignedEmployee = session.u;
    }
    
    var rowData = [
      leadId, source, payload.clientName.trim(), payload.contactNumber.trim(),
      payload.clientDetails || "", payload.location || "", assignedEmployee, status,
      rnrSince, payload.remarks || "", payload.nextFollowup || "", now, now,
      session.u, session.u, parseFloat(payload.estimatedValue || 0),
      parseFloat(payload.bookingValue || 0), payload.lostReason || ""
    ];
    
    sheet.appendRow(rowData);
    var newVersion = incrementCrmVersion();
    
    appendAuditLog({
      username: session.u,
      role: session.r,
      action: "CREATE_LEAD",
      leadId: leadId,
      newValue: { clientName: payload.clientName, source: source, assignedEmployee: assignedEmployee, status: status },
      details: "Created lead " + leadId + " for " + payload.clientName
    });
    
    return successResponse({
      lead: {
        leadId: leadId, source: source, clientName: payload.clientName, contactNumber: payload.contactNumber,
        clientDetails: payload.clientDetails || "", location: payload.location || "", assignedEmployee: assignedEmployee,
        status: status, rnrSince: rnrSince, remarks: payload.remarks || "", nextFollowup: payload.nextFollowup || "",
        createdAt: now, updatedAt: now, createdBy: session.u, updatedBy: session.u,
        estimatedValue: parseFloat(payload.estimatedValue || 0), bookingValue: parseFloat(payload.bookingValue || 0),
        lostReason: payload.lostReason || ""
      },
      version: newVersion
    }, "Lead created successfully");
  });
}

function handleUpdateLead(session, leadId, payload) {
  if (!session) return errorResponse("Authentication required", "Unauthorized", 401);
  if (!leadId) return errorResponse("Lead ID is required", "BadRequest", 400);
  
  return withLock(function() {
    var sheet = getOrCreateSheet("CRM_Leads");
    var leads = sheetToObjects(sheet);
    var targetLead = null;
    
    for (var i = 0; i < leads.length; i++) {
      if (leads[i]["Lead ID"] === leadId) {
        targetLead = leads[i];
        break;
      }
    }
    
    if (!targetLead) return errorResponse("Lead not found: " + leadId, "NotFound", 404);
    
    if (session.r === "Sales Executive") {
      var assigned = (targetLead["Assigned Employee"] || "").toLowerCase();
      if (assigned !== session.u.toLowerCase()) {
        return errorResponse("Forbidden: You can only edit leads assigned to you", "Forbidden", 403);
      }
      if (payload.assignedEmployee && payload.assignedEmployee !== targetLead["Assigned Employee"]) {
        return errorResponse("Forbidden: Sales Executives cannot reassign leads", "Forbidden", 403);
      }
      if (payload.source && payload.source !== targetLead["Source"]) {
        return errorResponse("Forbidden: Sales Executives cannot change lead source", "Forbidden", 403);
      }
    }
    
    var now = new Date().toISOString();
    var rowIndex = targetLead._rowIndex;
    var oldStatus = targetLead["Status"];
    var newStatus = payload.status !== undefined ? payload.status : oldStatus;
    
    var rnrSince = targetLead["RNR Since"];
    if (newStatus === "RNR" && oldStatus !== "RNR") {
      rnrSince = now;
    } else if (newStatus !== "RNR") {
      rnrSince = "";
    }
    
    var updatedSource = (session.r === "Admin" && payload.source !== undefined) ? payload.source : targetLead["Source"];
    var updatedClientName = payload.clientName !== undefined ? payload.clientName : targetLead["Client Name"];
    var updatedContactNumber = payload.contactNumber !== undefined ? payload.contactNumber : targetLead["Contact Number"];
    var updatedClientDetails = payload.clientDetails !== undefined ? payload.clientDetails : targetLead["Client Details"];
    var updatedLocation = payload.location !== undefined ? payload.location : targetLead["Location"];
    var updatedAssignedEmployee = (session.r === "Admin" && payload.assignedEmployee !== undefined) ? payload.assignedEmployee : targetLead["Assigned Employee"];
    var updatedRemarks = payload.remarks !== undefined ? payload.remarks : targetLead["Remarks"];
    var updatedNextFollowup = payload.nextFollowup !== undefined ? payload.nextFollowup : targetLead["Next Follow-up"];
    var updatedEstValue = payload.estimatedValue !== undefined ? parseFloat(payload.estimatedValue || 0) : parseFloat(targetLead["Estimated Value"] || 0);
    var updatedBookingValue = payload.bookingValue !== undefined ? parseFloat(payload.bookingValue || 0) : parseFloat(targetLead["Booking Value"] || 0);
    var updatedLostReason = payload.lostReason !== undefined ? payload.lostReason : (targetLead["Lost Reason"] || "");
    
    var rowValues = [
      leadId, updatedSource, updatedClientName, updatedContactNumber, updatedClientDetails,
      updatedLocation, updatedAssignedEmployee, newStatus, rnrSince, updatedRemarks,
      updatedNextFollowup, targetLead["Created At"], now, targetLead["Created By"],
      session.u, updatedEstValue, updatedBookingValue, updatedLostReason
    ];
    
    sheet.getRange(rowIndex, 1, 1, 18).setValues([rowValues]);
    var newVersion = incrementCrmVersion();
    
    var actionName = "UPDATE_LEAD";
    if (oldStatus !== newStatus) actionName = "STATUS_CHANGE";
    if (targetLead["Assigned Employee"] !== updatedAssignedEmployee) actionName = "REASSIGN_LEAD";
    
    appendAuditLog({
      username: session.u, role: session.r, action: actionName, leadId: leadId,
      oldValue: { status: oldStatus, assignedEmployee: targetLead["Assigned Employee"] },
      newValue: { status: newStatus, assignedEmployee: updatedAssignedEmployee },
      details: "Updated lead " + leadId + (oldStatus !== newStatus ? " (" + oldStatus + " -> " + newStatus + ")" : "")
    });
    
    return successResponse({
      lead: {
        leadId: leadId, source: updatedSource, clientName: updatedClientName, contactNumber: updatedContactNumber,
        clientDetails: updatedClientDetails, location: updatedLocation, assignedEmployee: updatedAssignedEmployee,
        status: newStatus, rnrSince: rnrSince, remarks: updatedRemarks, nextFollowup: updatedNextFollowup,
        createdAt: targetLead["Created At"], updatedAt: now, createdBy: targetLead["Created By"], updatedBy: session.u,
        estimatedValue: updatedEstValue, bookingValue: updatedBookingValue, lostReason: updatedLostReason
      },
      version: newVersion
    }, "Lead updated successfully");
  });
}

function handleDeleteLead(session, leadId) {
  if (!session || session.r !== "Admin") {
    return errorResponse("Forbidden: Only administrators can delete leads", "Forbidden", 403);
  }
  if (!leadId) return errorResponse("Lead ID is required", "BadRequest", 400);
  
  return withLock(function() {
    var sheet = getOrCreateSheet("CRM_Leads");
    var leads = sheetToObjects(sheet);
    var rowIndex = -1;
    var targetLead = null;
    
    for (var i = 0; i < leads.length; i++) {
      if (leads[i]["Lead ID"] === leadId) {
        targetLead = leads[i];
        rowIndex = leads[i]._rowIndex;
        break;
      }
    }
    
    if (rowIndex === -1) return errorResponse("Lead not found: " + leadId, "NotFound", 404);
    
    sheet.deleteRow(rowIndex);
    var newVersion = incrementCrmVersion();
    
    appendAuditLog({
      username: session.u, role: session.r, action: "DELETE_LEAD", leadId: leadId,
      oldValue: { clientName: targetLead["Client Name"], source: targetLead["Source"] },
      details: "Deleted lead " + leadId + " (" + targetLead["Client Name"] + ")"
    });
    
    return successResponse({ leadId: leadId, version: newVersion }, "Lead deleted successfully");
  });
}

// =========================================================================
// SECTION 5: EMPLOYEES & USERS
// =========================================================================

function handleGetEmployees(session) {
  if (!session) return errorResponse("Authentication required", "Unauthorized", 401);
  
  var usersSheet = getOrCreateSheet("CRM_Users");
  var users = sheetToObjects(usersSheet);
  var result = [];
  var isAdmin = (session.r === "Admin");
  
  for (var i = 0; i < users.length; i++) {
    var u = users[i];
    var isActive = (u["Active"] === true || u["Active"] === "TRUE" || u["Active"] === "true");
    
    if (isAdmin) {
      result.push({
        userId: u["User ID"], username: u["Username"], name: u["Name"], role: u["Role"],
        active: isActive, createdAt: u["Created At"], updatedAt: u["Updated At"], lastLogin: u["Last Login"]
      });
    } else {
      if (isActive) {
        result.push({ username: u["Username"], name: u["Name"], role: u["Role"] });
      }
    }
  }
  
  return successResponse({ employees: result });
}

function handleCreateEmployee(session, payload) {
  if (!session || session.r !== "Admin") return errorResponse("Forbidden: Only administrators can create employees", "Forbidden", 403);
  var username = (payload.username || "").trim().toLowerCase();
  var name = (payload.name || "").trim();
  var password = payload.password || "password123";
  var role = payload.role || "Sales Executive";
  
  if (!username || !name) return errorResponse("Username and Name are required", "BadRequest", 400);
  
  return withLock(function() {
    var usersSheet = getOrCreateSheet("CRM_Users");
    var users = sheetToObjects(usersSheet);
    
    for (var i = 0; i < users.length; i++) {
      if (users[i]["Username"] && users[i]["Username"].toLowerCase() === username) {
        return errorResponse("Username already exists", "Conflict", 409);
      }
    }
    
    var newUserId = "USR" + ("000" + (users.length + 1)).slice(-3);
    var now = new Date().toISOString();
    var hash = hashPassword(password);
    
    usersSheet.appendRow([newUserId, username, hash, name, role, true, now, now, ""]);
    
    appendAuditLog({
      username: session.u, role: session.r, action: "CREATE_EMPLOYEE",
      newValue: { userId: newUserId, username: username, name: name, role: role },
      details: "Created new employee " + name + " (" + username + ")"
    });
    
    return successResponse({
      employee: { userId: newUserId, username: username, name: name, role: role, active: true, createdAt: now, updatedAt: now, lastLogin: "" }
    }, "Employee created successfully");
  });
}

function handleUpdateEmployee(session, userId, payload) {
  if (!session || session.r !== "Admin") return errorResponse("Forbidden: Only administrators can update employees", "Forbidden", 403);
  if (!userId) return errorResponse("User ID is required", "BadRequest", 400);
  
  return withLock(function() {
    var usersSheet = getOrCreateSheet("CRM_Users");
    var users = sheetToObjects(usersSheet);
    var targetUser = null;
    var rowIndex = -1;
    
    for (var i = 0; i < users.length; i++) {
      if (users[i]["User ID"] === userId) {
        targetUser = users[i];
        rowIndex = users[i]._rowIndex;
        break;
      }
    }
    
    if (!targetUser) return errorResponse("Employee not found", "NotFound", 404);
    
    var now = new Date().toISOString();
    var updatedName = payload.name !== undefined ? payload.name.trim() : targetUser["Name"];
    var updatedRole = payload.role !== undefined ? payload.role : targetUser["Role"];
    var updatedActive = payload.active !== undefined ? Boolean(payload.active) : targetUser["Active"];
    
    usersSheet.getRange(rowIndex, 4).setValue(updatedName);
    usersSheet.getRange(rowIndex, 5).setValue(updatedRole);
    usersSheet.getRange(rowIndex, 6).setValue(updatedActive);
    usersSheet.getRange(rowIndex, 8).setValue(now);
    
    var action = updatedActive === false ? "DISABLE_EMPLOYEE" : "UPDATE_EMPLOYEE";
    appendAuditLog({
      username: session.u, role: session.r, action: action,
      details: "Updated employee " + targetUser["Username"] + " (Active: " + updatedActive + ")"
    });
    
    return successResponse({
      employee: {
        userId: userId, username: targetUser["Username"], name: updatedName, role: updatedRole,
        active: updatedActive, createdAt: targetUser["Created At"], updatedAt: now, lastLogin: targetUser["Last Login"]
      }
    }, "Employee updated successfully");
  });
}

function handleResetPassword(session, userId, payload) {
  if (!session || session.r !== "Admin") return errorResponse("Forbidden: Only administrators can reset passwords", "Forbidden", 403);
  var newPassword = payload.newPassword || "password123";
  
  return withLock(function() {
    var usersSheet = getOrCreateSheet("CRM_Users");
    var users = sheetToObjects(usersSheet);
    var rowIndex = -1;
    var targetUsername = "";
    
    for (var i = 0; i < users.length; i++) {
      if (users[i]["User ID"] === userId) {
        rowIndex = users[i]._rowIndex;
        targetUsername = users[i]["Username"];
        break;
      }
    }
    
    if (rowIndex === -1) return errorResponse("Employee not found", "NotFound", 404);
    
    var hash = hashPassword(newPassword);
    var now = new Date().toISOString();
    
    usersSheet.getRange(rowIndex, 3).setValue(hash);
    usersSheet.getRange(rowIndex, 8).setValue(now);
    
    appendAuditLog({
      username: session.u, role: session.r, action: "PASSWORD_RESET",
      details: "Reset password for employee " + targetUsername
    });
    
    return successResponse({}, "Password reset successfully for " + targetUsername);
  });
}

// =========================================================================
// SECTION 6: FOLLOW-UPS MANAGEMENT
// =========================================================================

function handleGetFollowups(session) {
  if (!session) return errorResponse("Authentication required", "Unauthorized", 401);
  
  var sheet = getOrCreateSheet("CRM_Followups");
  var followups = sheetToObjects(sheet);
  var isExecutive = (session.r === "Sales Executive");
  var currentUser = (session.u || "").toLowerCase();
  
  var results = [];
  for (var i = 0; i < followups.length; i++) {
    var f = followups[i];
    var assigned = (f["Employee"] || "").toLowerCase();
    
    if (isExecutive && assigned !== currentUser) {
      continue;
    }
    
    var isCompleted = (f["Completed"] === true || f["Completed"] === "TRUE" || f["Completed"] === "true");
    results.push({
      followupId: f["Follow-up ID"], leadId: f["Lead ID"], employee: f["Employee"],
      followupDate: f["Follow-up Date"], followupTime: f["Follow-up Time"] || "",
      remarks: f["Remarks"] || "", completed: isCompleted, createdAt: f["Created At"]
    });
  }
  
  return successResponse({ followups: results });
}

function handleCreateFollowup(session, payload) {
  if (!session) return errorResponse("Authentication required", "Unauthorized", 401);
  if (!payload.leadId || !payload.followupDate) return errorResponse("Lead ID and Follow-up date are required", "BadRequest", 400);
  
  return withLock(function() {
    var sheet = getOrCreateSheet("CRM_Followups");
    var folId = "FOL" + new Date().getTime() + ("00" + Math.floor(Math.random() * 100)).slice(-2);
    var now = new Date().toISOString();
    var employee = session.r === "Sales Executive" ? session.u : (payload.employee || session.u);
    
    sheet.appendRow([folId, payload.leadId, employee, payload.followupDate, payload.followupTime || "10:00 AM", payload.remarks || "", false, now]);
    
    var leadsSheet = getOrCreateSheet("CRM_Leads");
    var leads = sheetToObjects(leadsSheet);
    for (var i = 0; i < leads.length; i++) {
      if (leads[i]["Lead ID"] === payload.leadId) {
        leadsSheet.getRange(leads[i]._rowIndex, 11).setValue(payload.followupDate);
        leadsSheet.getRange(leads[i]._rowIndex, 13).setValue(now);
        break;
      }
    }
    
    var newVersion = incrementCrmVersion();
    
    appendAuditLog({
      username: session.u, role: session.r, action: "CREATE_FOLLOWUP", leadId: payload.leadId,
      details: "Scheduled follow-up for " + payload.followupDate + " on lead " + payload.leadId
    });
    
    return successResponse({
      followup: {
        followupId: folId, leadId: payload.leadId, employee: employee,
        followupDate: payload.followupDate, followupTime: payload.followupTime || "10:00 AM",
        remarks: payload.remarks || "", completed: false, createdAt: now
      },
      version: newVersion
    }, "Follow-up scheduled successfully");
  });
}

function handleUpdateFollowup(session, followupId, payload) {
  if (!session) return errorResponse("Authentication required", "Unauthorized", 401);
  
  return withLock(function() {
    var sheet = getOrCreateSheet("CRM_Followups");
    var followups = sheetToObjects(sheet);
    var target = null;
    
    for (var i = 0; i < followups.length; i++) {
      if (followups[i]["Follow-up ID"] === followupId) {
        target = followups[i];
        break;
      }
    }
    
    if (!target) return errorResponse("Follow-up not found", "NotFound", 404);
    
    var rowIndex = target._rowIndex;
    if (payload.completed !== undefined) {
      sheet.getRange(rowIndex, 7).setValue(Boolean(payload.completed));
    }
    if (payload.remarks !== undefined) {
      sheet.getRange(rowIndex, 6).setValue(payload.remarks);
    }
    
    var newVersion = incrementCrmVersion();
    return successResponse({ followupId: followupId, version: newVersion }, "Follow-up updated successfully");
  });
}

// =========================================================================
// SECTION 7: AGGREGATED ANALYTICS & KPIS
// =========================================================================

function handleGetAnalytics(session) {
  if (!session) return errorResponse("Authentication required", "Unauthorized", 401);
  
  var leadsSheet = getOrCreateSheet("CRM_Leads");
  var leads = sheetToObjects(leadsSheet);
  var isExecutive = (session.r === "Sales Executive");
  var currentUser = (session.u || "").toLowerCase();
  
  var now = new Date();
  var todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  
  var totalLeads = 0, todayLeads = 0, hotLeads = 0, activeLeads = 0;
  var measurementLeads = 0, quoteLeads = 0, wonLeads = 0, lostLeads = 0;
  var rnrCount = 0, rnrOver48hCount = 0;
  var totalPipelineValue = 0, totalBookingValue = 0;
  
  var sourceMap = {}, statusMap = {}, employeeMap = {}, locationMap = {}, monthlyMap = {};
  
  for (var i = 0; i < leads.length; i++) {
    var lead = leads[i];
    var assigned = (lead["Assigned Employee"] || "Unassigned").trim();
    var assignedLower = assigned.toLowerCase();
    
    if (isExecutive && assignedLower !== currentUser) continue;
    
    totalLeads++;
    var status = (lead["Status"] || "Valid UC").trim();
    var source = (lead["Source"] || "Social Media").trim();
    var location = (lead["Location"] || "Unknown").trim();
    var estVal = parseFloat(lead["Estimated Value"] || 0);
    var bookVal = parseFloat(lead["Booking Value"] || 0);
    
    totalPipelineValue += estVal;
    totalBookingValue += bookVal;
    
    var createdAtStr = lead["Created At"];
    if (createdAtStr) {
      var createTime = new Date(createdAtStr).getTime();
      if (!isNaN(createTime) && createTime >= todayStart) todayLeads++;
      
      var d = new Date(createdAtStr);
      if (!isNaN(d.getTime())) {
        var monthKey = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2);
        if (!monthlyMap[monthKey]) monthlyMap[monthKey] = { month: monthKey, total: 0, won: 0, bookingValue: 0 };
        monthlyMap[monthKey].total++;
        if (status === "Won") {
          monthlyMap[monthKey].won++;
          monthlyMap[monthKey].bookingValue += bookVal;
        }
      }
    }
    
    statusMap[status] = (statusMap[status] || 0) + 1;
    sourceMap[source] = (sourceMap[source] || 0) + 1;
    if (location) locationMap[location] = (locationMap[location] || 0) + 1;
    
    if (status === "Valid Hot") hotLeads++;
    else if (status === "Valid UC" || status === "UC 1" || status === "UC2") activeLeads++;
    else if (status === "Initial Measurement") measurementLeads++;
    else if (status === "Quote Given") quoteLeads++;
    else if (status === "Won") wonLeads++;
    else if (status === "Lost") lostLeads++;
    else if (status === "RNR") {
      rnrCount++;
      var rnrSinceStr = lead["RNR Since"];
      if (rnrSinceStr) {
        var rnrTime = new Date(rnrSinceStr).getTime();
        var diffHours = (now.getTime() - rnrTime) / (1000 * 60 * 60);
        if (diffHours >= 48) rnrOver48hCount++;
      }
    }
    
    if (!employeeMap[assigned]) {
      employeeMap[assigned] = {
        employee: assigned, totalLeads: 0, hotLeads: 0, measurementLeads: 0, quoteLeads: 0,
        wonLeads: 0, lostLeads: 0, rnrLeads: 0, estimatedValue: 0, bookingValue: 0
      };
    }
    var emp = employeeMap[assigned];
    emp.totalLeads++;
    emp.estimatedValue += estVal;
    emp.bookingValue += bookVal;
    if (status === "Valid Hot") emp.hotLeads++;
    if (status === "Initial Measurement") emp.measurementLeads++;
    if (status === "Quote Given") emp.quoteLeads++;
    if (status === "Won") emp.wonLeads++;
    if (status === "Lost") emp.lostLeads++;
    if (status === "RNR") emp.rnrLeads++;
  }
  
  var funnel = {
    totalLeads: totalLeads,
    measurement: measurementLeads + quoteLeads + wonLeads,
    quotes: quoteLeads + wonLeads,
    won: wonLeads,
    leadToMeasurementRate: totalLeads > 0 ? (((measurementLeads + quoteLeads + wonLeads) / totalLeads) * 100).toFixed(1) + "%" : "0%",
    measurementToQuoteRate: (measurementLeads + quoteLeads + wonLeads) > 0 ? (((quoteLeads + wonLeads) / (measurementLeads + quoteLeads + wonLeads)) * 100).toFixed(1) + "%" : "0%",
    quoteToWonRate: (quoteLeads + wonLeads) > 0 ? ((wonLeads / (quoteLeads + wonLeads)) * 100).toFixed(1) + "%" : "0%",
    overallConversionRate: totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) + "%" : "0%"
  };
  
  var employeeStats = [];
  for (var empName in employeeMap) {
    var e = employeeMap[empName];
    e.conversionRate = e.totalLeads > 0 ? ((e.wonLeads / e.totalLeads) * 100).toFixed(1) + "%" : "0%";
    employeeStats.push(e);
  }
  employeeStats.sort(function(a, b) { return b.wonLeads - a.wonLeads; });
  
  var monthlyStats = [];
  for (var mKey in monthlyMap) monthlyStats.push(monthlyMap[mKey]);
  monthlyStats.sort(function(a, b) { return a.month.localeCompare(b.month); });
  
  return successResponse({
    kpis: {
      totalLeads: totalLeads, todayLeads: todayLeads, hotLeads: hotLeads, activeLeads: activeLeads,
      measurementLeads: measurementLeads, quoteLeads: quoteLeads, wonLeads: wonLeads, lostLeads: lostLeads,
      rnrCount: rnrCount, rnrOver48hCount: rnrOver48hCount,
      totalPipelineValue: totalPipelineValue, totalBookingValue: totalBookingValue
    },
    funnel: funnel,
    bySource: sourceMap,
    byStatus: statusMap,
    byEmployee: employeeStats,
    byLocation: locationMap,
    monthlyTrends: monthlyStats
  });
}

// =========================================================================
// SECTION 8: ADMIN-ONLY CHATGPT AI ASSISTANT
// =========================================================================

function handleAiChat(session, payload) {
  if (!session || session.r !== "Admin") {
    return errorResponse("Forbidden: Only administrators can access the AI CRM Assistant", "Forbidden", 403);
  }
  
  var message = (payload.message || "").trim();
  if (!message) return errorResponse("Message cannot be empty", "BadRequest", 400);
  
  var contextData = buildCrmAiContext(message);
  var scriptProperties = PropertiesService.getScriptProperties();
  var openAiKey = scriptProperties.getProperty("OPENAI_API_KEY");
  var responseText = "";
  
  if (openAiKey && openAiKey.startsWith("sk-")) {
    try {
      responseText = callOpenAiChat(openAiKey, message, contextData, payload.history || []);
    } catch (e) {
      responseText = generateLocalAiFallback(message, contextData);
    }
  } else {
    responseText = generateLocalAiFallback(message, contextData);
  }
  
  appendAuditLog({
    username: session.u, role: session.r, action: "AI_QUERY",
    details: "Query: " + message.substring(0, 100)
  });
  
  return successResponse({ reply: responseText, timestamp: new Date().toISOString() });
}

function buildCrmAiContext(userQuery) {
  var leadsSheet = getOrCreateSheet("CRM_Leads");
  var leads = sheetToObjects(leadsSheet);
  var now = new Date();
  var total = leads.length;
  var statusCounts = {}, sourceCounts = {}, employeeCounts = {}, employeeWonCounts = {};
  var rnrOver48 = [];
  var totalPipeline = 0, totalBooking = 0;
  var recentLeads = [];
  
  for (var i = 0; i < leads.length; i++) {
    var lead = leads[i];
    var status = lead["Status"] || "Valid UC";
    var source = lead["Source"] || "Social Media";
    var emp = lead["Assigned Employee"] || "Unassigned";
    var estVal = parseFloat(lead["Estimated Value"] || 0);
    var bookVal = parseFloat(lead["Booking Value"] || 0);
    
    totalPipeline += estVal;
    totalBooking += bookVal;
    
    statusCounts[status] = (statusCounts[status] || 0) + 1;
    sourceCounts[source] = (sourceCounts[source] || 0) + 1;
    employeeCounts[emp] = (employeeCounts[emp] || 0) + 1;
    if (status === "Won") employeeWonCounts[emp] = (employeeWonCounts[emp] || 0) + 1;
    
    if (status === "RNR" && lead["RNR Since"]) {
      var rnrTime = new Date(lead["RNR Since"]).getTime();
      var diffHours = (now.getTime() - rnrTime) / (1000 * 60 * 60);
      if (diffHours >= 48) {
        rnrOver48.push({ id: lead["Lead ID"], name: lead["Client Name"], employee: emp, hours: Math.round(diffHours), location: lead["Location"] });
      }
    }
    
    if (i < 15) {
      recentLeads.push({ id: lead["Lead ID"], name: lead["Client Name"], source: source, status: status, employee: emp, location: lead["Location"], estValue: estVal, bookValue: bookVal });
    }
  }
  
  return {
    timestamp: now.toISOString(), totalLeads: total, totalPipelineValueINR: totalPipeline, totalBookingValueINR: totalBooking,
    leadsByStatus: statusCounts, leadsBySource: sourceCounts, leadsByEmployee: employeeCounts, wonByEmployee: employeeWonCounts,
    rnrOver48HoursCount: rnrOver48.length, rnrOver48HoursSamples: rnrOver48.slice(0, 10), recentLeadsSample: recentLeads
  };
}

function callOpenAiChat(apiKey, query, contextData, history) {
  var url = "https://api.openai.com/v1/chat/completions";
  var systemPrompt = "You are the AI Executive Assistant for Windoorstech CRM. You have real-time access to Google Sheets CRM data. Provide clear, concise, professional business insights. Format with bold and bullet points. Values are in INR (₹).\n\nCRM LIVE CONTEXT:\n" + JSON.stringify(contextData, null, 2);
  
  var messages = [{ role: "system", content: systemPrompt }];
  if (Array.isArray(history)) {
    for (var i = Math.max(0, history.length - 6); i < history.length; i++) {
      messages.push({ role: history[i].sender === "user" ? "user" : "assistant", content: history[i].text });
    }
  }
  messages.push({ role: "user", content: query });
  
  var options = {
    method: "post", contentType: "application/json",
    headers: { "Authorization": "Bearer " + apiKey },
    payload: JSON.stringify({ model: "gpt-4o-mini", messages: messages, temperature: 0.3, max_tokens: 800 }),
    muteHttpExceptions: true
  };
  
  var response = UrlFetchApp.fetch(url, options);
  var json = JSON.parse(response.getContentText());
  return json.choices[0].message.content;
}

function generateLocalAiFallback(query, ctx) {
  var q = query.toLowerCase();
  
  if (q.indexOf("rnr") !== -1 || q.indexOf("delay") !== -1) {
    var out = "**RNR Lead Alert Analysis**\n\n• **Total RNR > 48 Hours:** " + ctx.rnrOver48HoursCount + " leads\n";
    if (ctx.rnrOver48HoursSamples.length > 0) {
      out += "\n**Leads requiring immediate intervention:**\n";
      for (var i = 0; i < ctx.rnrOver48HoursSamples.length; i++) {
        var s = ctx.rnrOver48HoursSamples[i];
        out += "- **" + s.id + "** (" + s.name + ") assigned to *" + s.employee + "* - **" + s.hours + "h in RNR** (" + s.location + ")\n";
      }
    }
    return out;
  }
  
  if (q.indexOf("conversion") !== -1 || q.indexOf("employee") !== -1) {
    var out2 = "**Employee Performance Summary**\n\n";
    for (var emp in ctx.leadsByEmployee) {
      var total = ctx.leadsByEmployee[emp];
      var won = ctx.wonByEmployee[emp] || 0;
      var rate = total > 0 ? ((won / total) * 100).toFixed(1) : "0.0";
      out2 += "• **" + emp + "**: " + total + " leads | " + won + " won (" + rate + "% conversion)\n";
    }
    return out2;
  }
  
  if (q.indexOf("pipeline") !== -1 || q.indexOf("value") !== -1 || q.indexOf("revenue") !== -1) {
    return "**Financial Pipeline Overview**\n\n• **Estimated Pipeline:** ₹" + Number(ctx.totalPipelineValueINR).toLocaleString('en-IN') + "\n• **Closed Booking:** ₹" + Number(ctx.totalBookingValueINR).toLocaleString('en-IN') + "\n• **Total Leads:** " + ctx.totalLeads;
  }
  
  return "**CRM Executive Snapshot**\n\n• **Total Leads:** " + ctx.totalLeads + "\n• **Hot Leads:** " + (ctx.leadsByStatus["Valid Hot"] || 0) + "\n• **Won Deals:** " + (ctx.leadsByStatus["Won"] || 0) + "\n• **RNR > 48h:** " + ctx.rnrOver48HoursCount + " leads\n• **Pipeline:** ₹" + Number(ctx.totalPipelineValueINR).toLocaleString('en-IN');
}

// =========================================================================
// SECTION 9: WEB APP HTTP ROUTERS (doGet & doPost)
// =========================================================================

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = params.action || "ping";
    
    if (action === "ping") {
      return successResponse({ status: "online", timestamp: new Date().toISOString() });
    }
    
    if (action === "getVersion" || action === "sync") {
      var currentVersion = parseInt(getMetaValue("CRM_VERSION", "1000"), 10);
      var lastUpdated = getMetaValue("LAST_UPDATED_AT", new Date().toISOString());
      return successResponse({ version: currentVersion, lastUpdated: lastUpdated, serverTime: new Date().toISOString() });
    }
    
    if (action === "initializeCRM") {
      return successResponse(initializeCRM());
    }
    
    var token = extractToken(e, params);
    var session = verifySessionToken(token);
    
    if (action === "me" || action === "authMe") return handleAuthMe(session);
    if (!session) return errorResponse("Unauthorized: Valid session token required", "Unauthorized", 401);
    
    if (action === "getLeads" || action === "leads") return handleGetLeads(session, params);
    if (action === "getEmployees" || action === "employees") return handleGetEmployees(session);
    if (action === "getFollowups" || action === "followups") return handleGetFollowups(session);
    if (action === "getAnalytics" || action === "analytics") return handleGetAnalytics(session);
    if (action === "getAuditLogs" || action === "auditLogs") return getAuditLogs(session, params);
    
    return errorResponse("Unknown GET action: " + action, "BadRequest", 400);
  } catch (err) {
    Logger.log("doGet Error: " + err.stack);
    return errorResponse(err.message, "InternalServerError", 500);
  }
}

function doPost(e) {
  try {
    var params = (e && e.parameter) || {};
    var postData = parsePostPayload(e);
    var action = params.action || postData.action;
    
    if (!action) return errorResponse("Action parameter is required", "BadRequest", 400);
    if (action === "login") return handleLogin(postData);
    if (action === "initializeCRM") return successResponse(initializeCRM());
    
    var token = extractToken(e, params, postData);
    var session = verifySessionToken(token);
    
    if (action === "logout") return handleLogout(session, postData);
    if (!session) return errorResponse("Unauthorized: Valid session token required", "Unauthorized", 401);
    
    if (action === "createLead") return handleCreateLead(session, postData);
    if (action === "updateLead") {
      var leadId = postData.leadId || params.leadId || postData.id;
      return handleUpdateLead(session, leadId, postData);
    }
    if (action === "deleteLead") {
      var delLeadId = postData.leadId || params.leadId || postData.id;
      return handleDeleteLead(session, delLeadId);
    }
    if (action === "createFollowup") return handleCreateFollowup(session, postData);
    if (action === "updateFollowup") {
      var folId = postData.followupId || params.followupId || postData.id;
      return handleUpdateFollowup(session, folId, postData);
    }
    if (action === "createEmployee") return handleCreateEmployee(session, postData);
    if (action === "updateEmployee") {
      var userId = postData.userId || params.userId || postData.id;
      return handleUpdateEmployee(session, userId, postData);
    }
    if (action === "resetPassword") {
      var resetUserId = postData.userId || params.userId || postData.id;
      return handleResetPassword(session, resetUserId, postData);
    }
    if (action === "aiChat" || action === "chat") return handleAiChat(session, postData);
    
    return errorResponse("Unknown POST action: " + action, "BadRequest", 400);
  } catch (err) {
    Logger.log("doPost Error: " + err.stack);
    return errorResponse(err.message, "InternalServerError", 500);
  }
}

function extractToken(e, params, postData) {
  params = params || {};
  postData = postData || {};
  if (params.token) return params.token;
  if (postData.token) return postData.token;
  return null;
}

function parsePostPayload(e) {
  if (!e) return {};
  if (e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (ex) {
      return e.parameter || {};
    }
  }
  return e.parameter || {};
}
