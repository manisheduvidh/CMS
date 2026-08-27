/**
 * Real-Time Multi-Device CRM Lead Management
 * Employees.gs - Employee & User Directory, Roles, and Password Resets
 */

/**
 * Get Employees list
 * Admin gets full details (User ID, Username, Name, Role, Active, CreatedAt, LastLogin).
 * Sales Executives get list of active names for display purposes.
 */
function handleGetEmployees(session) {
  if (!session) {
    return errorResponse("Authentication required", "Unauthorized", 401);
  }
  
  var usersSheet = getOrCreateSheet("CRM_Users");
  var users = sheetToObjects(usersSheet);
  
  var result = [];
  var isAdmin = (session.r === "Admin");
  
  for (var i = 0; i < users.length; i++) {
    var u = users[i];
    var isActive = (u["Active"] === true || u["Active"] === "TRUE" || u["Active"] === "true");
    
    if (isAdmin) {
      result.push({
        userId: u["User ID"],
        username: u["Username"],
        name: u["Name"],
        role: u["Role"],
        active: isActive,
        createdAt: u["Created At"],
        updatedAt: u["Updated At"],
        lastLogin: u["Last Login"]
      });
    } else {
      // Sales executive only gets active employee names for assignment dropdowns
      if (isActive) {
        result.push({
          username: u["Username"],
          name: u["Name"],
          role: u["Role"]
        });
      }
    }
  }
  
  return successResponse({
    employees: result
  });
}

/**
 * Create a new employee (Admin only)
 */
function handleCreateEmployee(session, payload) {
  if (!session || session.r !== "Admin") {
    return errorResponse("Forbidden: Only administrators can create employees", "Forbidden", 403);
  }
  
  var username = (payload.username || "").trim().toLowerCase();
  var name = (payload.name || "").trim();
  var password = payload.password || "password123";
  var role = payload.role || "Sales Executive";
  
  if (!username || !name) {
    return errorResponse("Username and Name are required", "BadRequest", 400);
  }
  
  return withLock(function() {
    var usersSheet = getOrCreateSheet("CRM_Users");
    var users = sheetToObjects(usersSheet);
    
    // Check if username already exists
    for (var i = 0; i < users.length; i++) {
      if (users[i]["Username"] && users[i]["Username"].toLowerCase() === username) {
        return errorResponse("Username already exists", "Conflict", 409);
      }
    }
    
    var newUserId = "USR" + ("000" + (users.length + 1)).slice(-3);
    var now = new Date().toISOString();
    var hash = hashPassword(password);
    
    usersSheet.appendRow([
      newUserId,
      username,
      hash,
      name,
      role,
      true,
      now,
      now,
      ""
    ]);
    
    appendAuditLog({
      username: session.u,
      role: session.r,
      action: "CREATE_EMPLOYEE",
      newValue: { userId: newUserId, username: username, name: name, role: role },
      details: "Created new employee " + name + " (" + username + ")"
    });
    
    return successResponse({
      employee: {
        userId: newUserId,
        username: username,
        name: name,
        role: role,
        active: true,
        createdAt: now,
        updatedAt: now,
        lastLogin: ""
      }
    }, "Employee created successfully");
  });
}

/**
 * Update employee details or status (Admin only)
 */
function handleUpdateEmployee(session, userId, payload) {
  if (!session || session.r !== "Admin") {
    return errorResponse("Forbidden: Only administrators can update employees", "Forbidden", 403);
  }
  
  if (!userId) {
    return errorResponse("User ID is required", "BadRequest", 400);
  }
  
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
    
    if (!targetUser) {
      return errorResponse("Employee not found", "NotFound", 404);
    }
    
    var now = new Date().toISOString();
    var updatedName = payload.name !== undefined ? payload.name.trim() : targetUser["Name"];
    var updatedRole = payload.role !== undefined ? payload.role : targetUser["Role"];
    var updatedActive = payload.active !== undefined ? Boolean(payload.active) : targetUser["Active"];
    
    // CRM_Users Columns: 1:User ID, 2:Username, 3:Password Hash, 4:Name, 5:Role, 6:Active, 7:Created At, 8:Updated At, 9:Last Login
    usersSheet.getRange(rowIndex, 4).setValue(updatedName);
    usersSheet.getRange(rowIndex, 5).setValue(updatedRole);
    usersSheet.getRange(rowIndex, 6).setValue(updatedActive);
    usersSheet.getRange(rowIndex, 8).setValue(now);
    
    var action = updatedActive === false ? "DISABLE_EMPLOYEE" : "UPDATE_EMPLOYEE";
    appendAuditLog({
      username: session.u,
      role: session.r,
      action: action,
      details: "Updated employee " + targetUser["Username"] + " (Active: " + updatedActive + ")"
    });
    
    return successResponse({
      employee: {
        userId: userId,
        username: targetUser["Username"],
        name: updatedName,
        role: updatedRole,
        active: updatedActive,
        createdAt: targetUser["Created At"],
        updatedAt: now,
        lastLogin: targetUser["Last Login"]
      }
    }, "Employee updated successfully");
  });
}

/**
 * Reset employee password (Admin only)
 */
function handleResetPassword(session, userId, payload) {
  if (!session || session.r !== "Admin") {
    return errorResponse("Forbidden: Only administrators can reset employee passwords", "Forbidden", 403);
  }
  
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
    
    if (rowIndex === -1) {
      return errorResponse("Employee not found", "NotFound", 404);
    }
    
    var hash = hashPassword(newPassword);
    var now = new Date().toISOString();
    
    usersSheet.getRange(rowIndex, 3).setValue(hash); // Column 3 is Password Hash
    usersSheet.getRange(rowIndex, 8).setValue(now); // Column 8 is Updated At
    
    appendAuditLog({
      username: session.u,
      role: session.r,
      action: "PASSWORD_RESET",
      details: "Reset password for employee " + targetUsername
    });
    
    return successResponse({}, "Password reset successfully for " + targetUsername);
  });
}
