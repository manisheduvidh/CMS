/**
 * Real-Time Multi-Device CRM Lead Management
 * Header.tsx - Header with Brand, Live Sync Status Pill, Theme Toggle & User Profile
 */

import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useCrmData } from '../../contexts/CrmDataContext';
import { Sun, Moon, LogOut, RefreshCw, Layers, ShieldCheck, UserCheck } from 'lucide-react';

interface HeaderProps {
  onOpenAddLead?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAddLead }) => {
  const { user, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { syncStatus, lastSyncedTime, refreshAll, version } = useCrmData();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 py-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      {/* Brand & App Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-700 via-brand-600 to-brand-500 text-white shadow-md shadow-brand-500/20">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
              WINDOORS<span className="text-brand-600 dark:text-brand-400">TECH</span>
            </span>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
              CRM v{version || '1.0'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 hidden sm:block">Real-Time Lead Management Engine</p>
        </div>
      </div>

      {/* Center / Right Control Cluster */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Real-time Revision Sync Indicator */}
        <div
          onClick={() => refreshAll()}
          title="Click to manually refresh data from Google Sheets"
          className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium border bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-all select-none"
        >
          {syncStatus === 'live' && (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-live-pulse" />
              <span className="text-slate-700 dark:text-slate-300 hidden md:inline">
                Live <span className="text-slate-400 text-[11px]">Synced: {lastSyncedTime}</span>
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 md:hidden font-semibold">Live</span>
            </>
          )}

          {syncStatus === 'syncing' && (
            <>
              <RefreshCw className="w-3 h-3 text-brand-500 animate-spin" />
              <span className="text-brand-600 dark:text-brand-400 text-[11px] font-medium">Syncing...</span>
            </>
          )}

          {syncStatus === 'delayed' && (
            <>
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-amber-600 dark:text-amber-400 font-medium text-[11px]">Connection delayed</span>
              <RefreshCw className="w-3 h-3 text-slate-400 hover:text-slate-600" />
            </>
          )}
        </div>

        {/* Theme Switcher */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>

        {/* User Role & Profile Pill */}
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{user.name}</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
                {isAdmin ? (
                  <span className="text-brand-600 dark:text-brand-400 flex items-center gap-0.5 font-bold">
                    <ShieldCheck className="w-3 h-3" /> Admin
                  </span>
                ) : (
                  <span className="text-slate-500 flex items-center gap-0.5">
                    <UserCheck className="w-3 h-3" /> Executive
                  </span>
                )}
              </span>
            </div>

            <button
              onClick={logout}
              title="Sign out of CRM"
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
