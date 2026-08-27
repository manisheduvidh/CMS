/**
 * Real-Time Multi-Device CRM Lead Management
 * crm.ts - TypeScript Domain Types & Interfaces
 */

export type LeadStatus =
  | 'Valid Hot'
  | 'Valid UC'
  | 'UC 1'
  | 'UC2'
  | 'Initial Measurement'
  | 'Quote Given'
  | 'Won'
  | 'Lost'
  | 'RNR';

export type LeadSource = 'Social Media' | 'Web/Call';

export type UserRole = 'Admin' | 'Sales Executive';

export interface Lead {
  leadId: string;
  source: LeadSource;
  clientName: string;
  contactNumber: string;
  clientDetails: string;
  location: string;
  assignedEmployee: string;
  status: LeadStatus;
  rnrSince?: string;
  remarks: string;
  nextFollowup: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
  estimatedValue: number;
  bookingValue: number;
  lostReason?: string;
}

export interface User {
  userId: string;
  username: string;
  name: string;
  role: UserRole;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
  lastLogin?: string;
}

export interface Followup {
  followupId: string;
  leadId: string;
  employee: string;
  followupDate: string;
  followupTime: string;
  remarks: string;
  completed: boolean;
  createdAt: string;
}

export interface AuditLog {
  logId: string;
  timestamp: string;
  username: string;
  role: string;
  action: string;
  leadId?: string;
  oldValue?: any;
  newValue?: any;
  sessionId?: string;
  details: string;
}

export interface EmployeeKpi {
  employee: string;
  totalLeads: number;
  hotLeads: number;
  measurementLeads: number;
  quoteLeads: number;
  wonLeads: number;
  lostLeads: number;
  rnrLeads: number;
  estimatedValue: number;
  bookingValue: number;
  conversionRate: string;
}

export interface AnalyticsData {
  kpis: {
    totalLeads: number;
    todayLeads: number;
    hotLeads: number;
    activeLeads: number;
    measurementLeads: number;
    quoteLeads: number;
    wonLeads: number;
    lostLeads: number;
    rnrCount: number;
    rnrOver48hCount: number;
    totalPipelineValue: number;
    totalBookingValue: number;
  };
  funnel: {
    totalLeads: number;
    measurement: number;
    quotes: number;
    won: number;
    leadToMeasurementRate: string;
    measurementToQuoteRate: string;
    quoteToWonRate: string;
    overallConversionRate: string;
  };
  bySource: Record<string, number>;
  byStatus: Record<string, number>;
  byEmployee: EmployeeKpi[];
  byLocation: Record<string, number>;
  monthlyTrends: Array<{
    month: string;
    total: number;
    won: number;
    bookingValue: number;
  }>;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export type SyncStatus = 'live' | 'syncing' | 'delayed' | 'offline';

export interface LeadFilterState {
  search: string;
  source: string;
  status: string;
  assignedEmployee: string;
  dateRange: 'all' | 'today' | '7days' | '30days' | 'custom';
  customStartDate?: string;
  customEndDate?: string;
  rnrOver48Only: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isStreaming?: boolean;
}
