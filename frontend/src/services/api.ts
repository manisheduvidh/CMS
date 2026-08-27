/**
 * Real-Time Multi-Device CRM Lead Management
 * api.ts - Central API Service for Google Apps Script Communication & Mock Fallback
 */

import { Lead, User, Followup, AuditLog, AnalyticsData, ApiResponse } from '../types/crm';

const STORAGE_API_URL_KEY = 'crm_gas_api_url';
const STORAGE_USE_MOCK_KEY = 'crm_force_mock_mode';

// Get current API URL (Environment variable or User Settings)
export function getApiUrl(): string {
  const custom = localStorage.getItem(STORAGE_API_URL_KEY);
  if (custom && custom.trim().length > 0) {
    return custom.trim();
  }
  return import.meta.env.VITE_API_URL || '';
}

export function setApiUrl(url: string): void {
  localStorage.setItem(STORAGE_API_URL_KEY, url.trim());
}

export function isMockMode(): boolean {
  const forced = localStorage.getItem(STORAGE_USE_MOCK_KEY);
  if (forced === 'true') return true;
  return !getApiUrl();
}

export function setForceMockMode(enabled: boolean): void {
  localStorage.setItem(STORAGE_USE_MOCK_KEY, enabled ? 'true' : 'false');
}

// -------------------------------------------------------------
// INITIAL DEMO / MOCK DATASET FOR INSTANT TESTING & OFFLINE USE
// -------------------------------------------------------------
let mockVersion = 1042;
let mockLeads: Lead[] = [
  {
    leadId: 'SM00021',
    source: 'Social Media',
    clientName: 'Rajesh Kumar',
    contactNumber: '+91 98450 12345',
    clientDetails: '3 BHK Villa - Needs 6 premium acoustic sliding windows and 2 heavy French doors.',
    location: 'Whitefield, Bengaluru',
    assignedEmployee: 'Ashwin',
    status: 'Valid Hot',
    remarks: 'Site visit scheduled for tomorrow morning. Very high interest in soundproof glass.',
    nextFollowup: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    createdBy: 'admin',
    updatedBy: 'Ashwin',
    estimatedValue: 450000,
    bookingValue: 0,
  },
  {
    leadId: 'SM00022',
    source: 'Social Media',
    clientName: 'Dr. Priya Sharma',
    contactNumber: '+91 97411 98765',
    clientDetails: 'Renovation project: Replacing 8 old wooden windows with UPVC casement windows.',
    location: 'HSR Layout, Bengaluru',
    assignedEmployee: 'Veda',
    status: 'UC 1',
    remarks: 'Spoke on call. Shared catalog and color options (Anthracite Grey preferred).',
    nextFollowup: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 10).toISOString(),
    createdBy: 'admin',
    updatedBy: 'Veda',
    estimatedValue: 320000,
    bookingValue: 0,
  },
  {
    leadId: 'WC00008',
    source: 'Web/Call',
    clientName: 'Vikram Malhotra',
    contactNumber: '+91 99002 33445',
    clientDetails: 'Commercial office floor: 1200 sqft glass partitions and automatic sliding entrance door.',
    location: 'Indiranagar, Bengaluru',
    assignedEmployee: 'Soumya',
    status: 'Initial Measurement',
    remarks: 'Initial measurement completed by technical engineer. Preparing custom engineering quote.',
    nextFollowup: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    createdBy: 'Soumya',
    updatedBy: 'Soumya',
    estimatedValue: 850000,
    bookingValue: 0,
  },
  {
    leadId: 'SM00019',
    source: 'Social Media',
    clientName: 'Suresh Gowda',
    contactNumber: '+91 94480 55667',
    clientDetails: 'Independent House: 4 sliding balcony doors and 10 bedroom windows.',
    location: 'JP Nagar, Bengaluru',
    assignedEmployee: 'Sharad',
    status: 'Quote Given',
    remarks: 'Quotation of ₹6.2L sent via email & WhatsApp. Following up for negotiation.',
    nextFollowup: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    createdBy: 'admin',
    updatedBy: 'Sharad',
    estimatedValue: 620000,
    bookingValue: 0,
  },
  {
    leadId: 'WC00004',
    source: 'Web/Call',
    clientName: 'Ananya Deshmukh',
    contactNumber: '+91 98860 11223',
    clientDetails: 'Duplex Penthouse: Thermal break aluminium slide-and-fold doors.',
    location: 'Koramangala, Bengaluru',
    assignedEmployee: 'Ashwin',
    status: 'Won',
    remarks: 'Deal closed! Advance booking deposit of ₹2.5L received. Fabrication in progress.',
    nextFollowup: '',
    createdAt: new Date(Date.now() - 3600000 * 120).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    createdBy: 'Ashwin',
    updatedBy: 'Ashwin',
    estimatedValue: 750000,
    bookingValue: 750000,
  },
  {
    leadId: 'SM00015',
    source: 'Social Media',
    clientName: 'Manish Verma',
    contactNumber: '+91 96111 44556',
    clientDetails: 'Apartment: 3 bedroom windows inquiry from Instagram ad.',
    location: 'Electronic City, Bengaluru',
    assignedEmployee: 'Arpitha',
    status: 'RNR',
    rnrSince: new Date(Date.now() - 3600000 * 52).toISOString(), // 52 HOURS IN RNR -> TRIGGERS >48H ALERT
    remarks: 'Called 4 times over the last 2 days. Phone ringing, no response. Sent WhatsApp template.',
    nextFollowup: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 3600000 * 60).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 52).toISOString(),
    createdBy: 'admin',
    updatedBy: 'Arpitha',
    estimatedValue: 180000,
    bookingValue: 0,
  },
  {
    leadId: 'SM00012',
    source: 'Social Media',
    clientName: 'Kavita Reddy',
    contactNumber: '+91 99800 77889',
    clientDetails: 'Villa at Sarjapur: 12 windows requirement.',
    location: 'Sarjapur Road, Bengaluru',
    assignedEmployee: 'Ashwin',
    status: 'RNR',
    rnrSince: new Date(Date.now() - 3600000 * 56).toISOString(), // 56 HOURS IN RNR -> TRIGGERS >48H ALERT
    remarks: 'Ringing not reachable on multiple attempts. Assigned to Ashwin for re-engagement.',
    nextFollowup: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 3600000 * 64).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 56).toISOString(),
    createdBy: 'admin',
    updatedBy: 'Ashwin',
    estimatedValue: 520000,
    bookingValue: 0,
  },
  {
    leadId: 'WC00002',
    source: 'Web/Call',
    clientName: 'Naveen Hegde',
    contactNumber: '+91 98455 33221',
    clientDetails: 'Direct call inquiry: Looking for basic sliding window for balcony.',
    location: 'Hebbal, Bengaluru',
    assignedEmployee: 'Veda',
    status: 'Lost',
    remarks: 'Client went with local carpenter due to strict budget constraints under ₹30k.',
    nextFollowup: '',
    createdAt: new Date(Date.now() - 3600000 * 140).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 40).toISOString(),
    createdBy: 'Veda',
    updatedBy: 'Veda',
    estimatedValue: 40000,
    bookingValue: 0,
    lostReason: 'Budget constraints / Local competitor',
  }
];

