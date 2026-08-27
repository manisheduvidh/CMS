/**
 * Real-Time Multi-Device CRM Lead Management
 * KpiCards.tsx - Metric Cards for Dashboard and Analytics
 */

import React from 'react';
import { AnalyticsData } from '../../types/crm';
import { formatCurrencyINR } from '../../utils/dateUtils';
import {
  Users,
  Flame,
  Clock,
  Ruler,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Wallet,
  Calendar,
} from 'lucide-react';

interface KpiCardsProps {
  analytics: AnalyticsData | null;
  onFilterRnr48?: () => void;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ analytics, onFilterRnr48 }) => {
  if (!analytics) return null;
  const { kpis } = analytics;

  return (
    <div className="space-y-4">
      {/* Top Main Financial & High-Priority Alerts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Pipeline Value */}
        <div className="bg-gradient-to-br from-brand-900 to-brand-700 text-white p-4 sm:p-5 rounded-2xl shadow-md space-y-2">
          <div className="flex items-center justify-between opacity-80">
            <span className="text-xs font-bold uppercase tracking-wider">Estimated Pipeline</span>
            <Wallet className="w-5 h-5" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight">
            {formatCurrencyINR(kpis.totalPipelineValue, true)}
          </div>
          <p className="text-xs text-brand-100">Across {kpis.totalLeads} active leads</p>
        </div>

        {/* Total Booking Value (Won Revenue) */}
        <div className="bg-gradient-to-br from-emerald-800 to-emerald-600 text-white p-4 sm:p-5 rounded-2xl shadow-md space-y-2">
          <div className="flex items-center justify-between opacity-80">
            <span className="text-xs font-bold uppercase tracking-wider">Closed Won Revenue</span>
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight">
            {formatCurrencyINR(kpis.totalBookingValue, true)}
          </div>
          <p className="text-xs text-emerald-100">{kpis.wonLeads} deals successfully closed</p>
        </div>

        {/* Valid Hot Leads */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
              Valid Hot Leads
            </span>
            <div className="p-2 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
            {kpis.hotLeads}
          </div>
          <p className="text-xs text-slate-500">Highest conversion priority</p>
        </div>

        {/* RNR > 48h Alert Card (Clickable to Filter) */}
        <div
          onClick={onFilterRnr48}
          className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer space-y-2 ${
            kpis.rnrOver48hCount > 0
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 shadow-sm hover:border-amber-500'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              RNR &gt; 48 Hours
            </span>
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 animate-pulse">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-900 dark:text-amber-300 font-mono">
            {kpis.rnrOver48hCount}
          </div>
          <p className="text-xs text-amber-700/80 dark:text-amber-400 flex items-center gap-1 font-medium">
            <span>Click to view overdue leads</span> &rarr;
          </p>
        </div>
      </div>

      {/* Stage Breakdown Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Leads */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl">
          <div className="text-slate-400 text-xs font-semibold uppercase">Total Leads</div>
          <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">{kpis.totalLeads}</div>
        </div>

        {/* Active Under Conversation */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl">
          <div className="text-blue-500 text-xs font-semibold uppercase">Active (UC)</div>
          <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">{kpis.activeLeads}</div>
        </div>

        {/* Initial Measurement */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl">
          <div className="text-amber-500 text-xs font-semibold uppercase">Measurement</div>
          <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">{kpis.measurementLeads}</div>
        </div>

        {/* Quotes Given */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl">
          <div className="text-purple-500 text-xs font-semibold uppercase">Quotes Given</div>
          <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">{kpis.quoteLeads}</div>
        </div>

        {/* Won */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl">
          <div className="text-emerald-500 text-xs font-semibold uppercase">Won Deals</div>
          <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{kpis.wonLeads}</div>
        </div>

        {/* Lost */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl">
          <div className="text-slate-400 text-xs font-semibold uppercase">Lost Leads</div>
          <div className="text-xl font-bold text-slate-600 dark:text-slate-400 mt-1">{kpis.lostLeads}</div>
        </div>
      </div>
    </div>
  );
};
