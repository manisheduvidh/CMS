/**
 * Real-Time Multi-Device CRM Lead Management
 * exportExcel.ts - Export CRM Leads to Excel (.xlsx) using SheetJS
 */

import * as XLSX from 'xlsx';
import { Lead } from '../types/crm';
import { formatDate } from '../utils/dateUtils';

export function exportLeadsToExcel(leads: Lead[], filterSummaryText?: string): void {
  const rows = leads.map((l) => ({
    'Lead ID': l.leadId,
    'Source': l.source,
    'Client Name': l.clientName,
    'Phone': l.contactNumber,
    'Client Details': l.clientDetails,
    'Location': l.location,
    'Employee': l.assignedEmployee,
    'Status': l.status,
    'RNR Since': l.rnrSince ? formatDate(l.rnrSince) : '',
    'Remarks': l.remarks,
    'Next Follow-up': l.nextFollowup ? formatDate(l.nextFollowup) : '',
    'Created At': formatDate(l.createdAt),
    'Updated At': formatDate(l.updatedAt),
    'Estimated Value (INR)': l.estimatedValue || 0,
    'Booking Value (INR)': l.bookingValue || 0,
    'Lost Reason': l.lostReason || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Set column widths
  worksheet['!cols'] = [
    { wch: 10 }, // Lead ID
    { wch: 14 }, // Source
    { wch: 20 }, // Client Name
    { wch: 16 }, // Phone
    { wch: 32 }, // Details
    { wch: 22 }, // Location
    { wch: 14 }, // Employee
    { wch: 18 }, // Status
    { wch: 14 }, // RNR Since
    { wch: 30 }, // Remarks
    { wch: 14 }, // Next Follow-up
    { wch: 14 }, // Created At
    { wch: 14 }, // Updated At
    { wch: 18 }, // Estimated Value
    { wch: 18 }, // Booking Value
    { wch: 20 }, // Lost Reason
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'CRM_Leads');

  const todayStr = new Date().toISOString().split('T')[0];
  const filename = `CRM_Leads_${todayStr}.xlsx`;
  XLSX.writeFile(workbook, filename);
}