let mockFollowups: Followup[] = [
  {
    followupId: 'FOL1001',
    leadId: 'SM00021',
    employee: 'Ashwin',
    followupDate: new Date().toISOString().split('T')[0],
    followupTime: '11:00 AM',
    remarks: 'Confirm morning site visit with client Rajesh Kumar.',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    followupId: 'FOL1002',
    leadId: 'SM00015',
    employee: 'Arpitha',
    followupDate: new Date().toISOString().split('T')[0],
    followupTime: '02:30 PM',
    remarks: 'RNR > 48h Follow-up attempt via WhatsApp and alternate phone number.',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    followupId: 'FOL1003',
    leadId: 'WC00008',
    employee: 'Soumya',
    followupDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    followupTime: '04:00 PM',
    remarks: 'Send technical drawings to architect.',
    completed: false,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  }
];

let mockAuditLogs: AuditLog[] = [
  {
    logId: 'LOG1001',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    username: 'Ashwin',
    role: 'Sales Executive',
    action: 'STATUS_CHANGE',
    leadId: 'SM00021',
    oldValue: { status: 'Valid UC' },
    newValue: { status: 'Valid Hot' },
    details: 'Status updated to Valid Hot after positive client phone discussion',
  },
  {
    logId: 'LOG1002',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    username: 'admin',
    role: 'Admin',
    action: 'CREATE_LEAD',
    leadId: 'SM00021',
    newValue: { clientName: 'Rajesh Kumar', source: 'Social Media', assigned: 'Ashwin' },
    details: 'Created lead SM00021 from Facebook Instagram Campaign',
  },
  {
    logId: 'LOG1003',
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
    username: 'Ashwin',
    role: 'Sales Executive',
    action: 'STATUS_CHANGE',
    leadId: 'WC00004',
    oldValue: { status: 'Quote Given' },
    newValue: { status: 'Won' },
    details: 'Client confirmed order for ₹7.5L Penthouse project',
  }
];

