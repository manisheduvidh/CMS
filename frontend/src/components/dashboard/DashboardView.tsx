/**
 * Real-Time Multi-Device CRM Lead Management
 * DashboardView.tsx - Main High-Impact CRM Home Screen
 */

import React from 'react';
import { useCrmData } from '../../contexts/CrmDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { KpiCards } from '../analytics/KpiCards';
import { StatusBadge } from '../common/StatusBadge';
import { SourceBadge } from '../common/SourceBadge';
import { formatDate, formatCurrencyINR, isToday, isOverdue } from '../../utils/dateUtils';
import { getTelUrl, getWhatsAppUrl } from '../../utils/phoneUtils';
import {
  LayoutDashboard,
  Plus,
  AlertTriangle,
  CalendarClock,
  ArrowRight,
  Phone,
  MessageSquare,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { NavTab } from '../layout/Sidebar';

interface DashboardViewProps {
  onSelectTab: (tab: NavTab) => void;
  onOpenAddLead: () => void;
  onFilterRnr48: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onSelectTab,
  onOpenAddLead,
  onFilterRnr48,
}) => {
  const { leads, followups, analytics } = useCrmData();
  const { user, isAdmin } = useAuth();

  const rnr48Leads = leads.filter((l) => {
    if (l.status !== 'RNR' || !l.rnrSince) return false;
    const diffHours = (Date.now() - new Date(l.rnrSince).getTime()) / (1000 * 3600);
    return diffHours >= 48;
  });

  const todayFollowups = followups.filter((f) => !f.completed && isToday(f.followupDate));
  const recentLeads = leads.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-brand-900 via-brand-800 to-brand-700 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="relative z-10 space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-600/60 border border-brand-400/30 text-xs font-semibold text-brand-100">
            <span>Windoorstech CRM Live Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Welcome back, {user?.name || 'User'}!
          </h2>
          <p className="text-xs sm:text-sm text-brand-100/90 max-w-xl">
            {isAdmin
              ? 'Complete overview of leads, team conversion velocity, and Google Sheets real-time persistence.'
              : `You have ${leads.length} leads assigned to you. ${todayFollowups.length} follow-ups scheduled for today.`}
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <button
            onClick={onOpenAddLead}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-brand-900 hover:bg-brand-50 font-bold text-sm shadow-md active:scale-95 transition-transform cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Lead</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => onSelectTab('ai')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm shadow-md active:scale-95 transition-transform cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Chat</span>
            </button>
          )}
        </div>

        {/* Subtle Decorative Background Circles */}
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-48 h-48 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute right-32 bottom-0 -mb-10 w-32 h-32 rounded-full bg-brand-500/20 pointer-events-none" />
      </div>

      {/* High-Impact RNR > 48h Alert Banner */}
      {rnr48Leads.length > 0 && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 text-amber-950 dark:text-amber-200">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500 text-slate-950 shrink-0 font-bold">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-900 dark:text-amber-100 flex items-center gap-2">
                <span>RNR Escalation Alert: {rnr48Leads.length} leads overdue</span>
              </h4>
              <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                These clients have been in "Ringing No Response" status for more than 48 hours without closure.
              </p>
            </div>
          </div>

          <button
            onClick={onFilterRnr48}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 shadow-sm shrink-0 cursor-pointer"
          >
            Review RNR Leads &rarr;
          </button>
        </div>
      )}

      {/* KPI Cards Strip */}
      <KpiCards analytics={analytics} onFilterRnr48={onFilterRnr48} />

      {/* Follow-up Reminders & Recent Leads Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Follow-ups Column */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <span>Today's Follow-ups ({todayFollowups.length})</span>
            </h3>
            <button
              onClick={() => onSelectTab('followups')}
              className="text-xs text-brand-600 dark:text-brand-400 font-semibold hover:underline"
            >
              View all
            </button>
          </div>

          <div className="space-y-2.5">
            {todayFollowups.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-1.5 opacity-80" />
                <p>No follow-ups due today.</p>
              </div>
            ) : (
              todayFollowups.slice(0, 4).map((f) => {
                const lead = leads.find((l) => l.leadId === f.leadId);
                const telUrl = lead ? getTelUrl(lead.contactNumber) : '#';
                const waUrl = lead ? getWhatsAppUrl(lead.contactNumber, lead.clientName, f.employee) : '#';

                return (
                  <div
                    key={f.followupId}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{f.leadId}</span>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">{lead?.clientName}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">{f.remarks || 'Follow-up scheduled'}</p>
                    <div className="flex items-center justify-between pt-1 text-[11px]">
                      <span className="font-mono text-slate-400">{f.followupTime}</span>
                      <div className="flex items-center gap-1">
                        <a href={telUrl} className="p-1 text-slate-400 hover:text-emerald-600">
                          <Phone className="w-3 h-3" />
                        </a>
                        <a href={waUrl} target="_blank" rel="noopener noreferrer" className="p-1 text-slate-400 hover:text-emerald-600">
                          <MessageSquare className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Leads Preview Column */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <span>Recent Leads</span>
            </h3>
            <button
              onClick={() => onSelectTab('leads')}
              className="text-xs text-brand-600 dark:text-brand-400 font-semibold hover:underline flex items-center gap-1"
            >
              <span>View full table</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentLeads.map((lead) => {
              const telUrl = getTelUrl(lead.contactNumber);
              const waUrl = getWhatsAppUrl(lead.contactNumber, lead.clientName, lead.assignedEmployee);

              return (
                <div key={lead.leadId} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-brand-600 dark:text-brand-400 shrink-0">
                      {lead.leadId}
                    </span>
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{lead.clientName}</div>
                      <div className="text-[11px] text-slate-400">{lead.location || 'Location N/A'}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <StatusBadge status={lead.status} rnrSince={lead.rnrSince} />
                    <a
                      href={telUrl}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
