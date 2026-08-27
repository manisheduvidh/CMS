/**
 * Real-Time Multi-Device CRM Lead Management
 * LeadTable.tsx - Excel / Google Sheets High-Density Desktop Spreadsheet Table
 */

import React, { useState } from 'react';
import { Lead, LeadStatus } from '../../types/crm';
import { StatusBadge } from '../common/StatusBadge';
import { SourceBadge } from '../common/SourceBadge';
import { formatDate, formatCurrencyINR } from '../../utils/dateUtils';
import { getTelUrl, getWhatsAppUrl, formatDisplayPhone } from '../../utils/phoneUtils';
import {
  Phone,
  MessageSquare,
  Edit2,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Check,
  X,
  ExternalLink,
  MapPin,
  Calendar,
} from 'lucide-react';

interface LeadTableProps {
  leads: Lead[];
  onEditLead: (lead: Lead) => void;
  onDeleteLead: (leadId: string) => void;
  onUpdateStatus: (leadId: string, status: LeadStatus) => void;
  onUpdateRemarks: (leadId: string, remarks: string) => void;
  isAdmin: boolean;
  currentUsername: string;
}

type SortField = 'leadId' | 'clientName' | 'createdAt' | 'status' | 'estimatedValue';
type SortOrder = 'asc' | 'desc';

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

