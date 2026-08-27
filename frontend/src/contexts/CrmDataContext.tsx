/**
 * Real-Time Multi-Device CRM Lead Management
 * CrmDataContext.tsx - Real-time Version Polling & Central Data Store
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Lead, Followup, User, AnalyticsData, SyncStatus } from '../types/crm';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { formatSyncTime } from '../utils/dateUtils';

interface CrmDataContextType {
  leads: Lead[];
  followups: Followup[];
  employees: User[];
  analytics: AnalyticsData | null;
  syncStatus: SyncStatus;
  lastSyncedTime: string;
  version: number;
  isLoading: boolean;
  refreshAll: () => Promise<void>;
  createLead: (leadData: Partial<Lead>) => Promise<boolean>;
  updateLead: (leadId: string, updates: Partial<Lead>) => Promise<boolean>;
  deleteLead: (leadId: string) => Promise<boolean>;
  createFollowup: (payload: Partial<Followup>) => Promise<boolean>;
  updateFollowup: (followupId: string, updates: Partial<Followup>) => Promise<boolean>;
}

const CrmDataContext = createContext<CrmDataContextType | undefined>(undefined);

export const CrmDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [followups, setFollowups] = useState<Followup[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  const [syncStatus, setSyncStatus] = useState<SyncStatus>('syncing');
  const [lastSyncedTime, setLastSyncedTime] = useState<string>(formatSyncTime());
  const [version, setVersion] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const isPollingRef = useRef<boolean>(false);
  const currentVersionRef = useRef<number>(0);

  // Fetch all leads
  const loadLeads = useCallback(async () => {
    if (!token || !user) return;
    try {
      const res = await api.getLeads(token, user);
      if (res.success && res.data) {
        setLeads(res.data.leads);
        if (res.data.version) {
          setVersion(res.data.version);
          currentVersionRef.current = res.data.version;
        }
      }
    } catch (e) {
      console.error('Failed to load leads', e);
    }
  }, [token, user]);

  // Fetch followups
  const loadFollowups = useCallback(async () => {
    if (!token || !user) return;
    try {
      const res = await api.getFollowups(token, user);
      if (res.success && res.data) {
        setFollowups(res.data.followups);
      }
    } catch (e) {
      console.error('Failed to load followups', e);
    }
  }, [token, user]);

  // Fetch employees
  const loadEmployees = useCallback(async () => {
    if (!token || !user) return;
    try {
      const res = await api.getEmployees(token, user);
      if (res.success && res.data) {
        setEmployees(res.data.employees);
      }
    } catch (e) {
      console.error('Failed to load employees', e);
    }
  }, [token, user]);

  // Fetch analytics
  const loadAnalytics = useCallback(async () => {
    if (!token || !user) return;
    try {
      const res = await api.getAnalytics(token, user);
      if (res.success && res.data) {
        setAnalytics(res.data);
      }
    } catch (e) {
      console.error('Failed to load analytics', e);
    }
  }, [token, user]);

  // Comprehensive Refresh
  const refreshAll = useCallback(async () => {
    if (!isAuthenticated) return;
    setSyncStatus('syncing');
    try {
      await Promise.all([loadLeads(), loadFollowups(), loadEmployees(), loadAnalytics()]);
      setSyncStatus('live');
      setLastSyncedTime(formatSyncTime());
    } catch (e) {
      setSyncStatus('delayed');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, loadLeads, loadFollowups, loadEmployees, loadAnalytics]);

  // Initial load on auth
  useEffect(() => {
    if (isAuthenticated) {
      setIsLoading(true);
      refreshAll();
    } else {
      setLeads([]);
      setFollowups([]);
      setEmployees([]);
      setAnalytics(null);
      setIsLoading(false);
    }
  }, [isAuthenticated, user?.username]);

  // -------------------------------------------------------------
  // REAL-TIME REVISION POLLING ENGINE (3-4 Second Target Interval)
  // -------------------------------------------------------------
  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const pollInterval = setInterval(async () => {
      if (isPollingRef.current) return;
      isPollingRef.current = true;

      try {
        const meta = await api.getVersion();
        const serverVersion = meta.version;

        if (serverVersion > currentVersionRef.current) {
          // Version incremented on server by another user or tab! Fetch latest.
          await Promise.all([loadLeads(), loadFollowups(), loadAnalytics()]);
          currentVersionRef.current = serverVersion;
          setVersion(serverVersion);
        }

        setSyncStatus('live');
        setLastSyncedTime(formatSyncTime());
      } catch (err) {
        setSyncStatus('delayed');
      } finally {
        isPollingRef.current = false;
      }
    }, 4000); // 4-second revision check

    return () => clearInterval(pollInterval);
  }, [isAuthenticated, token, loadLeads, loadFollowups, loadAnalytics]);

  // Create lead
  const createLead = async (leadData: Partial<Lead>): Promise<boolean> => {
    if (!token || !user) return false;
    try {
      const res = await api.createLead(token, leadData, user);
      if (res.success && res.data) {
        showToast(`Lead ${res.data.lead.leadId} created successfully!`, 'success');
        if (res.data.version) {
          currentVersionRef.current = res.data.version;
          setVersion(res.data.version);
        }
        await Promise.all([loadLeads(), loadAnalytics()]);
        return true;
      } else {
        showToast(res.message || 'Failed to create lead', 'error');
        return false;
      }
    } catch (e: any) {
      showToast(`Error creating lead: ${e.message}`, 'error');
      return false;
    }
  };

  // Update lead
  const updateLead = async (leadId: string, updates: Partial<Lead>): Promise<boolean> => {
    if (!token || !user) return false;
    try {
      const res = await api.updateLead(token, leadId, updates, user);
      if (res.success && res.data) {
        showToast(`Lead ${leadId} updated successfully`, 'success');
        if (res.data.version) {
          currentVersionRef.current = res.data.version;
          setVersion(res.data.version);
        }
        await Promise.all([loadLeads(), loadAnalytics()]);
        return true;
      } else {
        showToast(res.message || 'Failed to update lead', 'error');
        return false;
      }
    } catch (e: any) {
      showToast(`Error updating lead: ${e.message}`, 'error');
      return false;
    }
  };

  // Delete lead
  const deleteLead = async (leadId: string): Promise<boolean> => {
    if (!token || !user) return false;
    try {
      const res = await api.deleteLead(token, leadId, user);
      if (res.success) {
        showToast(`Lead ${leadId} deleted successfully`, 'success');
        if (res.data?.version) {
          currentVersionRef.current = res.data.version;
          setVersion(res.data.version);
        }
        await Promise.all([loadLeads(), loadAnalytics()]);
        return true;
      } else {
        showToast(res.message || 'Failed to delete lead', 'error');
        return false;
      }
    } catch (e: any) {
      showToast(`Error deleting lead: ${e.message}`, 'error');
      return false;
    }
  };

  // Create followup
  const createFollowup = async (payload: Partial<Followup>): Promise<boolean> => {
    if (!token || !user) return false;
    try {
      const res = await api.createFollowup(token, payload, user);
      if (res.success) {
        showToast('Follow-up scheduled successfully', 'success');
        await Promise.all([loadFollowups(), loadLeads()]);
        return true;
      } else {
        showToast(res.message || 'Failed to schedule follow-up', 'error');
        return false;
      }
    } catch (e: any) {
      showToast(`Error: ${e.message}`, 'error');
      return false;
    }
  };

  // Update followup
  const updateFollowup = async (followupId: string, updates: Partial<Followup>): Promise<boolean> => {
    if (!token || !user) return false;
    try {
      const res = await api.updateFollowup(token, followupId, updates);
      if (res.success) {
        await loadFollowups();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  return (
    <CrmDataContext.Provider
      value={{
        leads,
        followups,
        employees,
        analytics,
        syncStatus,
        lastSyncedTime,
        version,
        isLoading,
        refreshAll,
        createLead,
        updateLead,
        deleteLead,
        createFollowup,
        updateFollowup,
      }}
    >
      {children}
    </CrmDataContext.Provider>
  );
};

export const useCrmData = (): CrmDataContextType => {
  const context = useContext(CrmDataContext);
  if (!context) {
    throw new Error('useCrmData must be used within a CrmDataProvider');
  }
  return context;
};
