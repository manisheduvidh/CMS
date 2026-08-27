/**
 * Real-Time Multi-Device CRM Lead Management
 * SettingsView.tsx - API Web App URL Configuration, Connection Diagnostics & Sheet Setup Blueprint
 */

import React, { useState } from 'react';
import { getApiUrl, setApiUrl, isMockMode, setForceMockMode, api } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { useCrmData } from '../../contexts/CrmDataContext';
import { Button } from '../common/Button';
import {
  Settings,
  Link,
  CheckCircle2,
  AlertCircle,
  Database,
  Key,
  Shield,
  Layers,
  Sparkles,
  RotateCw,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { showToast } = useToast();
  const { refreshAll } = useCrmData();
  const [apiUrl, setApiUrlInput] = useState(getApiUrl());
  const [mockForced, setMockForced] = useState(isMockMode());
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleSaveApiUrl = () => {
    setApiUrl(apiUrl);
    showToast('Google Apps Script API URL saved', 'success');
    refreshAll();
  };

  const handleTestConnection = async () => {
    if (!apiUrl.trim()) {
      showToast('Please enter a valid Google Apps Script Web App URL', 'warning');
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    const res = await api.testConnection(apiUrl.trim());
    setIsTesting(false);
    setTestResult({
      success: res.success,
      message: res.message || (res.success ? 'Connection verified successfully!' : 'Connection failed'),
    });

    if (res.success) {
      showToast('Connected to Google Apps Script successfully!', 'success');
    } else {
      showToast('Unable to connect to Google Apps Script URL', 'error');
    }
  };

  const handleToggleMock = (enabled: boolean) => {
    setForceMockMode(enabled);
    setMockForced(enabled);
    showToast(
      enabled
        ? 'Interactive Demo Mode activated'
        : 'Live Google Apps Script backend mode activated',
      'info'
    );
    refreshAll();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Settings className="w-6 h-6 text-brand-600 dark:text-brand-400" />
          <span>System & Backend Settings</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Configure Google Apps Script API endpoints, connection diagnostics, and Google Sheets database
        </p>
      </div>

      {/* API Endpoint Configuration Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Link className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <span>Google Apps Script Web App URL</span>
            </h3>
            <p className="text-xs text-slate-400">
              Paste the deployed Web App URL from your Google Apps Script project
            </p>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              mockForced || !apiUrl
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
            }`}
          >
            {mockForced || !apiUrl ? 'Demo Mode Active' : 'Live GAS Mode'}
          </span>
        </div>

        <div className="space-y-2">
          <input
            type="url"
            placeholder="https://script.google.com/macros/s/AKfycbx.../exec"
            value={apiUrl}
            onChange={(e) => setApiUrlInput(e.target.value)}
            className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 font-mono"
          />
          <p className="text-[11px] text-slate-400">
            Target Web App URL deployed with <strong>Execute as: Me</strong> and <strong>Who has access: Anyone</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveApiUrl}
            >
              Save URL
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleTestConnection}
              isLoading={isTesting}
              leftIcon={<RotateCw className="w-3.5 h-3.5" />}
            >
              Test Connection
            </Button>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={mockForced}
              onChange={(e) => handleToggleMock(e.target.checked)}
              className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 w-4 h-4"
            />
            <span>Force Demo / Standalone Mode</span>
          </label>
        </div>

        {/* Test Diagnostics Result Box */}
        {testResult && (
          <div
            className={`p-3.5 rounded-xl text-xs flex items-center gap-2.5 ${
              testResult.success
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                : 'bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
            }`}
          >
            {testResult.success ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            )}
            <span>{testResult.message}</span>
          </div>
        )}
      </div>

      {/* Google Sheets Database Blueprint Overview */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Google Sheets Database Architecture</span>
          </h3>
          <p className="text-xs text-slate-400">
            The 6 required sheets automatically created when running <code className="text-brand-500 font-mono">initializeCRM()</code>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* CRM_Leads */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="font-mono font-bold text-xs text-brand-600 dark:text-brand-400">
              1. CRM_Leads
            </div>
            <p className="text-[11px] text-slate-500">
              Lead ID, Source, Client Name, Contact Number, Details, Location, Employee, Status, RNR Since, Remarks, Next Follow-up, Timestamps, Values.
            </p>
          </div>

          {/* CRM_Users */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="font-mono font-bold text-xs text-purple-600 dark:text-purple-400">
              2. CRM_Users
            </div>
            <p className="text-[11px] text-slate-500">
              User ID, Username, SHA-256 Password Hash, Name, Role (Admin/Sales Executive), Active, Timestamps.
            </p>
          </div>

          {/* CRM_Audit_Logs */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="font-mono font-bold text-xs text-amber-600 dark:text-amber-400">
              3. CRM_Audit_Logs
            </div>
            <p className="text-[11px] text-slate-500">
              Append-only immutable record: Log ID, Timestamp, User, Role, Action, Lead ID, Old/New values, Details.
            </p>
          </div>

          {/* CRM_Meta */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="font-mono font-bold text-xs text-cyan-600 dark:text-cyan-400">
              4. CRM_Meta
            </div>
            <p className="text-[11px] text-slate-500">
              Revision sync version (<code className="font-mono">CRM_VERSION</code>) and atomic counters (<code className="font-mono">COUNTER_SM</code>, <code className="font-mono">COUNTER_WC</code>).
            </p>
          </div>

          {/* CRM_Followups */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="font-mono font-bold text-xs text-indigo-600 dark:text-indigo-400">
              5. CRM_Followups
            </div>
            <p className="text-[11px] text-slate-500">
              Follow-up ID, Lead ID, Employee, Follow-up Date, Time, Remarks, Completed.
            </p>
          </div>

          {/* CRM_Settings */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="font-mono font-bold text-xs text-slate-700 dark:text-slate-300">
              6. CRM_Settings
            </div>
            <p className="text-[11px] text-slate-500">
              Company Name, WhatsApp template, RNR threshold (48h), System preferences.
            </p>
          </div>
        </div>
      </div>

      {/* OpenAI ScriptProperties Security Guide */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
          <Sparkles className="w-5 h-5" />
          <h3 className="text-sm font-bold">OpenAI API Key Server-Side Storage</h3>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          For total security, the OpenAI API key is stored strictly inside Google Apps Script <strong>Script Properties</strong> (under the key <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">OPENAI_API_KEY</code>). It is never sent to the browser or bundled in GitHub Pages.
        </p>
      </div>
    </div>
  );
};
