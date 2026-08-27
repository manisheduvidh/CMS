/**
 * Real-Time Multi-Device CRM Lead Management
 * EmployeeLeaderboard.tsx - Executive Conversion Performance Matrix
 */

import React from 'react';
import { EmployeeKpi } from '../../types/crm';
import { formatCurrencyINR } from '../../utils/dateUtils';
import { Trophy, Award, TrendingUp, Flame } from 'lucide-react';

interface EmployeeLeaderboardProps {
  employees: EmployeeKpi[];
}

export const EmployeeLeaderboard: React.FC<EmployeeLeaderboardProps> = ({ employees }) => {
  if (!employees || employees.length === 0) return null;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>Sales Executive Performance Matrix</span>
          </h3>
          <p className="text-xs text-slate-400">Leads assigned, deals closed & revenue generated</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <th className="py-2.5 px-3">Rank & Executive</th>
              <th className="py-2.5 px-3 text-center">Total Leads</th>
              <th className="py-2.5 px-3 text-center">Hot</th>
              <th className="py-2.5 px-3 text-center">Quotes</th>
              <th className="py-2.5 px-3 text-center">Won</th>
              <th className="py-2.5 px-3 text-center">Win Rate</th>
              <th className="py-2.5 px-3 text-right">Pipeline</th>
              <th className="py-2.5 px-3 text-right">Booking Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
            {employees.map((emp, idx) => (
              <tr key={emp.employee} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="py-3 px-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${
                        idx === 0
                          ? 'bg-amber-400 text-slate-950 shadow-xs'
                          : idx === 1
                          ? 'bg-slate-300 text-slate-900'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{emp.employee}</span>
                  </div>
                </td>

                <td className="py-3 px-3 text-center font-mono">{emp.totalLeads}</td>

                <td className="py-3 px-3 text-center font-mono">
                  {emp.hotLeads > 0 ? (
                    <span className="inline-flex items-center gap-0.5 text-red-600 font-bold">
                      <Flame className="w-3 h-3" />
                      {emp.hotLeads}
                    </span>
                  ) : (
                    '-'
                  )}
                </td>

                <td className="py-3 px-3 text-center font-mono text-purple-600">{emp.quoteLeads}</td>

                <td className="py-3 px-3 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {emp.wonLeads}
                </td>

                <td className="py-3 px-3 text-center font-mono font-semibold text-brand-600 dark:text-brand-400">
                  {emp.conversionRate}
                </td>

                <td className="py-3 px-3 text-right font-mono text-slate-600 dark:text-slate-400">
                  {formatCurrencyINR(emp.estimatedValue, true)}
                </td>

                <td className="py-3 px-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {formatCurrencyINR(emp.bookingValue, true)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
