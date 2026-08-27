/**
 * Real-Time Multi-Device CRM Lead Management
 * Auth.gs - Authentication, Token Management & Session Verification
 */

/**
 * Handle Login Request
 */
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
  
  // Update Last Login in sheet
  var now = new Date().toISOString();
  usersSheet.getRange(rowIndex, 9).setValue(now); // Column 9 is Last Login
  
  // Generate session token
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

/**
 * Handle Auth Me / Verify Session
 */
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

/**
 * Handle Logout
 */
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
