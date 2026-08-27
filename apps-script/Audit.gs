/**
 * Real-Time Multi-Device CRM Lead Management
 * Audit.gs - Append-only Audit Trail & Logging Engine
 */

/**
 * Append an immutable record to CRM_Audit_Logs
 */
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

/**
 * Get audit logs (Admin only)
 */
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
  
  // Sort descending by timestamp
  logs.sort(function(a, b) {
    return new Date(b["Timestamp"]).getTime() - new Date(a["Timestamp"]).getTime();
  });
  
  // Apply optional filters
  var filtered = logs.filter(function(log) {
    if (actionFilter && log["Action"] !== actionFilter) return false;
    if (userFilter && log["Username"].toLowerCase() !== userFilter.toLowerCase()) return false;
    if (leadIdFilter && log["Lead ID"] !== leadIdFilter) return false;
    return true;
  });
  
  var paginated = filtered.slice(0, limit);
  return successResponse({
    total: filtered.length,
    logs: paginated
  });
}
