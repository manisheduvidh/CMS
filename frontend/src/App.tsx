/**
 * Real-Time Multi-Device CRM Lead Management
 * App.tsx - Main Application Shell, Navigation Routing & Modal Control
 */

import React, { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useCrmData } from './contexts/CrmDataContext';
import { LoginPage } from './components/auth/LoginPage';
import { Header } from './components/layout/Header';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { DashboardView } from './components/dashboard/DashboardView';
import { LeadsView } from './components/leads/LeadsView';
import { FollowupsView } from './components/followups/FollowupsView';
import { EmployeesView } from './components/employees/EmployeesView';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { AuditLogsView } from './components/audit/AuditLogsView';
import { AiChatView } from './components/ai/AiChatView';
import { SettingsView } from './components/settings/SettingsView';
import { AddLeadModal } from './components/leads/AddLeadModal';

export const App: React.FC = () => {
  const { isAuthenticated, isLoading, user, isAdmin } = useAuth();
  const { employees, createLead } = useCrmData();

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [isAddLeadModalOpen, setIsAddLeadModalOpen] = useState(false);
  const [filterRnr48Direct, setFilterRnr48Direct] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold tracking-wider uppercase text-slate-400">
            Initializing Windoorstech CRM...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const handleFilterRnr48FromDashboard = () => {
    setFilterRnr48Direct(true);
    setActiveTab('leads');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Corporate Navigation Header */}
      <Header onOpenAddLead={() => setIsAddLeadModalOpen(true)} />

      {/* Main Body Layout */}
      <div className="flex-1 flex max-w-[1920px] w-full mx-auto">
        {/* Desktop Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            if (tab === 'leads') setFilterRnr48Direct(false);
            setActiveTab(tab);
          }}
          onOpenAddLead={() => setIsAddLeadModalOpen(true)}
        />

        {/* Viewport Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden pb-24 lg:pb-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              onSelectTab={setActiveTab}
              onOpenAddLead={() => setIsAddLeadModalOpen(true)}
              onFilterRnr48={handleFilterRnr48FromDashboard}
            />
          )}

          {activeTab === 'leads' && (
            <LeadsView
              initialFilterRnr48={filterRnr48Direct}
              onOpenAddLead={() => setIsAddLeadModalOpen(true)}
            />
          )}

          {activeTab === 'followups' && <FollowupsView />}

          {activeTab === 'employees' && <EmployeesView />}

          {activeTab === 'analytics' && (
            <AnalyticsView onFilterRnr48={handleFilterRnr48FromDashboard} />
          )}

          {activeTab === 'audit' && <AuditLogsView />}

          {activeTab === 'ai' && <AiChatView />}

          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <MobileNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'leads') setFilterRnr48Direct(false);
          setActiveTab(tab);
        }}
        onOpenAddLead={() => setIsAddLeadModalOpen(true)}
      />

      {/* Global Add Lead Modal */}
      <AddLeadModal
        isOpen={isAddLeadModalOpen}
        onClose={() => setIsAddLeadModalOpen(false)}
        onSubmit={createLead}
        employees={employees}
        isAdmin={isAdmin}
        currentUsername={user?.username || ''}
      />
    </div>
  );
};