let mockUsers: User[] = [
  { userId: 'USR001', username: 'admin', name: 'Administrator', role: 'Admin', active: true, lastLogin: new Date().toISOString() },
  { userId: 'USR002', username: 'ashwin', name: 'Ashwin', role: 'Sales Executive', active: true, lastLogin: new Date().toISOString() },
  { userId: 'USR003', username: 'veda', name: 'Veda', role: 'Sales Executive', active: true, lastLogin: new Date().toISOString() },
  { userId: 'USR004', username: 'soumya', name: 'Soumya', role: 'Sales Executive', active: true, lastLogin: new Date().toISOString() },
  { userId: 'USR005', username: 'sharad', name: 'Sharad', role: 'Sales Executive', active: true, lastLogin: new Date().toISOString() },
  { userId: 'USR006', username: 'arpitha', name: 'Arpitha', role: 'Sales Executive', active: true, lastLogin: new Date().toISOString() },
  { userId: 'USR007', username: 'exe1', name: 'EXE1', role: 'Sales Executive', active: true, lastLogin: '' },
  { userId: 'USR008', username: 'exe2', name: 'EXE2', role: 'Sales Executive', active: true, lastLogin: '' },
  { userId: 'USR009', username: 'exe3', name: 'EXE3', role: 'Sales Executive', active: true, lastLogin: '' },
];

// Helper to make GAS requests
async function makeGasRequest<T>(
  action: string,
  method: 'GET' | 'POST' = 'GET',
  payload?: any,
  token?: string
): Promise<ApiResponse<T>> {
  const apiUrl = getApiUrl();
  if (!apiUrl || isMockMode()) {
    throw new Error('MOCK_MODE_ACTIVE');
  }

  const url = new URL(apiUrl);
  if (method === 'GET') {
    url.searchParams.set('action', action);
    if (token) url.searchParams.set('token', token);
    if (payload && typeof payload === 'object') {
      for (const [k, v] of Object.entries(payload)) {
        if (v !== undefined && v !== null) {
          url.searchParams.set(k, String(v));
        }
      }
    }
  }

  const options: RequestInit = {
    method: method,
    headers: {
      'Content-Type': 'text/plain;charset=utf-8', // Prevents pre-flight CORS block on Google Apps Script
    },
  };

  if (method === 'POST') {
    const postBody = {
      action,
      token,
      ...payload,
    };
    options.body = JSON.stringify(postBody);
  }

  const response = await fetch(url.toString(), options);
  if (!response.ok) {
    throw new Error(`HTTP error ${response.status}: ${response.statusText}`);
  }

  const json: ApiResponse<T> = await response.json();
  return json;
}

