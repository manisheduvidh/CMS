/**
 * Real-Time Multi-Device CRM Lead Management
 * AI.gs - Admin-Only ChatGPT CRM Assistant with Structured Context & Security
 */

/**
 * Handle AI Assistant Chat Request (Admin Only)
 */
function handleAiChat(session, payload) {
  if (!session || session.r !== "Admin") {
    return errorResponse("Forbidden: Only administrators can access the AI CRM Assistant", "Forbidden", 403);
  }
  
  var message = (payload.message || "").trim();
  if (!message) {
    return errorResponse("Message cannot be empty", "BadRequest", 400);
  }
  
  // 1. Gather summarized CRM context
  var contextData = buildCrmAiContext(message);
  
  // 2. Read OpenAI Key from Script Properties
  var scriptProperties = PropertiesService.getScriptProperties();
  var openAiKey = scriptProperties.getProperty("OPENAI_API_KEY");
  
  var responseText = "";
  
  if (openAiKey && openAiKey.startsWith("sk-")) {
    try {
      responseText = callOpenAiChat(openAiKey, message, contextData, payload.history || []);
    } catch (e) {
      Logger.log("OpenAI API call failed: " + e.message);
      responseText = generateLocalAiFallback(message, contextData);
    }
  } else {
    // If OpenAI key is not yet configured in Script Properties, provide intelligent local AI analysis
    responseText = generateLocalAiFallback(message, contextData);
  }
  
  appendAuditLog({
    username: session.u,
    role: session.r,
    action: "AI_QUERY",
    details: "Query: " + message.substring(0, 100)
  });
  
  return successResponse({
    reply: responseText,
    timestamp: new Date().toISOString()
  });
}

/**
 * Build structured, concise CRM context for AI
 */
function buildCrmAiContext(userQuery) {
  var leadsSheet = getOrCreateSheet("CRM_Leads");
  var leads = sheetToObjects(leadsSheet);
  
  var now = new Date();
  var total = leads.length;
  var statusCounts = {};
  var sourceCounts = {};
  var employeeCounts = {};
  var employeeWonCounts = {};
  var rnrOver48 = [];
  var totalPipeline = 0;
  var totalBooking = 0;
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
    if (status === "Won") {
      employeeWonCounts[emp] = (employeeWonCounts[emp] || 0) + 1;
    }
    
    // Check RNR 48h
    if (status === "RNR" && lead["RNR Since"]) {
      var rnrTime = new Date(lead["RNR Since"]).getTime();
      var diffHours = (now.getTime() - rnrTime) / (1000 * 60 * 60);
      if (diffHours >= 48) {
        rnrOver48.push({
          id: lead["Lead ID"],
          name: lead["Client Name"],
          employee: emp,
          hours: Math.round(diffHours),
          location: lead["Location"]
        });
      }
    }
    
    if (i < 15) {
      recentLeads.push({
        id: lead["Lead ID"],
        name: lead["Client Name"],
        source: source,
        status: status,
        employee: emp,
        location: lead["Location"],
        estValue: estVal,
        bookValue: bookVal,
        nextFollowup: lead["Next Follow-up"]
      });
    }
  }
  
  return {
    timestamp: now.toISOString(),
    totalLeads: total,
    totalPipelineValueINR: totalPipeline,
    totalBookingValueINR: totalBooking,
    leadsByStatus: statusCounts,
    leadsBySource: sourceCounts,
    leadsByEmployee: employeeCounts,
    wonByEmployee: employeeWonCounts,
    rnrOver48HoursCount: rnrOver48.length,
    rnrOver48HoursSamples: rnrOver48.slice(0, 10),
    recentLeadsSample: recentLeads
  };
}

/**
 * Call OpenAI API via UrlFetchApp
 */
