/**
 * Real-Time Multi-Device CRM Lead Management
 * Sidebar.tsx - Desktop Navigation Sidebar with Role Filters & Badges
 */

import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCrmData } from '../../contexts/CrmDataContext';
import {
  LayoutDashboard,
  TableProperties,
  CalendarClock,
  Users,
  BarChart3,
  ScrollText,
  Sparkles,
  Settings,
  PlusCircle,
} from 'lucide-react';

export type NavTab =
  | 'dashboard'
  | 'leads'
  | 'followups'
  | 'employees'
  | 'analytics'
  | 'audit'
  | 'ai'
  | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenAddLead: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onOpenAddLead,
}) => {
  const { isAdmin } = useAuth();
  const { leads, followups } = useCrmData();

  // Calculate pending follow-ups
  const pendingFollowups = followups.filter((f) => !f.completed).length;

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
    adminOnly?: boolean;
    isSpecial?: boolean;
  }> = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'leads',
      label: 'Leads',
      icon: <TableProperties className="w-4 h-4" />,
      badge: leads.length > 0 ? leads.length : undefined,
    },
    {
      id: 'followups',
      label: 'Follow-ups',
      icon: <CalendarClock className="w-4 h-4" />,
      badge: pendingFollowups > 0 ? pendingFollowups : undefined,
    },
    {
      id: 'employees',
      label: 'Employees',
      icon: <Users className="w-4 h-4" />,
      adminOnly: true,
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: 'audit',
      label: 'Audit Logs',
      icon: <ScrollText className="w-4 h-4" />,
      adminOnly: true,
    },
    {
      id: 'ai',
      label: 'AI Assistant',
      icon: <Sparkles className="w-4 h-4 text-amber-400" />,
      adminOnly: true,
      isSpecial: true,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-[calc(100vh-61px)] sticky top-[61px] select-none">
      {/* Quick Add Lead Button */}
      <div className="p-4">
        <button
          onClick={onOpenAddLead}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-700 hover:to-brand-600 text-white font-semibold text-sm shadow-md shadow-brand-500/20 hover:shadow-lg transition-all active:scale-[0.99] cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Lead</span>
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Main Menu
        </div>

        {navItems.map((item) => {
          if (item.adminOnly && !isAdmin) return null;

          const isActive = activeTab === item.id;

          let btnClass = isActive
            ? 'bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-semibold shadow-xs'
            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium';

          if (item.isSpecial && !isActive) {
            btnClass += ' bg-gradient-to-r from-amber-500/5 to-purple-500/5 text-amber-700 dark:text-amber-300 border border-amber-500/20';
          }

          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${btnClass}`}
            >
              <div className="flex items-center gap-3">
                <span className={isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>

              {item.badge !== undefined && (
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    isActive
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}

              {item.isSpecial && (
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-500 text-slate-950">
                  AI
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Persistence Info Footer */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
          <span className="truncate">Google Sheets Persistence</span>
        </div>
        <p className="text-[11px] text-slate-400 mt-0.5">Automated Concurrency Locks</p>
      </div>
    </aside>
  );
};