export const LeadTable: React.FC<LeadTableProps> = ({
  leads,
  onEditLead,
  onDeleteLead,
  onUpdateStatus,
  onUpdateRemarks,
  isAdmin,
  currentUsername,
}) => {
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [editingRemarksId, setEditingRemarksId] = useState<string | null>(null);
  const [tempRemarks, setTempRemarks] = useState<string>('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 20;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Sort logic
  const sortedLeads = [...leads].sort((a, b) => {
    let aVal: any = a[sortField];
    let bVal: any = b[sortField];

    if (sortField === 'createdAt') {
      aVal = new Date(a.createdAt).getTime();
      bVal = new Date(b.createdAt).getTime();
    } else if (sortField === 'estimatedValue') {
      aVal = a.estimatedValue || 0;
      bVal = b.estimatedValue || 0;
    }

    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedLeads.length / pageSize) || 1;
  const paginatedLeads = sortedLeads.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const startEditRemarks = (lead: Lead) => {
    setEditingRemarksId(lead.leadId);
    setTempRemarks(lead.remarks || '');
  };

  const saveRemarks = (leadId: string) => {
    onUpdateRemarks(leadId, tempRemarks);
    setEditingRemarksId(null);
  };

  const cancelEditRemarks = () => {
    setEditingRemarksId(null);
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="w-3 h-3 text-slate-300 dark:text-slate-600" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-brand-600 dark:text-brand-400" />
    ) : (
      <ArrowDown className="w-3 h-3 text-brand-600 dark:text-brand-400" />
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden flex flex-col">
      {/* High-density Tabular Data Container */}
      <div className="overflow-x-auto max-h-[calc(100vh-280px)]">
        <table className="w-full text-left border-collapse text-xs crm-table">
          {/* Sticky Excel-style Header */}
          <thead className="sticky top-0 z-20 bg-slate-100/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            <tr>
              <th
                onClick={() => handleSort('leadId')}
                className="py-3 px-3.5 cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors shrink-0"
              >
                <div className="flex items-center gap-1.5">
                  <span>Lead ID</span>
                  {getSortIcon('leadId')}
                </div>
              </th>

              <th className="py-3 px-3">Source</th>

              <th
                onClick={() => handleSort('clientName')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  <span>Client & Contact</span>
                  {getSortIcon('clientName')}
                </div>
              </th>

              <th className="py-3 px-3 min-w-[160px]">Client Details</th>
              <th className="py-3 px-3 min-w-[130px]">Location</th>
              <th className="py-3 px-3">Employee</th>

              <th
                onClick={() => handleSort('status')}
                className="py-3 px-3 cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors min-w-[160px]"
              >
                <div className="flex items-center gap-1.5">
                  <span>Status</span>
                  {getSortIcon('status')}
                </div>
              </th>

              <th className="py-3 px-3 min-w-[200px]">Remarks</th>

              <th className="py-3 px-3 min-w-[100px]">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  <span>Follow-up</span>
                </div>
              </th>

              <th
                onClick={() => handleSort('estimatedValue')}
                className="py-3 px-3 text-right cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Pipeline</span>
                  {getSortIcon('estimatedValue')}
                </div>
              </th>

              <th className="py-3 px-3 text-right">Booking</th>
              <th className="py-3 px-3 text-center w-28">Quick Actions</th>
            </tr>
          </thead>

          {/* Table Body Rows */}
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-normal text-slate-700 dark:text-slate-200">
            {paginatedLeads.length === 0 ? (
              <tr>
                <td colSpan={12} className="py-12 text-center text-slate-400">
                  <p className="text-sm font-medium">No CRM leads found matching current criteria.</p>
                </td>
              </tr>
            ) : (
              paginatedLeads.map((lead) => {
                const telUrl = getTelUrl(lead.contactNumber);
                const waUrl = getWhatsAppUrl(lead.contactNumber, lead.clientName, lead.assignedEmployee);
                const isRemarksEditing = editingRemarksId === lead.leadId;

                return (
                  <tr
                    key={lead.leadId}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50 group"
                  >
                    {/* Lead ID */}
                    <td className="py-2.5 px-3.5 font-mono font-bold text-brand-700 dark:text-brand-400 whitespace-nowrap">
                      {lead.leadId}
                    </td>

                    {/* Source */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <SourceBadge source={lead.source} />
                    </td>

                    {/* Client Name & Phone */}
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900 dark:text-slate-100 text-xs">
                        {lead.clientName}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono mt-0.5">
                        <span>{formatDisplayPhone(lead.contactNumber)}</span>
                        {/* Quick 1-tap mini actions right next to phone */}
                        <a
                          href={telUrl}
                          title="Call client"
                          className="p-1 text-slate-400 hover:text-emerald-600 rounded transition-colors"
                        >
                          <Phone className="w-3 h-3" />
                        </a>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="WhatsApp client"
                          className="p-1 text-slate-400 hover:text-emerald-600 rounded transition-colors"
                        >
                          <MessageSquare className="w-3 h-3" />
                        </a>
                      </div>
                    </td>

                    {/* Client Details */}
                    <td className="py-2.5 px-3 max-w-xs truncate text-[11px] text-slate-600 dark:text-slate-400" title={lead.clientDetails}>
                      {lead.clientDetails || '-'}
                    </td>

                    {/* Location */}
                    <td className="py-2.5 px-3 whitespace-nowrap text-[11px]">
                      <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400" title={lead.location}>
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[120px]">{lead.location || '-'}</span>
                      </span>
                    </td>

                    {/* Assigned Employee */}
                    <td className="py-2.5 px-3 whitespace-nowrap font-medium text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {lead.assignedEmployee}
                      </span>
                    </td>

                    {/* Status & Inline Status Editor */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={lead.status} rnrSince={lead.rnrSince} />

                        {/* Inline Status Changer Dropdown */}
                        <select
                          value={lead.status}
                          onChange={(e) => onUpdateStatus(lead.leadId, e.target.value as LeadStatus)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity bg-transparent border-0 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer p-0 text-xs w-4 focus:opacity-100"
                          title="Quick update status"
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    {/* Remarks with Inline Edit */}
                    <td className="py-2.5 px-3 text-[11px]">
                      {isRemarksEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={tempRemarks}
                            onChange={(e) => setTempRemarks(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveRemarks(lead.leadId);
                              if (e.key === 'Escape') cancelEditRemarks();
                            }}
                            autoFocus
                            className="w-full text-xs px-2 py-1 bg-white dark:bg-slate-800 border border-brand-500 rounded focus:outline-none"
                          />
                          <button
                            onClick={() => saveRemarks(lead.leadId)}
                            className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={cancelEditRemarks}
                            className="p-1 text-red-500 hover:bg-red-50 rounded"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={() => startEditRemarks(lead)}
                          className="flex items-center justify-between group/rem cursor-pointer p-1 -m-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
                          title="Click to inline edit remarks"
                        >
                          <span className="truncate max-w-[180px] text-slate-600 dark:text-slate-300">
                            {lead.remarks || <span className="text-slate-400 italic">No remarks</span>}
                          </span>
                          <Edit2 className="w-3 h-3 text-slate-400 opacity-0 group-hover/rem:opacity-100 shrink-0 ml-1" />
                        </div>
                      )}
                    </td>

                    {/* Next Follow-up */}
                    <td className="py-2.5 px-3 whitespace-nowrap text-[11px] font-mono">
                      {lead.nextFollowup ? (
                        <span className="text-slate-700 dark:text-slate-300">{formatDate(lead.nextFollowup)}</span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    {/* Estimated Value */}
                    <td className="py-2.5 px-3 text-right whitespace-nowrap font-mono font-medium text-slate-700 dark:text-slate-300 text-[11px]">
                      {lead.estimatedValue > 0 ? formatCurrencyINR(lead.estimatedValue, true) : '-'}
                    </td>

                    {/* Booking Value */}
                    <td className="py-2.5 px-3 text-right whitespace-nowrap font-mono font-bold text-emerald-600 dark:text-emerald-400 text-[11px]">
                      {lead.bookingValue > 0 ? formatCurrencyINR(lead.bookingValue, true) : '-'}
                    </td>

                    {/* Action Buttons */}
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        {/* Call */}
                        <a
                          href={telUrl}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
                          title="Call Lead"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>

                        {/* WhatsApp */}
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
                          title="WhatsApp Follow-up"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </a>

                        {/* Edit Modal */}
                        <button
                          onClick={() => onEditLead(lead)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/50 transition-colors cursor-pointer"
                          title="Edit Lead Details"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete (Admin Only) */}
                        {isAdmin && (
                          <button
                            onClick={() => onDeleteLead(lead.leadId)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                            title="Delete Lead (Admin Only)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Excel-style Pagination Footer */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50/80 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
        <div>
          Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{paginatedLeads.length}</span> of{' '}
          <span className="font-semibold text-slate-700 dark:text-slate-200">{sortedLeads.length}</span> records
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Previous
          </button>
          <span className="font-medium">
            Page {currentPage} of {totalPages}
          </span>
          <button
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
