/**
 * Real-Time Multi-Device CRM Lead Management
 * MobileNav.tsx - Touch-Friendly Bottom Toolbar for Mobile Sales Executives
 */

import React, { useState } from 'react';
import { NavTab } from './Sidebar';
import { useAuth } from '../../contexts/AuthContext';
import { useCrmData } from '../../contexts/CrmDataContext';
import {
  LayoutDashboard,
  TableProperties,
  CalendarClock,
  Plus,
  MoreHorizontal,
  Users,
  BarChart3,
  ScrollText,
  Sparkles,
  Settings,
  X,
} from 'lucide-react';

interface MobileNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenAddLead: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenAddLead,
}) => {
  const { isAdmin } = useAuth();
  const { followups } = useCrmData();
  const [showMoreDrawer, setShowMoreDrawer] = useState(false);

  const pendingFollowups = followups.filter((f) => !f.completed).length;

  const handleTabClick = (tab: NavTab) => {
    onSelectTab(tab);
    setShowMoreDrawer(false);
  };

  return (
    <>
      {/* More Drawer Overlay */}
      {showMoreDrawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setShowMoreDrawer(false)}
          />
          <div className="fixed bottom-16 inset-x-0 bg-white dark:bg-slate-900 rounded-t-2xl border-t border-slate-200 dark:border-slate-800 p-4 shadow-2xl space-y-2 z-50">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Additional Features</span>
              <button
                onClick={() => setShowMoreDrawer(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => handleTabClick('analytics')}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-left font-medium text-xs text-slate-700 dark:text-slate-200"
              >
                <BarChart3 className="w-4 h-4 text-brand-500" />
                <span>Analytics</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => handleTabClick('employees')}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-left font-medium text-xs text-slate-700 dark:text-slate-200"
                >
                  <Users className="w-4 h-4 text-purple-500" />
                  <span>Employees</span>
                </button>
              )}

              {isAdmin && (
                <button
                  onClick={() => handleTabClick('audit')}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-left font-medium text-xs text-slate-700 dark:text-slate-200"
                >
                  <ScrollText className="w-4 h-4 text-emerald-500" />
                  <span>Audit Logs</span>
                </button>
              )}

              {isAdmin && (
                <button
                  onClick={() => handleTabClick('ai')}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-500/20 text-left font-semibold text-xs"
                >
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>AI Assistant</span>
                </button>
              )}

              <button
                onClick={() => handleTabClick('settings')}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-left font-medium text-xs text-slate-700 dark:text-slate-200"
              >
                <Settings className="w-4 h-4 text-slate-500" />
                <span>Settings</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Sticky Toolbar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around shadow-lg">
        {/* Dashboard */}
        <button
          onClick={() => handleTabClick('dashboard')}
          className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition-colors ${
            activeTab === 'dashboard'
              ? 'text-brand-600 dark:text-brand-400 font-bold'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px]">Home</span>
        </button>

        {/* Leads */}
        <button
          onClick={() => handleTabClick('leads')}
          className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition-colors ${
            activeTab === 'leads'
              ? 'text-brand-600 dark:text-brand-400 font-bold'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <TableProperties className="w-5 h-5" />
          <span className="text-[10px]">Leads</span>
        </button>

        {/* Floating Add Lead Button */}
        <button
          onClick={onOpenAddLead}
          className="flex items-center justify-center w-11 h-11 -mt-4 rounded-full bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-lg shadow-brand-500/30 active:scale-95 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>

        {/* Follow-ups */}
        <button
          onClick={() => handleTabClick('followups')}
          className={`relative flex flex-col items-center gap-1 p-1.5 rounded-lg transition-colors ${
            activeTab === 'followups'
              ? 'text-brand-600 dark:text-brand-400 font-bold'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <CalendarClock className="w-5 h-5" />
          <span className="text-[10px]">Follow-ups</span>
          {pendingFollowups > 0 && (
            <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-red-500" />
          )}
        </button>

        {/* More Menu */}
        <button
          onClick={() => setShowMoreDrawer(!showMoreDrawer)}
          className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition-colors ${
            ['analytics', 'employees', 'audit', 'ai', 'settings'].includes(activeTab)
              ? 'text-brand-600 dark:text-brand-400 font-bold'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[10px]">More</span>
        </button>
      </div>
    </>
  );
};
