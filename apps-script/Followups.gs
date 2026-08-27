/**
 * Real-Time Multi-Device CRM Lead Management
 * Followups.gs - Follow-up Scheduling, Reminders & Completion
 */

/**
 * Get followups list
 */
function handleGetFollowups(session) {
  if (!session) {
    return errorResponse("Authentication required", "Unauthorized", 401);
  }
  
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
      followupId: f["Follow-up ID"],
      leadId: f["Lead ID"],
      employee: f["Employee"],
      followupDate: f["Follow-up Date"],
      followupTime: f["Follow-up Time"] || "",
      remarks: f["Remarks"] || "",
      completed: isCompleted,
      createdAt: f["Created At"]
    });
  }
  
  return successResponse({
    followups: results
  });
}

/**
 * Create a new follow-up
 */
function handleCreateFollowup(session, payload) {
  if (!session) {
    return errorResponse("Authentication required", "Unauthorized", 401);
  }
  
  if (!payload.leadId || !payload.followupDate) {
    return errorResponse("Lead ID and Follow-up date are required", "BadRequest", 400);
  }
  
  return withLock(function() {
    var sheet = getOrCreateSheet("CRM_Followups");
    var folId = "FOL" + new Date().getTime() + ("00" + Math.floor(Math.random() * 100)).slice(-2);
    var now = new Date().toISOString();
    var employee = session.r === "Sales Executive" ? session.u : (payload.employee || session.u);
    
    sheet.appendRow([
      folId,
      payload.leadId,
      employee,
      payload.followupDate,
      payload.followupTime || "10:00 AM",
      payload.remarks || "",
      false,
      now
    ]);
    
    // Also update Next Follow-up in CRM_Leads for tabular convenience
    var leadsSheet = getOrCreateSheet("CRM_Leads");
    var leads = sheetToObjects(leadsSheet);
    for (var i = 0; i < leads.length; i++) {
      if (leads[i]["Lead ID"] === payload.leadId) {
        leadsSheet.getRange(leads[i]._rowIndex, 11).setValue(payload.followupDate); // Column 11: Next Follow-up
        leadsSheet.getRange(leads[i]._rowIndex, 13).setValue(now); // Column 13: Updated At
        break;
      }
    }
    
    var newVersion = incrementCrmVersion();
    
    appendAuditLog({
      username: session.u,
      role: session.r,
      action: "CREATE_FOLLOWUP",
      leadId: payload.leadId,
      details: "Scheduled follow-up for " + payload.followupDate + " on lead " + payload.leadId
    });
    
    return successResponse({
      followup: {
        followupId: folId,
        leadId: payload.leadId,
        employee: employee,
        followupDate: payload.followupDate,
        followupTime: payload.followupTime || "10:00 AM",
        remarks: payload.remarks || "",
        completed: false,
        createdAt: now
      },
      version: newVersion
    }, "Follow-up scheduled successfully");
  });
}

/**
 * Update follow-up status (e.g. mark completed)
 */
function handleUpdateFollowup(session, followupId, payload) {
  if (!session) {
    return errorResponse("Authentication required", "Unauthorized", 401);
  }
  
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
    
    if (!target) {
      return errorResponse("Follow-up not found", "NotFound", 404);
    }
    
    var rowIndex = target._rowIndex;
    if (payload.completed !== undefined) {
      sheet.getRange(rowIndex, 7).setValue(Boolean(payload.completed)); // Column 7 is Completed
    }
    if (payload.remarks !== undefined) {
      sheet.getRange(rowIndex, 6).setValue(payload.remarks); // Column 6 is Remarks
    }
    
    var newVersion = incrementCrmVersion();
    return successResponse({ followupId: followupId, version: newVersion }, "Follow-up updated successfully");
  });
}
