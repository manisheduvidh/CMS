/**
 * Real-Time Multi-Device CRM Lead Management
 * dateUtils.ts - RNR Calculations, Timestamps & Relative Formatting
 */

/**
 * Calculate duration in hours since RNR started
 */
export function calculateRnrHours(rnrSince?: string): number {
  if (!rnrSince) return 0;
  const rnrDate = new Date(rnrSince);
  if (isNaN(rnrDate.getTime())) return 0;
  const now = new Date();
  const diffMs = now.getTime() - rnrDate.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));
}

/**
 * Check if lead has been in RNR for 48 hours or more
 */
export function isRnrOver48(rnrSince?: string): boolean {
  if (!rnrSince) return false;
  return calculateRnrHours(rnrSince) >= 48;
}

/**
 * Format RNR badge text e.g. "RNR — 52h"
 */
export function formatRnrBadgeText(rnrSince?: string): string {
  const hours = calculateRnrHours(rnrSince);
  return `RNR — ${hours}h`;
}

/**
 * Format ISO string to readable Date: "27 Aug 2026"
 */
export function formatDate(isoStr?: string): string {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return isoStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Format ISO string to readable Date & Time: "27 Aug 2026, 11:30 AM"
 */
export function formatDateTime(isoStr?: string): string {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return isoStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Format current timestamp for live sync display: "10:32:14 AM"
 */
export function formatSyncTime(date: Date = new Date()): string {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

/**
 * Check if a date string is today
 */
export function isToday(dateStr?: string): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return false;
  const now = new Date();
  return d.getFullYear() === now.getFullYear() &&
         d.getMonth() === now.getMonth() &&
         d.getDate() === now.getDate();
}

/**
 * Check if date is strictly before today (overdue)
 */
export function isOverdue(dateStr?: string): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const checkDate = new Date(d);
  checkDate.setHours(0, 0, 0, 0);
  return checkDate.getTime() < today.getTime();
}

/**
 * Format currency in Indian format: ₹12,50,000 or ₹12.5L
 */
export function formatCurrencyINR(amount?: number, compact = false): string {
  const val = amount || 0;
  if (compact) {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)}Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
  }
  return `₹${Number(val).toLocaleString('en-IN')}`;
}
