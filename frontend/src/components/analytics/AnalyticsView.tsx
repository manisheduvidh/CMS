/**
 * Real-Time Multi-Device CRM Lead Management
 * AnalyticsView.tsx - Master CRM Analytics & Business Intelligence Dashboard
 */

import React from 'react';
import { useCrmData } from '../../contexts/CrmDataContext';
import { KpiCards } from './KpiCards';
import { ConversionFunnel } from './ConversionFunnel';
import { EmployeeLeaderboard } from './EmployeeLeaderboard';
import { BarChart3, PieChart, MapPin, Share2, PhoneCall } from 'lucide-react';

interface AnalyticsViewProps {
  onFilterRnr48?: () => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ onFilterRnr48 }) => {
  const { analytics, isLoading } = useCrmData();

  if (isLoading || !analytics) {
    return (
      <div className="flex items-center justify-center p-16 text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium">Calculating CRM analytics from Google Sheets...</p>
        </div>
      </div>
    );
  }

  const { bySource, byStatus, byLocation } = analytics;
  const totalBySource = (bySource['Social Media'] || 0) + (bySource['Web/Call'] || 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-brand-600 dark:text-brand-400" />
          <span>Executive CRM Analytics</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Real-time insights on lead velocity, conversion funnels, and revenue metrics
        </p>
      </div>

      {/* Top Main KPIs */}
      <KpiCards analytics={analytics} onFilterRnr48={onFilterRnr48} />

      {/* Funnel & Source Distribution Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Conversion Funnel */}
        <ConversionFunnel funnel={analytics.funnel} />

        {/* Lead Source Breakdown */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span>Lead Source Distribution</span>
            </h3>
            <p className="text-xs text-slate-400">Social Media Ads vs Web & Direct Calls</p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            {/* Social Media */}
            <div className="p-4 rounded-xl bg-pink-50 dark:bg-pink-950/30 border border-pink-200 dark:border-pink-800/60 space-y-2">
              <div className="flex items-center justify-between text-pink-700 dark:text-pink-300">
                <span className="text-xs font-bold uppercase">Social Media</span>
                <Share2 className="w-4 h-4" />
              </div>
              <div className="text-2xl font-extrabold text-pink-900 dark:text-pink-100 font-mono">
                {bySource['Social Media'] || 0}
              </div>
              <p className="text-[11px] text-pink-600 dark:text-pink-400">
                {totalBySource > 0 ? (((bySource['Social Media'] || 0) / totalBySource) * 100).toFixed(1) : 0}% of all
                leads
              </p>
            </div>

            {/* Web / Direct Call */}
            <div className="p-4 rounded-xl bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-800/60 space-y-2">
              <div className="flex items-center justify-between text-cyan-700 dark:text-cyan-300">
                <span className="text-xs font-bold uppercase">Web / Call</span>
                <PhoneCall className="w-4 h-4" />
              </div>
              <div className="text-2xl font-extrabold text-cyan-900 dark:text-cyan-100 font-mono">
                {bySource['Web/Call'] || 0}
              </div>
              <p className="text-[11px] text-cyan-600 dark:text-cyan-400">
                {totalBySource > 0 ? (((bySource['Web/Call'] || 0) / totalBySource) * 100).toFixed(1) : 0}% of all
                leads
              </p>
            </div>
          </div>

          {/* Top Locations List */}
          <div className="pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>Top Lead Locations</span>
            </h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(byLocation).map(([loc, count]) => (
                <span
                  key={loc}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium border border-slate-200 dark:border-slate-700"
                >
                  {loc}: <span className="font-bold font-mono text-brand-600 dark:text-brand-400">{count}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Employee Leaderboard Matrix */}
      <EmployeeLeaderboard employees={analytics.byEmployee} />
    </div>
  );
};
