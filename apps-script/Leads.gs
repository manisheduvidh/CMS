/**
 * Real-Time Multi-Device CRM Lead Management
 * Leads.gs - Leads CRUD, Concurrency, RBAC & Status/RNR Management
 */

/**
 * Get all leads (enforces RBAC: Sales Executives only see their assigned leads)
 */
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
    
    // RBAC: If sales executive, only allow their own leads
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

/**
 * Create a new lead
 */
function handleCreateLead(session, payload) {
  if (!session) {
    return errorResponse("Authentication required", "Unauthorized", 401);
  }
  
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
    
    // Assign employee: if Executive creates it, default to themselves unless admin specified
    var assignedEmployee = payload.assignedEmployee || session.u;
    if (session.r === "Sales Executive") {
      assignedEmployee = session.u;
    }
    
    var rowData = [
      leadId,
      source,
      payload.clientName.trim(),
      payload.contactNumber.trim(),
      payload.clientDetails || "",
      payload.location || "",
      assignedEmployee,
      status,
      rnrSince,
      payload.remarks || "",
      payload.nextFollowup || "",
      now, // Created At
      now, // Updated At
      session.u, // Created By
      session.u, // Updated By
      parseFloat(payload.estimatedValue || 0),
      parseFloat(payload.bookingValue || 0),
      payload.lostReason || ""
    ];
    
    sheet.appendRow(rowData);
    var newVersion = incrementCrmVersion();
    
    appendAuditLog({
      username: session.u,
      role: session.r,
      action: "CREATE_LEAD",
      leadId: leadId,
      newValue: {
        clientName: payload.clientName,
        source: source,
        assignedEmployee: assignedEmployee,
        status: status
      },
      details: "Created lead " + leadId + " for " + payload.clientName
    });
    
    return successResponse({
      lead: {
        leadId: leadId,
        source: source,
        clientName: payload.clientName,
        contactNumber: payload.contactNumber,
        clientDetails: payload.clientDetails || "",
        location: payload.location || "",
        assignedEmployee: assignedEmployee,
        status: status,
        rnrSince: rnrSince,
        remarks: payload.remarks || "",
        nextFollowup: payload.nextFollowup || "",
        createdAt: now,
        updatedAt: now,
        createdBy: session.u,
        updatedBy: session.u,
        estimatedValue: parseFloat(payload.estimatedValue || 0),
        bookingValue: parseFloat(payload.bookingValue || 0),
        lostReason: payload.lostReason || ""
      },
      version: newVersion
    }, "Lead created successfully");
  });
}

/**
 * Update an existing lead
 */
function handleUpdateLead(session, leadId, payload) {
  if (!session) {
    return errorResponse("Authentication required", "Unauthorized", 401);
  }
  
  if (!leadId) {
    return errorResponse("Lead ID is required", "BadRequest", 400);
  }
  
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
    
    if (!targetLead) {
      return errorResponse("Lead not found: " + leadId, "NotFound", 404);
    }
    
    // RBAC: Check if executive has permission for this lead
    if (session.r === "Sales Executive") {
      var assigned = (targetLead["Assigned Employee"] || "").toLowerCase();
      if (assigned !== session.u.toLowerCase()) {
        return errorResponse("Forbidden: You can only edit leads assigned to you", "Forbidden", 403);
      }
      // Sales executive cannot change Assigned Employee or Source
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
    
    // RNR timestamp logic:
    // If transitioning to RNR, set RNR Since. If transitioning out, clear it.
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
    
    // Update row in sheet (1-based index)
    // Columns: 1:Lead ID, 2:Source, 3:Client Name, 4:Contact Number, 5:Client Details, 6:Location,
    // 7:Assigned Employee, 8:Status, 9:RNR Since, 10:Remarks, 11:Next Follow-up,
    // 12:Created At, 13:Updated At, 14:Created By, 15:Updated By, 16:Estimated Value, 17:Booking Value, 18:Lost Reason
    var rowValues = [
      leadId,
      updatedSource,
      updatedClientName,
      updatedContactNumber,
      updatedClientDetails,
      updatedLocation,
      updatedAssignedEmployee,
      newStatus,
      rnrSince,
      updatedRemarks,
      updatedNextFollowup,
      targetLead["Created At"],
      now,
      targetLead["Created By"],
      session.u,
      updatedEstValue,
      updatedBookingValue,
      updatedLostReason
    ];
    
    sheet.getRange(rowIndex, 1, 1, 18).setValues([rowValues]);
    var newVersion = incrementCrmVersion();
    
    var actionName = "UPDATE_LEAD";
    if (oldStatus !== newStatus) actionName = "STATUS_CHANGE";
    if (targetLead["Assigned Employee"] !== updatedAssignedEmployee) actionName = "REASSIGN_LEAD";
    
    appendAuditLog({
      username: session.u,
      role: session.r,
      action: actionName,
      leadId: leadId,
      oldValue: { status: oldStatus, assignedEmployee: targetLead["Assigned Employee"] },
      newValue: { status: newStatus, assignedEmployee: updatedAssignedEmployee },
      details: "Updated lead " + leadId + (oldStatus !== newStatus ? " (Status: " + oldStatus + " -> " + newStatus + ")" : "")
    });
    
    return successResponse({
      lead: {
        leadId: leadId,
        source: updatedSource,
        clientName: updatedClientName,
        contactNumber: updatedContactNumber,
        clientDetails: updatedClientDetails,
        location: updatedLocation,
        assignedEmployee: updatedAssignedEmployee,
        status: newStatus,
        rnrSince: rnrSince,
        remarks: updatedRemarks,
        nextFollowup: updatedNextFollowup,
        createdAt: targetLead["Created At"],
        updatedAt: now,
        createdBy: targetLead["Created By"],
        updatedBy: session.u,
        estimatedValue: updatedEstValue,
        bookingValue: updatedBookingValue,
        lostReason: updatedLostReason
      },
      version: newVersion
    }, "Lead updated successfully");
  });
}

/**
 * Delete a lead (Admin only)
 */
function handleDeleteLead(session, leadId) {
  if (!session || session.r !== "Admin") {
    return errorResponse("Forbidden: Only administrators can delete leads", "Forbidden", 403);
  }
  
  if (!leadId) {
    return errorResponse("Lead ID is required", "BadRequest", 400);
  }
  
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
    
    if (rowIndex === -1) {
      return errorResponse("Lead not found: " + leadId, "NotFound", 404);
    }
    
    sheet.deleteRow(rowIndex);
    var newVersion = incrementCrmVersion();
    
    appendAuditLog({
      username: session.u,
      role: session.r,
      action: "DELETE_LEAD",
      leadId: leadId,
      oldValue: { clientName: targetLead["Client Name"], source: targetLead["Source"] },
      details: "Deleted lead " + leadId + " (" + targetLead["Client Name"] + ")"
    });
    
    return successResponse({
      leadId: leadId,
      version: newVersion
    }, "Lead deleted successfully");
  });
}
