/**
 * Real-Time Multi-Device CRM Lead Management
 * ConversionFunnel.tsx - Multi-Stage Sales Funnel Visualization
 */

import React from 'react';
import { AnalyticsData } from '../../types/crm';
import { Layers, ArrowRight, CheckCircle2 } from 'lucide-react';

interface ConversionFunnelProps {
  funnel: AnalyticsData['funnel'];
}

export const ConversionFunnel: React.FC<ConversionFunnelProps> = ({ funnel }) => {
  if (!funnel) return null;

  const stages = [
    {
      name: 'Total Leads Ingested',
      count: funnel.totalLeads,
      percentage: '100%',
      color: 'bg-brand-600',
    },
    {
      name: 'Site Measurement Stage',
      count: funnel.measurement,
      percentage: funnel.leadToMeasurementRate,
      color: 'bg-amber-500',
    },
    {
      name: 'Quotation Delivered',
      count: funnel.quotes,
      percentage: funnel.measurementToQuoteRate,
      color: 'bg-purple-600',
    },
    {
      name: 'Closed Won Deal',
      count: funnel.won,
      percentage: funnel.quoteToWonRate,
      color: 'bg-emerald-600',
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Layers className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span>Conversion Pipeline Funnel</span>
          </h3>
          <p className="text-xs text-slate-400">Step-by-step conversion drop-off & velocity</p>
        </div>

        <div className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold">
          Overall Win Rate: {funnel.overallConversionRate}
        </div>
      </div>

      {/* Funnel Visual Bars */}
      <div className="space-y-3 pt-2">
        {stages.map((stage, idx) => {
          const widthPercent = funnel.totalLeads > 0 ? Math.max(12, (stage.count / funnel.totalLeads) * 100) : 12;

          return (
            <div key={stage.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>{stage.name}</span>
                <span className="font-mono">
                  {stage.count} leads ({stage.percentage})
                </span>
              </div>

              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${stage.color}`}
                  style={{ width: `${widthPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
