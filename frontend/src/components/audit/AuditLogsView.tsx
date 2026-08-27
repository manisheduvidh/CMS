/**
 * Real-Time Multi-Device CRM Lead Management
 * AuditLogsView.tsx - Append-Only Immutable Audit Trail Explorer (Admin Only)
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { AuditLog } from '../../types/crm';
import { formatDateTime } from '../../utils/dateUtils';
import {
  ScrollText,
  Search,
  Filter,
  RefreshCw,
  ShieldCheck,
  Tag,
  Clock,
  User,
} from 'lucide-react';

const ACTIONS_LIST = [
  'ALL',
  'LOGIN',
  'CREATE_LEAD',
  'UPDATE_LEAD',
  'STATUS_CHANGE',
  'ASSIGN_LEAD',
  'REASSIGN_LEAD',
  'DELETE_LEAD',
  'CREATE_EMPLOYEE',
  'UPDATE_EMPLOYEE',
  'DISABLE_EMPLOYEE',
  'PASSWORD_RESET',
  'AI_QUERY',
  'CREATE_FOLLOWUP',
];

export const AuditLogsView: React.FC = () => {
  const { user, token, isAdmin } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [selectedAction, setSelectedAction] = useState<string>('ALL');

  const fetchLogs = async () => {
    if (!token || !user) return;
    setIsLoading(true);
    try {
      const res = await api.getAuditLogs(token, user);
      if (res.success && res.data) {
        setLogs(res.data.logs);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchLogs();
    }
  }, [isAdmin, token]);

  if (!isAdmin) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
        <ShieldCheck className="w-12 h-12 text-red-500 mx-auto mb-2" />
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Access Restricted</h3>
        <p className="text-xs text-slate-500 mt-1">Audit logs are restricted to Administrators only.</p>
      </div>
    );
  }

  const filteredLogs = logs.filter((log) => {
    if (selectedAction !== 'ALL' && log.action !== selectedAction) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchUser = log.username?.toLowerCase().includes(q);
      const matchLead = log.leadId?.toLowerCase().includes(q);
      const matchDetails = log.details?.toLowerCase().includes(q);
      const matchAction = log.action?.toLowerCase().includes(q);
      return matchUser || matchLead || matchDetails || matchAction;
    }
    return true;
  });

  const getActionBadge = (action: string) => {
    let style = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    if (action.includes('CREATE')) style = 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300';
    if (action.includes('DELETE')) style = 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300';
    if (action.includes('STATUS')) style = 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300';
    if (action.includes('AI')) style = 'bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950/40 dark:text-purple-300';
    if (action.includes('LOGIN')) style = 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-300';

    return (
      <span className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold ${style}`}>
        {action}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-600 dark:text-brand-400" />
            <span>Audit Trail & Activity Logs</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Append-only record of all lead changes, status transitions, logins, and system events
          </p>
        </div>

        <button
          onClick={fetchLogs}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Logs</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search audit trail by user, lead ID, or action details..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              {ACTIONS_LIST.map((act) => (
                <option key={act} value={act}>
                  {act === 'ALL' ? 'All Actions' : act}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto max-h-[calc(100vh-320px)]">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800/90 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Log ID</th>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">User & Role</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Lead ID</th>
                <th className="py-2.5 px-3 min-w-[240px]">Audit Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-normal text-slate-700 dark:text-slate-300">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No audit records found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.logId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-bold text-[11px] text-slate-400">
                      {log.logId}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[11px] text-slate-500">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="font-bold text-slate-900 dark:text-slate-100">{log.username}</div>
                      <div className="text-[10px] text-slate-400">{log.role}</div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {getActionBadge(log.action)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap font-mono font-bold text-brand-600 dark:text-brand-400">
                      {log.leadId || '-'}
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-slate-600 dark:text-slate-300">
                      {log.details || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-2.5 bg-slate-50/80 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Append-Only Google Sheets `CRM_Audit_Logs`</span>
          <span>Showing {filteredLogs.length} of {logs.length} logs</span>
        </div>
      </div>
    </div>
  );
};
