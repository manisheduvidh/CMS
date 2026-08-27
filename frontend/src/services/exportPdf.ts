/**
 * Real-Time Multi-Device CRM Lead Management
 * exportPdf.ts - Professional PDF Export with KPI Summary & AutoTable
 */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Lead } from '../types/crm';
import { formatDate, formatCurrencyINR } from '../utils/dateUtils';

export function exportLeadsToPdf(leads: Lead[], filterLabel = 'All Leads'): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const todayStr = new Date().toISOString().split('T')[0];
  const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  // 1. Header & Branding
  doc.setFillColor(2, 111, 193); // Brand Primary Color (#026fc1)
  doc.rect(0, 0, 297, 24, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('WINDOORSTECH — CRM EXECUTIVE REPORT', 14, 15);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${todayStr} at ${nowTime}`, 230, 15);

  // 2. Summary KPI Box
  const total = leads.length;
  const hot = leads.filter((l) => l.status === 'Valid Hot').length;
  const quotes = leads.filter((l) => l.status === 'Quote Given').length;
  const won = leads.filter((l) => l.status === 'Won').length;
  const lost = leads.filter((l) => l.status === 'Lost').length;
  const pipeline = leads.reduce((a, b) => a + (b.estimatedValue || 0), 0);
  const booking = leads.reduce((a, b) => a + (b.bookingValue || 0), 0);
  const convRate = total > 0 ? ((won / total) * 100).toFixed(1) + '%' : '0%';

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`Active Filter: ${filterLabel}`, 14, 33);

  // AutoTable KPI Summary Grid
  autoTable(doc, {
    startY: 37,
    head: [['Total Leads', 'Valid Hot', 'Quotes Given', 'Won Deals', 'Lost Deals', 'Conversion Rate', 'Pipeline Value', 'Booking Value']],
    body: [[
      String(total),
      String(hot),
      String(quotes),
      String(won),
      String(lost),
      convRate,
      formatCurrencyINR(pipeline, true),
      formatCurrencyINR(booking, true),
    ]],
    theme: 'grid',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [51, 65, 85],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 10,
      fontStyle: 'bold',
      textColor: [2, 111, 193],
      halign: 'center',
    },
    margin: { left: 14, right: 14 },
  });

  // 3. Leads Table
  const tableData = leads.map((l) => [
    l.leadId,
    l.source,
    l.clientName,
    l.contactNumber,
    l.location,
    l.assignedEmployee,
    l.status,
    l.nextFollowup ? formatDate(l.nextFollowup) : '-',
    formatCurrencyINR(l.estimatedValue || 0, true),
    formatCurrencyINR(l.bookingValue || 0, true),
  ]);

  const lastY = (doc as any).lastAutoTable?.finalY || 55;

  autoTable(doc, {
    startY: lastY + 6,
    head: [['ID', 'Source', 'Client Name', 'Phone', 'Location', 'Employee', 'Status', 'Follow-up', 'Est. Value', 'Booking']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 41, 59],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 20 }, // ID
      1: { cellWidth: 24 }, // Source
      2: { cellWidth: 38 }, // Client
      3: { cellWidth: 30 }, // Phone
      4: { cellWidth: 34 }, // Location
      5: { cellWidth: 24 }, // Employee
      6: { cellWidth: 26 }, // Status
      7: { cellWidth: 24 }, // Followup
      8: { cellWidth: 24, halign: 'right' }, // Est. Value
      9: { cellWidth: 24, halign: 'right' }, // Booking
    },
    margin: { left: 14, right: 14 },
  });

  doc.save(`CRM_Report_${todayStr}.pdf`);
}
