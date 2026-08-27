/**
 * Real-Time Multi-Device CRM Lead Management
 * Analytics.gs - Aggregated Metrics, Conversion Funnels, and Performance Reports
 */

/**
 * Handle Get Analytics (Admin gets company-wide analytics; Sales Executive gets own statistics)
 */
function handleGetAnalytics(session) {
  if (!session) {
    return errorResponse("Authentication required", "Unauthorized", 401);
  }
  
  var leadsSheet = getOrCreateSheet("CRM_Leads");
  var leads = sheetToObjects(leadsSheet);
  var isExecutive = (session.r === "Sales Executive");
  var currentUser = (session.u || "").toLowerCase();
  
  var now = new Date();
  var todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  
  var totalLeads = 0;
  var todayLeads = 0;
  var hotLeads = 0;
  var activeLeads = 0;
  var measurementLeads = 0;
  var quoteLeads = 0;
  var wonLeads = 0;
  var lostLeads = 0;
  var rnrCount = 0;
  var rnrOver48hCount = 0;
  
  var totalPipelineValue = 0;
  var totalBookingValue = 0;
  
  var sourceMap = {};
  var statusMap = {};
  var employeeMap = {};
  var locationMap = {};
  var monthlyMap = {};
  
  for (var i = 0; i < leads.length; i++) {
    var lead = leads[i];
    var assigned = (lead["Assigned Employee"] || "Unassigned").trim();
    var assignedLower = assigned.toLowerCase();
    
    // RBAC: If sales executive, restrict to assigned leads
    if (isExecutive && assignedLower !== currentUser) {
      continue;
    }
    
    totalLeads++;
    var status = (lead["Status"] || "Valid UC").trim();
    var source = (lead["Source"] || "Social Media").trim();
    var location = (lead["Location"] || "Unknown").trim();
    var estVal = parseFloat(lead["Estimated Value"] || 0);
    var bookVal = parseFloat(lead["Booking Value"] || 0);
    
    totalPipelineValue += estVal;
    totalBookingValue += bookVal;
    
    // Count today's leads
    var createdAtStr = lead["Created At"];
    if (createdAtStr) {
      var createTime = new Date(createdAtStr).getTime();
      if (!isNaN(createTime) && createTime >= todayStart) {
        todayLeads++;
      }
      
      // Monthly trend key YYYY-MM
      var d = new Date(createdAtStr);
      if (!isNaN(d.getTime())) {
        var monthKey = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2);
        if (!monthlyMap[monthKey]) {
          monthlyMap[monthKey] = { month: monthKey, total: 0, won: 0, bookingValue: 0 };
        }
        monthlyMap[monthKey].total++;
        if (status === "Won") {
          monthlyMap[monthKey].won++;
          monthlyMap[monthKey].bookingValue += bookVal;
        }
      }
    }
    
    // Status metrics
    statusMap[status] = (statusMap[status] || 0) + 1;
    sourceMap[source] = (sourceMap[source] || 0) + 1;
    if (location) {
      locationMap[location] = (locationMap[location] || 0) + 1;
    }
    
    if (status === "Valid Hot") {
      hotLeads++;
    } else if (status === "Valid UC" || status === "UC 1" || status === "UC2") {
      activeLeads++;
    } else if (status === "Initial Measurement") {
      measurementLeads++;
    } else if (status === "Quote Given") {
      quoteLeads++;
    } else if (status === "Won") {
      wonLeads++;
    } else if (status === "Lost") {
      lostLeads++;
    } else if (status === "RNR") {
      rnrCount++;
      var rnrSinceStr = lead["RNR Since"];
      if (rnrSinceStr) {
        var rnrTime = new Date(rnrSinceStr).getTime();
        var diffHours = (now.getTime() - rnrTime) / (1000 * 60 * 60);
        if (diffHours >= 48) {
          rnrOver48hCount++;
        }
      }
    }
    
    // Employee breakdown
    if (!employeeMap[assigned]) {
      employeeMap[assigned] = {
        employee: assigned,
        totalLeads: 0,
        hotLeads: 0,
        measurementLeads: 0,
        quoteLeads: 0,
        wonLeads: 0,
        lostLeads: 0,
        rnrLeads: 0,
        estimatedValue: 0,
        bookingValue: 0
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
  
  // Calculate Funnel & Conversion Rates
  var funnel = {
    totalLeads: totalLeads,
    measurement: measurementLeads + quoteLeads + wonLeads, // leads that reached at least measurement
    quotes: quoteLeads + wonLeads, // leads that reached quotes
    won: wonLeads,
    leadToMeasurementRate: totalLeads > 0 ? (((measurementLeads + quoteLeads + wonLeads) / totalLeads) * 100).toFixed(1) + "%" : "0%",
    measurementToQuoteRate: (measurementLeads + quoteLeads + wonLeads) > 0 ? (((quoteLeads + wonLeads) / (measurementLeads + quoteLeads + wonLeads)) * 100).toFixed(1) + "%" : "0%",
    quoteToWonRate: (quoteLeads + wonLeads) > 0 ? ((wonLeads / (quoteLeads + wonLeads)) * 100).toFixed(1) + "%" : "0%",
    overallConversionRate: totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) + "%" : "0%"
  };
  
  // Format Employee list
  var employeeStats = [];
  for (var empName in employeeMap) {
    var e = employeeMap[empName];
    e.conversionRate = e.totalLeads > 0 ? ((e.wonLeads / e.totalLeads) * 100).toFixed(1) + "%" : "0%";
    employeeStats.push(e);
  }
  employeeStats.sort(function(a, b) { return b.wonLeads - a.wonLeads; });
  
  // Format monthly stats
  var monthlyStats = [];
  for (var mKey in monthlyMap) {
    monthlyStats.push(monthlyMap[mKey]);
  }
  monthlyStats.sort(function(a, b) { return a.month.localeCompare(b.month); });
  
  return successResponse({
    kpis: {
      totalLeads: totalLeads,
      todayLeads: todayLeads,
      hotLeads: hotLeads,
      activeLeads: activeLeads,
      measurementLeads: measurementLeads,
      quoteLeads: quoteLeads,
      wonLeads: wonLeads,
      lostLeads: lostLeads,
      rnrCount: rnrCount,
      rnrOver48hCount: rnrOver48hCount,
      totalPipelineValue: totalPipelineValue,
      totalBookingValue: totalBookingValue
    },
    funnel: funnel,
    bySource: sourceMap,
    byStatus: statusMap,
    byEmployee: employeeStats,
    byLocation: locationMap,
    monthlyTrends: monthlyStats
  });
}
