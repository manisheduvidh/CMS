/**
 * Real-Time Multi-Device CRM Lead Management
 * LeadsView.tsx - Master Leads View with Hybrid Desktop Spreadsheet / Mobile Touch Cards
 */

import React, { useState } from 'react';
import { useCrmData } from '../../contexts/CrmDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Lead, LeadFilterState, LeadStatus } from '../../types/crm';
import { LeadFilters } from './LeadFilters';
import { LeadTable } from './LeadTable';
import { LeadCard } from './LeadCard';
import { EditLeadModal } from './EditLeadModal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { exportLeadsToExcel } from '../../services/exportExcel';
import { exportLeadsToPdf } from '../../services/exportPdf';
import { isToday } from '../../utils/dateUtils';
import { Plus } from 'lucide-react';
import { Button } from '../common/Button';

interface LeadsViewProps {
  initialFilterRnr48?: boolean;
  onOpenAddLead: () => void;
}

export const LeadsView: React.FC<LeadsViewProps> = ({
  initialFilterRnr48 = false,
  onOpenAddLead,
}) => {
  const { leads, employees, updateLead, deleteLead } = useCrmData();
  const { user, isAdmin } = useAuth();

  const [filters, setFilters] = useState<LeadFilterState>({
    search: '',
    source: '',
    status: '',
    assignedEmployee: '',
    dateRange: 'all',
    rnrOver48Only: initialFilterRnr48,
  });

  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [deletingLeadId, setDeletingLeadId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Count RNR > 48h
  const now = Date.now();
  const rnrOver48Count = leads.filter((l) => {
    if (l.status !== 'RNR' || !l.rnrSince) return false;
    const diffHours = (now - new Date(l.rnrSince).getTime()) / (1000 * 3600);
    return diffHours >= 48;
  }).length;

  // Filter Leads
  const filteredLeads = leads.filter((lead) => {
    // Search
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      const matchClient = lead.clientName?.toLowerCase().includes(q);
      const matchPhone = lead.contactNumber?.toLowerCase().includes(q);
      const matchLoc = lead.location?.toLowerCase().includes(q);
      const matchId = lead.leadId?.toLowerCase().includes(q);
      const matchRem = lead.remarks?.toLowerCase().includes(q);
      if (!matchClient && !matchPhone && !matchLoc && !matchId && !matchRem) {
        return false;
      }
    }

    // Source
    if (filters.source && lead.source !== filters.source) return false;

    // Status
    if (filters.status && lead.status !== filters.status) return false;

    // Assigned Employee
    if (filters.assignedEmployee && lead.assignedEmployee !== filters.assignedEmployee) return false;

    // RNR > 48h flag
    if (filters.rnrOver48Only) {
      if (lead.status !== 'RNR' || !lead.rnrSince) return false;
      const diffHours = (now - new Date(lead.rnrSince).getTime()) / (1000 * 3600);
      if (diffHours < 48) return false;
    }

    // Date Range
    if (filters.dateRange === 'today') {
      if (!isToday(lead.createdAt)) return false;
    } else if (filters.dateRange === '7days') {
      const diffDays = (now - new Date(lead.createdAt).getTime()) / (1000 * 3600 * 24);
      if (diffDays > 7) return false;
    } else if (filters.dateRange === '30days') {
      const diffDays = (now - new Date(lead.createdAt).getTime()) / (1000 * 3600 * 24);
      if (diffDays > 30) return false;
    }

    return true;
  });

  const handleResetFilters = () => {
    setFilters({
      search: '',
      source: '',
      status: '',
      assignedEmployee: '',
      dateRange: 'all',
      rnrOver48Only: false,
    });
  };

  const handleUpdateStatus = (leadId: string, status: LeadStatus) => {
    updateLead(leadId, { status });
  };

  const handleUpdateRemarks = (leadId: string, remarks: string) => {
    updateLead(leadId, { remarks });
  };

  const handleConfirmDelete = async () => {
    if (!deletingLeadId) return;
    setIsDeleting(true);
    await deleteLead(deletingLeadId);
    setIsDeleting(false);
    setDeletingLeadId(null);
  };

  const handleExportExcel = () => {
    exportLeadsToExcel(filteredLeads);
  };

  const handleExportPdf = () => {
    let label = 'All Leads';
    if (filters.rnrOver48Only) label = 'RNR > 48h Alert Leads';
    else if (filters.status) label = `Status: ${filters.status}`;
    else if (filters.source) label = `Source: ${filters.source}`;
    exportLeadsToPdf(filteredLeads, label);
  };

  return (
    <div className="space-y-4">
      {/* Search and Multi-Filter Header */}
      <LeadFilters
        filters={filters}
        onFilterChange={setFilters}
        onResetFilters={handleResetFilters}
        employees={employees}
        isAdmin={isAdmin}
        totalFound={filteredLeads.length}
        rnrOver48Count={rnrOver48Count}
        onExportExcel={handleExportExcel}
        onExportPdf={handleExportPdf}
      />

      {/* Desktop Spreadsheet Table View (Hidden on Mobile) */}
      <div className="hidden md:block">
        <LeadTable
          leads={filteredLeads}
          onEditLead={(lead) => setEditingLead(lead)}
          onDeleteLead={(id) => setDeletingLeadId(id)}
          onUpdateStatus={handleUpdateStatus}
          onUpdateRemarks={handleUpdateRemarks}
          isAdmin={isAdmin}
          currentUsername={user?.username || ''}
        />
      </div>

      {/* Mobile Touch Cards Layout (Visible only on Mobile) */}
      <div className="md:hidden space-y-3 pb-16">
        {filteredLeads.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-sm">
            No leads match current filters.
          </div>
        ) : (
          filteredLeads.map((lead) => (
            <LeadCard
              key={lead.leadId}
              lead={lead}
              onEditLead={(l) => setEditingLead(l)}
              onDeleteLead={(id) => setDeletingLeadId(id)}
              onUpdateStatus={handleUpdateStatus}
              isAdmin={isAdmin}
            />
          ))
        )}
      </div>

      {/* Edit Lead Modal */}
      <EditLeadModal
        isOpen={!!editingLead}
        onClose={() => setEditingLead(null)}
        lead={editingLead}
        onSubmit={updateLead}
        employees={employees}
        isAdmin={isAdmin}
      />

      {/* Delete Confirmation Dialog (Admin Only) */}
      <ConfirmDialog
        isOpen={!!deletingLeadId}
        onClose={() => setDeletingLeadId(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Lead"
        message={`Are you sure you want to delete lead ${deletingLeadId}? This will remove the row from Google Sheets and write an audit log.`}
        confirmText="Delete Lead"
        isDangerous={true}
        isLoading={isDeleting}
      />
    </div>
  );
};
