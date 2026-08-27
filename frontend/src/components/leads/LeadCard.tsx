/**
 * Real-Time Multi-Device CRM Lead Management
 * LeadCard.tsx - Touch-Friendly Mobile Card Layout for Field Sales Executives
 */

import React from 'react';
import { Lead, LeadStatus } from '../../types/crm';
import { StatusBadge } from '../common/StatusBadge';
import { SourceBadge } from '../common/SourceBadge';
import { formatDate, formatCurrencyINR } from '../../utils/dateUtils';
import { getTelUrl, getWhatsAppUrl, formatDisplayPhone } from '../../utils/phoneUtils';
import {
  Phone,
  MessageSquare,
  Edit2,
  MapPin,
  Calendar,
  IndianRupee,
  User,
  Trash2,
} from 'lucide-react';

interface LeadCardProps {
  lead: Lead;
  onEditLead: (lead: Lead) => void;
  onDeleteLead: (leadId: string) => void;
  onUpdateStatus: (leadId: string, status: LeadStatus) => void;
  isAdmin: boolean;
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

export const LeadCard: React.FC<LeadCardProps> = ({
  lead,
  onEditLead,
  onDeleteLead,
  onUpdateStatus,
  isAdmin,
}) => {
  const telUrl = getTelUrl(lead.contactNumber);
  const waUrl = getWhatsAppUrl(lead.contactNumber, lead.clientName, lead.assignedEmployee);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3 transition-all">
      {/* Header Row: ID, Source & Status */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-sm text-brand-600 dark:text-brand-400">
              {lead.leadId}
            </span>
            <SourceBadge source={lead.source} />
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">
            {lead.clientName}
          </h4>
        </div>

        <div className="shrink-0 flex flex-col items-end gap-1">
          <StatusBadge status={lead.status} rnrSince={lead.rnrSince} />
        </div>
      </div>

      {/* Details snippet */}
      {lead.clientDetails && (
        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
          "{lead.clientDetails}"
        </p>
      )}

      {/* Info Pills */}
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-1.5 truncate">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{lead.location || 'Location N/A'}</span>
        </div>

        <div className="flex items-center gap-1.5 truncate">
          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate font-medium text-slate-700 dark:text-slate-300">{lead.assignedEmployee}</span>
        </div>

        {lead.nextFollowup && (
          <div className="flex items-center gap-1.5 truncate col-span-2 text-brand-600 dark:text-brand-400 font-medium">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>Follow-up: {formatDate(lead.nextFollowup)}</span>
          </div>
        )}

        {lead.estimatedValue > 0 && (
          <div className="flex items-center gap-1 font-mono text-slate-700 dark:text-slate-300">
            <span>Est: {formatCurrencyINR(lead.estimatedValue, true)}</span>
          </div>
        )}

        {lead.bookingValue > 0 && (
          <div className="flex items-center gap-1 font-mono font-bold text-emerald-600 dark:text-emerald-400">
            <span>Won: {formatCurrencyINR(lead.bookingValue, true)}</span>
          </div>
        )}
      </div>

      {/* Quick Actions Row */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        {/* Call 1-Tap Action */}
        <a
          href={telUrl}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-xs active:scale-95 transition-transform"
        >
          <Phone className="w-4 h-4" />
          <span>Call</span>
        </a>

        {/* WhatsApp 1-Tap Action */}
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-500 text-white text-xs font-bold shadow-xs active:scale-95 transition-transform"
        >
          <MessageSquare className="w-4 h-4" />
          <span>WhatsApp</span>
        </a>

        {/* Edit Modal Action */}
        <button
          onClick={() => onEditLead(lead)}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <Edit2 className="w-4 h-4 text-slate-500" />
          <span>Edit</span>
        </button>
      </div>

      {/* Status Inline Changer Dropdown for Mobile */}
      <div className="flex items-center justify-between pt-1 text-xs">
        <span className="text-[11px] font-medium text-slate-400">Quick Status:</span>
        <select
          value={lead.status}
          onChange={(e) => onUpdateStatus(lead.leadId, e.target.value as LeadStatus)}
          className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-700 dark:text-slate-300 focus:outline-none"
        >
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
