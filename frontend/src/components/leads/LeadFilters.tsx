/**
 * Real-Time Multi-Device CRM Lead Management
 * LeadFilters.tsx - High-Density Search & Multi-Criteria Filtering Bar
 */

import React from 'react';
import { LeadFilterState, LeadStatus, LeadSource, User } from '../../types/crm';
import { Button } from '../common/Button';
import {
  Search,
  Filter,
  X,
  FileSpreadsheet,
  FileText,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

interface LeadFiltersProps {
  filters: LeadFilterState;
  onFilterChange: (filters: LeadFilterState) => void;
  onResetFilters: () => void;
  employees: User[];
  isAdmin: boolean;
  totalFound: number;
  rnrOver48Count: number;
  onExportExcel: () => void;
  onExportPdf: () => void;
}

const ALL_STATUSES: LeadStatus[] = [
  'Valid Hot',
  'Valid UC',
  'UC 1',
  'UC2',
  'Initial Measurement',
  'Quote Given',
  'Won',
  'Lost',
  'RNR',
];

const ALL_SOURCES: LeadSource[] = ['Social Media', 'Web/Call'];

export const LeadFilters: React.FC<LeadFiltersProps> = ({
  filters,
  onFilterChange,
  onResetFilters,
  employees,
  isAdmin,
  totalFound,
  rnrOver48Count,
  onExportExcel,
  onExportPdf,
}) => {
  const hasActiveFilters =
    filters.search !== '' ||
    filters.source !== '' ||
    filters.status !== '' ||
    filters.assignedEmployee !== '' ||
    filters.dateRange !== 'all' ||
    filters.rnrOver48Only;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3">
      {/* Top Row: Search input & Action buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by client, phone, location, lead ID, or remarks..."
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400"
          />
          {filters.search && (
            <button
              onClick={() => onFilterChange({ ...filters, search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-full"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onExportExcel}
            leftIcon={<FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
            title="Export filtered leads to Microsoft Excel (.xlsx)"
          >
            <span className="hidden md:inline">Export</span> Excel
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onExportPdf}
            leftIcon={<FileText className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />}
            title="Generate executive PDF report"
          >
            <span className="hidden md:inline">Export</span> PDF
          </Button>
        </div>
      </div>

      {/* Bottom Row: Multi-Dropdown Filters & Quick Pills */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {/* Source Dropdown */}
        <select
          value={filters.source}
          onChange={(e) => onFilterChange({ ...filters, source: e.target.value })}
          className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 focus:outline-none"
        >
          <option value="">All Sources</option>
          {ALL_SOURCES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {/* Status Dropdown */}
        <select
          value={filters.status}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
          className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        {/* Assigned Employee Dropdown (Admin only) */}
        {isAdmin && (
          <select
            value={filters.assignedEmployee}
            onChange={(e) => onFilterChange({ ...filters, assignedEmployee: e.target.value })}
            className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 focus:outline-none"
          >
            <option value="">All Employees</option>
            {employees.map((emp) => (
              <option key={emp.userId || emp.username} value={emp.name || emp.username}>
                {emp.name || emp.username}
              </option>
            ))}
          </select>
        )}

        {/* Date Range Dropdown */}
        <select
          value={filters.dateRange}
          onChange={(e) => onFilterChange({ ...filters, dateRange: e.target.value as any })}
          className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 focus:outline-none"
        >
          <option value="all">All Dates</option>
          <option value="today">Created Today</option>
          <option value="7days">Last 7 Days</option>
          <option value="30days">Last 30 Days</option>
        </select>

        {/* RNR > 48h Filter Toggle Button */}
        <button
          onClick={() => onFilterChange({ ...filters, rnrOver48Only: !filters.rnrOver48Only })}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all select-none cursor-pointer border ${
            filters.rnrOver48Only
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm animate-pulse'
              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
          }`}
        >
          <AlertTriangle className={`w-3.5 h-3.5 ${filters.rnrOver48Only ? 'text-slate-950' : 'text-amber-500'}`} />
          <span>RNR &gt; 48 Hours</span>
          {rnrOver48Count > 0 && (
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                filters.rnrOver48Only ? 'bg-slate-950 text-amber-400' : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
              }`}
            >
              {rnrOver48Count}
            </span>
          )}
        </button>

        {/* Reset Filters Pill */}
        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 dark:hover:text-red-400 px-2 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors ml-auto cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}

        {/* Total Result Count Pill */}
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-auto pl-2">
          <span className="text-brand-600 dark:text-brand-400 font-bold">{totalFound}</span> Leads Found
        </div>
      </div>
    </div>
  );
};
