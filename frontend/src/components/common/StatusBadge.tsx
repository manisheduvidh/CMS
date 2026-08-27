/**
 * Real-Time Multi-Device CRM Lead Management
 * StatusBadge.tsx - Visually Distinct Badges & RNR 48h Warning Display
 */

import React from 'react';
import { LeadStatus } from '../../types/crm';
import { calculateRnrHours, isRnrOver48, formatRnrBadgeText } from '../../utils/dateUtils';
import { Flame, Clock, CheckCircle2, XCircle, AlertTriangle, FileText, Ruler, RefreshCw } from 'lucide-react';

interface StatusBadgeProps {
  status: LeadStatus;
  rnrSince?: string;
  className?: string;
  showRnrTimer?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  rnrSince,
  className = '',
  showRnrTimer = true,
}) => {
  const isOverdueRnr = status === 'RNR' && isRnrOver48(rnrSince);

  let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  let icon = null;

  switch (status) {
    case 'Valid Hot':
      badgeStyle = 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800 font-bold';
      icon = <Flame className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0 fill-red-500/20" />;
      break;
    case 'Valid UC':
      badgeStyle = 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800';
      icon = <RefreshCw className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />;
      break;
    case 'UC 1':
      badgeStyle = 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800';
      icon = <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />;
      break;
    case 'UC2':
      badgeStyle = 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800';
      icon = <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />;
      break;
    case 'Initial Measurement':
      badgeStyle = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800';
      icon = <Ruler className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />;
      break;
    case 'Quote Given':
      badgeStyle = 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800';
      icon = <FileText className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />;
      break;
    case 'Won':
      badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800 font-bold';
      icon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />;
      break;
    case 'Lost':
      badgeStyle = 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800/80 dark:text-slate-400 dark:border-slate-700';
      icon = <XCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />;
      break;
    case 'RNR':
      if (isOverdueRnr) {
        badgeStyle = 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-sm animate-pulse';
        icon = <AlertTriangle className="w-3.5 h-3.5 text-slate-950 shrink-0" />;
      } else {
        badgeStyle = 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800';
        icon = <Clock className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0" />;
      }
      break;
  }

  return (
    <div className="inline-flex items-center gap-1.5 flex-wrap">
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeStyle} ${className}`}
      >
        {icon}
        <span>{status}</span>
      </span>

      {/* Prominent RNR Timer & Alert Badge */}
      {status === 'RNR' && rnrSince && showRnrTimer && (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-mono font-bold ${
            isOverdueRnr
              ? 'bg-amber-100 text-amber-900 border border-amber-400 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-700 shadow-sm'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
          }`}
          title={isOverdueRnr ? 'RNR Alert: Exceeded 48 hours without contact' : 'Time in RNR'}
        >
          {isOverdueRnr && <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400" />}
          {formatRnrBadgeText(rnrSince)}
        </span>
      )}
    </div>
  );
};