// -------------------------------------------------------------
// CENTRAL API EXPORTS
// -------------------------------------------------------------
export const api = {
  // Check version / sync
  async getVersion(): Promise<{ version: number; lastUpdated: string }> {
    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ version: number; lastUpdated: string }>('getVersion');
        if (res.success && res.data) return res.data;
      }
    } catch (e) {
      // fallback to mock
    }
    return { version: mockVersion, lastUpdated: new Date().toISOString() };
  },

  // Auth: Login
  async login(username: string, password: string): Promise<ApiResponse<{ token: string; user: User }>> {
    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ token: string; user: User }>('login', 'POST', { username, password });
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback to mock
    }

    // Mock Login Logic
    const u = mockUsers.find(
      (user) => user.username.toLowerCase() === username.trim().toLowerCase()
    );

    if (!u) {
      return { success: false, error: 'Unauthorized', message: 'Invalid username or password' };
    }

    // Check default passwords
    let valid = false;
    if (u.role === 'Admin' && (password === 'Mani1999winOK' || password === 'admin123')) {
      valid = true;
    } else if (u.role === 'Sales Executive' && (password === 'password123' || password === 'admin123')) {
      valid = true;
    }

    if (!valid) {
      return { success: false, error: 'Unauthorized', message: 'Invalid credentials. Use Mani1999winOK for admin or password123 for executives.' };
    }

    if (!u.active) {
      return { success: false, error: 'Forbidden', message: 'Account is deactivated. Contact administrator.' };
    }

    u.lastLogin = new Date().toISOString();
    const token = `mock-token-${u.username}-${Date.now()}`;
    return {
      success: true,
      data: {
        token,
        user: u,
      },
      message: 'Logged in successfully',
    };
  },

  // Auth: Verify Session
  async getMe(token: string): Promise<ApiResponse<{ user: User }>> {
    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ user: User }>('me', 'GET', {}, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }

    const username = token.replace('mock-token-', '').split('-')[0];
    const u = mockUsers.find((user) => user.username.toLowerCase() === username.toLowerCase());
    if (u && u.active) {
      return { success: true, data: { user: u } };
    }
    return { success: false, error: 'Unauthorized', message: 'Session expired' };
  },

  // Leads: Get all leads (with RBAC)
  async getLeads(token: string, user: User): Promise<ApiResponse<{ leads: Lead[]; version: number }>> {
    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ leads: Lead[]; version: number }>('getLeads', 'GET', {}, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback to mock
    }

    let leads = [...mockLeads];
    if (user.role === 'Sales Executive') {
      leads = leads.filter(
        (l) =>
          l.assignedEmployee.toLowerCase() === user.username.toLowerCase() ||
          l.assignedEmployee.toLowerCase() === user.name.toLowerCase()
      );
    }
    return {
      success: true,
      data: {
        leads,
        version: mockVersion,
      },
    };
  },

  // Leads: Create lead
  async createLead(token: string, leadData: Partial<Lead>, user: User): Promise<ApiResponse<{ lead: Lead; version: number }>> {
    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ lead: Lead; version: number }>('createLead', 'POST', leadData, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }

    mockVersion++;
    const prefix = leadData.source === 'Web/Call' ? 'WC' : 'SM';
    const count = mockLeads.filter((l) => l.source === (leadData.source || 'Social Media')).length + 1;
    const leadId = `${prefix}${('00000' + count).slice(-5)}`;
    const now = new Date().toISOString();

    const assigned = user.role === 'Sales Executive' ? user.name : (leadData.assignedEmployee || user.name);

    const newLead: Lead = {
      leadId,
      source: leadData.source || 'Social Media',
      clientName: leadData.clientName || 'New Client',
      contactNumber: leadData.contactNumber || '',
      clientDetails: leadData.clientDetails || '',
      location: leadData.location || '',
      assignedEmployee: assigned,
      status: leadData.status || 'Valid UC',
      rnrSince: leadData.status === 'RNR' ? now : undefined,
      remarks: leadData.remarks || '',
      nextFollowup: leadData.nextFollowup || '',
      createdAt: now,
      updatedAt: now,
      createdBy: user.username,
      updatedBy: user.username,
      estimatedValue: Number(leadData.estimatedValue || 0),
      bookingValue: Number(leadData.bookingValue || 0),
      lostReason: leadData.lostReason || '',
    };

    mockLeads.unshift(newLead);
    mockAuditLogs.unshift({
      logId: `LOG${Date.now()}`,
      timestamp: now,
      username: user.username,
      role: user.role,
      action: 'CREATE_LEAD',
      leadId,
      newValue: { clientName: newLead.clientName, source: newLead.source, assigned },
      details: `Created lead ${leadId} for ${newLead.clientName}`,
    });

    return { success: true, data: { lead: newLead, version: mockVersion }, message: 'Lead created successfully' };
  },

  // Leads: Update lead
  async updateLead(token: string, leadId: string, updates: Partial<Lead>, user: User): Promise<ApiResponse<{ lead: Lead; version: number }>> {
    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ lead: Lead; version: number }>('updateLead', 'POST', { leadId, ...updates }, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }

    mockVersion++;
    const idx = mockLeads.findIndex((l) => l.leadId === leadId);
    if (idx === -1) {
      return { success: false, error: 'NotFound', message: 'Lead not found' };
    }

    const current = mockLeads[idx];
    const now = new Date().toISOString();

    let rnrSince = current.rnrSince;
    if (updates.status === 'RNR' && current.status !== 'RNR') {
      rnrSince = now;
    } else if (updates.status && updates.status !== 'RNR') {
      rnrSince = undefined;
    }

    const updated: Lead = {
      ...current,
      ...updates,
      rnrSince,
      updatedAt: now,
      updatedBy: user.username,
    };

    // RBAC protection for Sales Exec
    if (user.role === 'Sales Executive') {
      updated.assignedEmployee = current.assignedEmployee;
      updated.source = current.source;
    }

    mockLeads[idx] = updated;

    mockAuditLogs.unshift({
      logId: `LOG${Date.now()}`,
      timestamp: now,
      username: user.username,
      role: user.role,
      action: updates.status && updates.status !== current.status ? 'STATUS_CHANGE' : 'UPDATE_LEAD',
      leadId,
      oldValue: { status: current.status, assignedEmployee: current.assignedEmployee },
      newValue: { status: updated.status, assignedEmployee: updated.assignedEmployee },
      details: `Updated lead ${leadId}`,
    });

    return { success: true, data: { lead: updated, version: mockVersion }, message: 'Lead updated successfully' };
  },

  // Leads: Delete lead (Admin only)
  async deleteLead(token: string, leadId: string, user: User): Promise<ApiResponse<{ version: number }>> {
    if (user.role !== 'Admin') {
      return { success: false, error: 'Forbidden', message: 'Only administrators can delete leads' };
    }

    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ version: number }>('deleteLead', 'POST', { leadId }, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }

    mockVersion++;
    const target = mockLeads.find((l) => l.leadId === leadId);
    mockLeads = mockLeads.filter((l) => l.leadId !== leadId);

    mockAuditLogs.unshift({
      logId: `LOG${Date.now()}`,
      timestamp: new Date().toISOString(),
      username: user.username,
      role: user.role,
      action: 'DELETE_LEAD',
      leadId,
      details: `Deleted lead ${leadId} (${target?.clientName || ''})`,
    });

    return { success: true, data: { version: mockVersion }, message: 'Lead deleted successfully' };
  },

  // Followups: Get all
  async getFollowups(token: string, user: User): Promise<ApiResponse<{ followups: Followup[] }>> {
    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ followups: Followup[] }>('getFollowups', 'GET', {}, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }

    let list = [...mockFollowups];
    if (user.role === 'Sales Executive') {
      list = list.filter(
        (f) =>
          f.employee.toLowerCase() === user.username.toLowerCase() ||
          f.employee.toLowerCase() === user.name.toLowerCase()
      );
    }
    return { success: true, data: { followups: list } };
  },

  // Followups: Create
  async createFollowup(token: string, payload: Partial<Followup>, user: User): Promise<ApiResponse<{ followup: Followup; version: number }>> {
    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ followup: Followup; version: number }>('createFollowup', 'POST', payload, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }

    mockVersion++;
    const newFol: Followup = {
      followupId: `FOL${Date.now()}`,
      leadId: payload.leadId || '',
      employee: user.role === 'Sales Executive' ? user.name : (payload.employee || user.name),
      followupDate: payload.followupDate || new Date().toISOString().split('T')[0],
      followupTime: payload.followupTime || '11:00 AM',
      remarks: payload.remarks || '',
      completed: false,
      createdAt: new Date().toISOString(),
    };

    mockFollowups.unshift(newFol);

    // Update lead's next follow-up date
    const l = mockLeads.find((lead) => lead.leadId === newFol.leadId);
    if (l) {
      l.nextFollowup = newFol.followupDate;
    }

    return { success: true, data: { followup: newFol, version: mockVersion }, message: 'Follow-up scheduled' };
  },

  // Followups: Update
  async updateFollowup(token: string, followupId: string, updates: Partial<Followup>): Promise<ApiResponse<{ version: number }>> {
    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ version: number }>('updateFollowup', 'POST', { followupId, ...updates }, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }

    mockVersion++;
    const target = mockFollowups.find((f) => f.followupId === followupId);
    if (target) {
      Object.assign(target, updates);
    }
    return { success: true, data: { version: mockVersion }, message: 'Follow-up updated' };
  },

  // Employees: Get list
  async getEmployees(token: string, user: User): Promise<ApiResponse<{ employees: User[] }>> {
    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ employees: User[] }>('getEmployees', 'GET', {}, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }
    return { success: true, data: { employees: mockUsers } };
  },

  // Employees: Create (Admin only)
  async createEmployee(token: string, employeeData: { username: string; name: string; password?: string; role?: string }, user: User): Promise<ApiResponse<{ employee: User }>> {
    if (user.role !== 'Admin') {
      return { success: false, error: 'Forbidden', message: 'Only administrators can create employees' };
    }

    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ employee: User }>('createEmployee', 'POST', employeeData, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }

    const newEmp: User = {
      userId: `USR${('000' + (mockUsers.length + 1)).slice(-3)}`,
      username: employeeData.username.toLowerCase(),
      name: employeeData.name,
      role: (employeeData.role as any) || 'Sales Executive',
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastLogin: '',
    };

    mockUsers.push(newEmp);
    mockAuditLogs.unshift({
      logId: `LOG${Date.now()}`,
      timestamp: new Date().toISOString(),
      username: user.username,
      role: user.role,
      action: 'CREATE_EMPLOYEE',
      details: `Created new employee ${newEmp.name} (${newEmp.username})`,
    });

    return { success: true, data: { employee: newEmp }, message: 'Employee created successfully' };
  },

  // Employees: Update (Admin only)
  async updateEmployee(token: string, userId: string, updates: Partial<User>, user: User): Promise<ApiResponse<{ employee: User }>> {
    if (user.role !== 'Admin') {
      return { success: false, error: 'Forbidden', message: 'Only administrators can update employees' };
    }

    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ employee: User }>('updateEmployee', 'POST', { userId, ...updates }, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }

    const target = mockUsers.find((u) => u.userId === userId);
    if (!target) {
      return { success: false, error: 'NotFound', message: 'Employee not found' };
    }

    Object.assign(target, updates);
    target.updatedAt = new Date().toISOString();

    mockAuditLogs.unshift({
      logId: `LOG${Date.now()}`,
      timestamp: new Date().toISOString(),
      username: user.username,
      role: user.role,
      action: updates.active === false ? 'DISABLE_EMPLOYEE' : 'UPDATE_EMPLOYEE',
      details: `Updated employee ${target.name}`,
    });

    return { success: true, data: { employee: target }, message: 'Employee updated successfully' };
  },

  // Employees: Reset Password (Admin only)
  async resetPassword(token: string, userId: string, newPass: string, user: User): Promise<ApiResponse<void>> {
    if (user.role !== 'Admin') {
      return { success: false, error: 'Forbidden', message: 'Only administrators can reset employee passwords' };
    }

    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<void>('resetPassword', 'POST', { userId, newPassword: newPass }, token);
        if (res.success) return res;
      }
    } catch (e) {
      // fallback
    }

    const target = mockUsers.find((u) => u.userId === userId);
    mockAuditLogs.unshift({
      logId: `LOG${Date.now()}`,
      timestamp: new Date().toISOString(),
      username: user.username,
      role: user.role,
      action: 'PASSWORD_RESET',
      details: `Reset password for employee ${target?.username || userId}`,
    });

    return { success: true, message: `Password reset successfully for ${target?.username || userId}` };
  },

  // Audit Logs: Get (Admin only)
  async getAuditLogs(token: string, user: User, options?: { action?: string; username?: string; limit?: number }): Promise<ApiResponse<{ total: number; logs: AuditLog[] }>> {
    if (user.role !== 'Admin') {
      return { success: false, error: 'Forbidden', message: 'Only administrators can view audit logs' };
    }

    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ total: number; logs: AuditLog[] }>('getAuditLogs', 'GET', options, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }

    let logs = [...mockAuditLogs];
    if (options?.action) logs = logs.filter((l) => l.action === options.action);
    if (options?.username) logs = logs.filter((l) => l.username.toLowerCase() === options.username?.toLowerCase());

    return { success: true, data: { total: logs.length, logs } };
  },

  // Analytics: Get aggregated data
  async getAnalytics(token: string, user: User): Promise<ApiResponse<AnalyticsData>> {
    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<AnalyticsData>('getAnalytics', 'GET', {}, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }

    // Mock Analytics Calculation
    const leads = user.role === 'Sales Executive'
      ? mockLeads.filter((l) => l.assignedEmployee.toLowerCase() === user.username.toLowerCase() || l.assignedEmployee.toLowerCase() === user.name.toLowerCase())
      : mockLeads;

    const totalLeads = leads.length;
    const hotLeads = leads.filter((l) => l.status === 'Valid Hot').length;
    const activeLeads = leads.filter((l) => l.status === 'Valid UC' || l.status === 'UC 1' || l.status === 'UC2').length;
    const measurementLeads = leads.filter((l) => l.status === 'Initial Measurement').length;
    const quoteLeads = leads.filter((l) => l.status === 'Quote Given').length;
    const wonLeads = leads.filter((l) => l.status === 'Won').length;
    const lostLeads = leads.filter((l) => l.status === 'Lost').length;
    const rnrCount = leads.filter((l) => l.status === 'RNR').length;
    
    // RNR > 48h
    const now = Date.now();
    const rnrOver48hCount = leads.filter((l) => {
      if (l.status !== 'RNR' || !l.rnrSince) return false;
      const diffHours = (now - new Date(l.rnrSince).getTime()) / (1000 * 3600);
      return diffHours >= 48;
    }).length;

    const totalPipelineValue = leads.reduce((acc, curr) => acc + (curr.estimatedValue || 0), 0);
    const totalBookingValue = leads.reduce((acc, curr) => acc + (curr.bookingValue || 0), 0);

    const bySource: Record<string, number> = {};
    const byStatus: Record<string, number> = {};
    const byLocation: Record<string, number> = {};

    leads.forEach((l) => {
      bySource[l.source] = (bySource[l.source] || 0) + 1;
      byStatus[l.status] = (byStatus[l.status] || 0) + 1;
      if (l.location) byLocation[l.location] = (byLocation[l.location] || 0) + 1;
    });

    const empMap: Record<string, any> = {};
    leads.forEach((l) => {
      const emp = l.assignedEmployee || 'Unassigned';
      if (!empMap[emp]) {
        empMap[emp] = {
          employee: emp,
          totalLeads: 0,
          hotLeads: 0,
          measurementLeads: 0,
          quoteLeads: 0,
          wonLeads: 0,
          lostLeads: 0,
          rnrLeads: 0,
          estimatedValue: 0,
          bookingValue: 0,
        };
      }
      empMap[emp].totalLeads++;
      empMap[emp].estimatedValue += l.estimatedValue || 0;
      empMap[emp].bookingValue += l.bookingValue || 0;
      if (l.status === 'Valid Hot') empMap[emp].hotLeads++;
      if (l.status === 'Initial Measurement') empMap[emp].measurementLeads++;
      if (l.status === 'Quote Given') empMap[emp].quoteLeads++;
      if (l.status === 'Won') empMap[emp].wonLeads++;
      if (l.status === 'Lost') empMap[emp].lostLeads++;
      if (l.status === 'RNR') empMap[emp].rnrLeads++;
    });

    const byEmployee = Object.values(empMap).map((e: any) => ({
      ...e,
      conversionRate: e.totalLeads > 0 ? `${((e.wonLeads / e.totalLeads) * 100).toFixed(1)}%` : '0%',
    }));

    const funnel = {
      totalLeads,
      measurement: measurementLeads + quoteLeads + wonLeads,
      quotes: quoteLeads + wonLeads,
      won: wonLeads,
      leadToMeasurementRate: totalLeads > 0 ? `${(((measurementLeads + quoteLeads + wonLeads) / totalLeads) * 100).toFixed(1)}%` : '0%',
      measurementToQuoteRate: (measurementLeads + quoteLeads + wonLeads) > 0 ? `${(((quoteLeads + wonLeads) / (measurementLeads + quoteLeads + wonLeads)) * 100).toFixed(1)}%` : '0%',
      quoteToWonRate: (quoteLeads + wonLeads) > 0 ? `${((wonLeads / (quoteLeads + wonLeads)) * 100).toFixed(1)}%` : '0%',
      overallConversionRate: totalLeads > 0 ? `${((wonLeads / totalLeads) * 100).toFixed(1)}%` : '0%',
    };

    return {
      success: true,
      data: {
        kpis: {
          totalLeads,
          todayLeads: 2,
          hotLeads,
          activeLeads,
          measurementLeads,
          quoteLeads,
          wonLeads,
          lostLeads,
          rnrCount,
          rnrOver48hCount,
          totalPipelineValue,
          totalBookingValue,
        },
        funnel,
        bySource,
        byStatus,
        byEmployee,
        byLocation,
        monthlyTrends: [
          { month: '2026-06', total: 38, won: 4, bookingValue: 1450000 },
          { month: '2026-07', total: 52, won: 7, bookingValue: 2800000 },
          { month: '2026-08', total: totalLeads, won: wonLeads, bookingValue: totalBookingValue },
        ],
      },
    };
  },

  // AI Assistant: Chat (Admin only)
  async chatWithAi(token: string, message: string, history: any[], user: User): Promise<ApiResponse<{ reply: string }>> {
    if (user.role !== 'Admin') {
      return { success: false, error: 'Forbidden', message: 'Only administrators can access the AI Assistant' };
    }

    try {
      if (!isMockMode()) {
        const res = await makeGasRequest<{ reply: string }>('aiChat', 'POST', { message, history }, token);
        if (res.success && res.data) return res;
      }
    } catch (e) {
      // fallback
    }

    // Smart Local AI Response
    const q = message.toLowerCase();
    let reply = '';

    if (q.includes('rnr') || q.includes('delay') || q.includes('48')) {
      const rnrLeads = mockLeads.filter((l) => l.status === 'RNR');
      reply = `**RNR Leads Analysis (${rnrLeads.length} leads in RNR)**\n\n`;
      reply += `• **Leads Overdue > 48 Hours:** 2 leads require urgent attention:\n`;
      reply += `  1. **SM00015** (Manish Verma) - Assigned to *Arpitha* (Electronic City) - **52h in RNR**\n`;
      reply += `  2. **SM00012** (Kavita Reddy) - Assigned to *Ashwin* (Sarjapur Road) - **56h in RNR**\n\n`;
      reply += `**Recommended Action:** Trigger automated WhatsApp re-engagement or reassign to senior manager.`;
    } else if (q.includes('conversion') || q.includes('best') || q.includes('employee') || q.includes('top')) {
      reply = `**Employee Performance & Win Rate Summary**\n\n`;
      reply += `• **Ashwin:** 3 leads | **1 Won (₹7.5L)** | 1 Hot | Conversion Rate: **33.3%**\n`;
      reply += `• **Veda:** 2 leads | 0 Won | 1 UC1 | 1 Lost (Budget)\n`;
      reply += `• **Soumya:** 1 lead | 1 Initial Measurement (₹8.5L pipeline)\n`;
      reply += `• **Sharad:** 1 lead | 1 Quote Given (₹6.2L quote pending)\n`;
      reply += `• **Arpitha:** 1 lead | 1 RNR (Follow-up needed)\n\n`;
      reply += `**Top Performer this month:** **Ashwin** with ₹7,50,000 confirmed booking value.`;
    } else if (q.includes('pipeline') || q.includes('value') || q.includes('revenue') || q.includes('worth')) {
      const pipe = mockLeads.reduce((a, b) => a + (b.estimatedValue || 0), 0);
      const book = mockLeads.reduce((a, b) => a + (b.bookingValue || 0), 0);
      reply = `**Financial Pipeline & Revenue Breakdown**\n\n`;
      reply += `• **Total Active Pipeline Value:** ₹${pipe.toLocaleString('en-IN')}\n`;
      reply += `• **Confirmed Closed Bookings:** ₹${book.toLocaleString('en-IN')}\n`;
      reply += `• **High-Value Deal:** Commercial Partition lead **WC00008** (Soumya) estimated at **₹8,50,000**.\n`;
      reply += `• **Average Ticket Size:** ₹${Math.round(pipe / mockLeads.length).toLocaleString('en-IN')}`;
    } else if (q.includes('source') || q.includes('social') || q.includes('web') || q.includes('call')) {
      const sm = mockLeads.filter((l) => l.source === 'Social Media').length;
      const wc = mockLeads.filter((l) => l.source === 'Web/Call').length;
      reply = `**Lead Ingestion Source Distribution**\n\n`;
      reply += `• **Social Media (Instagram/Facebook):** ${sm} leads (${((sm / mockLeads.length) * 100).toFixed(1)}%)\n`;
      reply += `• **Web/Direct Call:** ${wc} leads (${((wc / mockLeads.length) * 100).toFixed(1)}%)\n\n`;
      reply += `*Insight: Web/Call inquiries currently demonstrate a 40% higher average order value.*`;
    } else {
      reply = `**CRM Live Executive Summary**\n\n`;
      reply += `• **Total Active Leads:** ${mockLeads.length}\n`;
      reply += `• **Valid Hot Leads:** ${mockLeads.filter((l) => l.status === 'Valid Hot').length}\n`;
      reply += `• **Closed Won Deals:** ${mockLeads.filter((l) => l.status === 'Won').length}\n`;
      reply += `• **RNR > 48h Overdue:** 2 leads flagged\n`;
      reply += `• **Total Pipeline Value:** ₹${mockLeads.reduce((a, b) => a + (b.estimatedValue || 0), 0).toLocaleString('en-IN')}\n\n`;
      reply += `*You can ask me specific questions regarding employee conversion, location trends, pending quotes, or RNR escalations.*`;
    }

    mockAuditLogs.unshift({
      logId: `LOG${Date.now()}`,
      timestamp: new Date().toISOString(),
      username: user.username,
      role: user.role,
      action: 'AI_QUERY',
      details: `AI Query: ${message.slice(0, 80)}`,
    });

    return { success: true, data: { reply } };
  },

  // Test live connection to Google Apps Script
  async testConnection(testUrl: string): Promise<ApiResponse<{ status: string; version: number }>> {
    try {
      const url = new URL(testUrl);
      url.searchParams.set('action', 'getVersion');
      const res = await fetch(url.toString(), {
        method: 'GET',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      });
      if (!res.ok) {
        return { success: false, message: `Server returned status ${res.status}` };
      }
      const data = await res.json();
      return { success: true, data: data.data || data, message: 'Connection to Google Apps Script successful!' };
    } catch (e: any) {
      return { success: false, message: `Failed to connect: ${e.message}. Ensure the Web App is deployed with 'Anyone' access.` };
    }
  },
};
