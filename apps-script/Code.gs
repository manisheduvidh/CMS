/**
 * Real-Time Multi-Device CRM Lead Management
 * Code.gs - Google Apps Script Web App Main Entry Point, Router & CORS
 * 
 * GitHub Pages -> React CRM Frontend -> Google Apps Script API -> Google Sheets Database
 */

/**
 * Handle HTTP GET Requests
 */
function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = params.action || "ping";
    
    // 1. Health check & Version sync (no auth required for quick polling)
    if (action === "ping") {
      return successResponse({ status: "online", timestamp: new Date().toISOString() });
    }
    
    if (action === "getVersion" || action === "sync") {
      var currentVersion = parseInt(getMetaValue("CRM_VERSION", "1000"), 10);
      var lastUpdated = getMetaValue("LAST_UPDATED_AT", new Date().toISOString());
      return successResponse({
        version: currentVersion,
        lastUpdated: lastUpdated,
        serverTime: new Date().toISOString()
      });
    }
    
    if (action === "initializeCRM") {
      var initResult = initializeCRM();
      return successResponse(initResult);
    }
    
    // 2. Auth Verification for Protected GET endpoints
    var token = extractToken(e, params);
    var session = verifySessionToken(token);
    
    if (action === "me" || action === "authMe") {
      return handleAuthMe(session);
    }
    
    if (!session) {
      return errorResponse("Unauthorized: Valid session token required", "Unauthorized", 401);
    }
    
    if (action === "getLeads" || action === "leads") {
      return handleGetLeads(session, params);
    }
    
    if (action === "getEmployees" || action === "employees") {
      return handleGetEmployees(session);
    }
    
    if (action === "getFollowups" || action === "followups") {
      return handleGetFollowups(session);
    }
    
    if (action === "getAnalytics" || action === "analytics") {
      return handleGetAnalytics(session);
    }
    
    if (action === "getAuditLogs" || action === "auditLogs") {
      return getAuditLogs(session, params);
    }
    
    return errorResponse("Unknown GET action: " + action, "BadRequest", 400);
  } catch (err) {
    Logger.log("doGet Error: " + err.stack);
    return errorResponse(err.message, "InternalServerError", 500);
  }
}

/**
 * Handle HTTP POST Requests
 */
function doPost(e) {
  try {
    var params = (e && e.parameter) || {};
    var postData = parsePostPayload(e);
    var action = params.action || postData.action;
    
    if (!action) {
      return errorResponse("Action parameter is required in URL or body", "BadRequest", 400);
    }
    
    // 1. Public Endpoints
    if (action === "login") {
      return handleLogin(postData);
    }
    
    if (action === "initializeCRM") {
      return successResponse(initializeCRM());
    }
    
    // 2. Protected Endpoints
    var token = extractToken(e, params, postData);
    var session = verifySessionToken(token);
    
    if (action === "logout") {
      return handleLogout(session, postData);
    }
    
    if (!session) {
      return errorResponse("Unauthorized: Valid session token required", "Unauthorized", 401);
    }
    
    // Leads actions
    if (action === "createLead") {
      return handleCreateLead(session, postData);
    }
    
    if (action === "updateLead") {
      var leadId = postData.leadId || params.leadId || postData.id;
      return handleUpdateLead(session, leadId, postData);
    }
    
    if (action === "deleteLead") {
      var delLeadId = postData.leadId || params.leadId || postData.id;
      return handleDeleteLead(session, delLeadId);
    }
    
    // Follow-ups actions
    if (action === "createFollowup") {
      return handleCreateFollowup(session, postData);
    }
    
    if (action === "updateFollowup") {
      var folId = postData.followupId || params.followupId || postData.id;
      return handleUpdateFollowup(session, folId, postData);
    }
    
    // Employees actions (Admin only)
    if (action === "createEmployee") {
      return handleCreateEmployee(session, postData);
    }
    
    if (action === "updateEmployee") {
      var userId = postData.userId || params.userId || postData.id;
      return handleUpdateEmployee(session, userId, postData);
    }
    
    if (action === "resetPassword") {
      var resetUserId = postData.userId || params.userId || postData.id;
      return handleResetPassword(session, resetUserId, postData);
    }
    
    // AI Assistant action (Admin only)
    if (action === "aiChat" || action === "chat") {
      return handleAiChat(session, postData);
    }
    
    return errorResponse("Unknown POST action: " + action, "BadRequest", 400);
  } catch (err) {
    Logger.log("doPost Error: " + err.stack);
    return errorResponse(err.message, "InternalServerError", 500);
  }
}

/**
 * Extract token from Headers, query params, or post data
 */
function extractToken(e, params, postData) {
  params = params || {};
  postData = postData || {};
  
  if (params.token) return params.token;
  if (postData.token) return postData.token;
  
  // Note: Google Apps Script Web App strips custom headers in some environments,
  // so passing token in query string or postData ensures 100% reliable multi-device connectivity.
  return null;
}

/**
 * Safely parse incoming POST body JSON or Form
 */
function parsePostPayload(e) {
  if (!e) return {};
  if (e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (ex) {
      // Form-encoded fallback
      return e.parameter || {};
    }
  }
  return e.parameter || {};
}