function callOpenAiChat(apiKey, query, contextData, history) {
  var url = "https://api.openai.com/v1/chat/completions";
  
  var systemPrompt = "You are the AI Executive Assistant for Windoorstech CRM. " +
    "You have real-time access to the company's Google Sheets CRM data. " +
    "Provide clear, concise, professional, and actionable business insights. " +
    "Use bullet points and bold formatting for numbers. Values are in INR (₹). " +
    "\n\nCURRENT CRM LIVE DATA CONTEXT:\n" + JSON.stringify(contextData, null, 2);
  
  var messages = [
    { role: "system", content: systemPrompt }
  ];
  
  if (Array.isArray(history)) {
    for (var i = Math.max(0, history.length - 6); i < history.length; i++) {
      messages.push({
        role: history[i].sender === "user" ? "user" : "assistant",
        content: history[i].text
      });
    }
  }
  
  messages.push({ role: "user", content: query });
  
  var payload = {
    model: "gpt-4o-mini",
    messages: messages,
    temperature: 0.3,
    max_tokens: 800
  };
  
  var options = {
    method: "post",
    contentType: "application/json",
    headers: {
      "Authorization": "Bearer " + apiKey
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  
  var response = UrlFetchApp.fetch(url, options);
  var responseCode = response.getResponseCode();
  var responseBody = response.getContentText();
  
  if (responseCode !== 200) {
    throw new Error("OpenAI API returned status " + responseCode + ": " + responseBody);
  }
  
  var json = JSON.parse(responseBody);
  return json.choices[0].message.content;
}

/**
 * Intelligent Local Query Engine (works without OpenAI key or offline fallback)
 */
function generateLocalAiFallback(query, ctx) {
  var q = query.toLowerCase();
  
  if (q.indexOf("rnr") !== -1 || q.indexOf("delay") !== -1) {
    var out = "**RNR Lead Alert Analysis**\n\n";
    out += "• **Total RNR > 48 Hours:** " + ctx.rnrOver48HoursCount + " leads\n";
    if (ctx.rnrOver48HoursSamples.length > 0) {
      out += "\n**Leads requiring immediate executive intervention:**\n";
      for (var i = 0; i < ctx.rnrOver48HoursSamples.length; i++) {
        var s = ctx.rnrOver48HoursSamples[i];
        out += "- **" + s.id + "** (" + s.name + ") assigned to *" + s.employee + "* - In RNR for **" + s.hours + " hours** (" + s.location + ")\n";
      }
    } else {
      out += "No leads currently overdue in RNR state past 48 hours.\n";
    }
    return out;
  }
  
  if (q.indexOf("conversion") !== -1 || q.indexOf("best") !== -1 || q.indexOf("highest") !== -1 || q.indexOf("employee") !== -1) {
    var out2 = "**Employee Performance & Conversion Summary**\n\n";
    for (var emp in ctx.leadsByEmployee) {
      var total = ctx.leadsByEmployee[emp];
      var won = ctx.wonByEmployee[emp] || 0;
      var rate = total > 0 ? ((won / total) * 100).toFixed(1) : "0.0";
      out2 += "• **" + emp + "**: " + total + " leads | " + won + " won (" + rate + "% conversion)\n";
    }
    return out2;
  }
  
  if (q.indexOf("pipeline") !== -1 || q.indexOf("value") !== -1 || q.indexOf("revenue") !== -1 || q.indexOf("booking") !== -1) {
    return "**Financial Pipeline Overview**\n\n" +
      "• **Estimated Pipeline Value:** ₹" + Number(ctx.totalPipelineValueINR).toLocaleString('en-IN') + "\n" +
      "• **Total Closed Booking Value:** ₹" + Number(ctx.totalBookingValueINR).toLocaleString('en-IN') + "\n" +
      "• **Total Leads Count:** " + ctx.totalLeads + "\n" +
      "• **Active Hot Leads:** " + (ctx.leadsByStatus["Valid Hot"] || 0);
  }
  
  if (q.indexOf("source") !== -1 || q.indexOf("social") !== -1 || q.indexOf("call") !== -1) {
    var sm = ctx.leadsBySource["Social Media"] || 0;
    var wc = ctx.leadsBySource["Web/Call"] || 0;
    var totalS = sm + wc;
    return "**Lead Source Distribution**\n\n" +
      "• **Social Media:** " + sm + " leads (" + (totalS > 0 ? ((sm / totalS) * 100).toFixed(1) : 0) + "%)\n" +
      "• **Web/Direct Call:** " + wc + " leads (" + (totalS > 0 ? ((wc / totalS) * 100).toFixed(1) : 0) + "%)\n\n" +
      "**Total Leads:** " + totalS;
  }
  
  // Default summary overview
  return "**CRM Executive Snapshot**\n\n" +
    "• **Total Leads in System:** " + ctx.totalLeads + "\n" +
    "• **Valid Hot Leads:** " + (ctx.leadsByStatus["Valid Hot"] || 0) + "\n" +
    "• **Quotes Given:** " + (ctx.leadsByStatus["Quote Given"] || 0) + "\n" +
    "• **Won Conversions:** " + (ctx.leadsByStatus["Won"] || 0) + "\n" +
    "• **RNR > 48h Overdue:** " + ctx.rnrOver48HoursCount + " leads\n" +
    "• **Estimated Pipeline Value:** ₹" + Number(ctx.totalPipelineValueINR).toLocaleString('en-IN') + "\n\n" +
    "*(Tip: Configure your `OPENAI_API_KEY` in Google Apps Script Script Properties to enable unrestricted natural language AI conversations).*";
}
