/**
 * Real-Time Multi-Device CRM Lead Management
 * EditLeadModal.tsx - Modal Form for Editing Existing CRM Leads
 */

import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Lead, LeadSource, LeadStatus, User } from '../../types/crm';
import { formatDate } from '../../utils/dateUtils';
import { Save, CheckCircle2, XCircle } from 'lucide-react';

interface EditLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
  onSubmit: (leadId: string, updates: Partial<Lead>) => Promise<boolean>;
  employees: User[];
  isAdmin: boolean;
}

const ALL_STATUSES: LeadStatus[] = [
  'Valid Hot',
  'Valid UC',
  'UC 1',
  'UC2',
  'Initial Measurement',
  'Quote Given',
  'Won',
  'Lost',
  'RNR',
];

const ALL_SOURCES: LeadSource[] = ['Social Media', 'Web/Call'];

export const EditLeadModal: React.FC<EditLeadModalProps> = ({
  isOpen,
  onClose,
  lead,
  onSubmit,
  employees,
  isAdmin,
}) => {
  const [clientName, setClientName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [clientDetails, setClientDetails] = useState('');
  const [location, setLocation] = useState('');
  const [source, setSource] = useState<LeadSource>('Social Media');
  const [assignedEmployee, setAssignedEmployee] = useState('');
  const [status, setStatus] = useState<LeadStatus>('Valid UC');
  const [remarks, setRemarks] = useState('');
  const [nextFollowup, setNextFollowup] = useState('');
  const [estimatedValue, setEstimatedValue] = useState<number | ''>('');
  const [bookingValue, setBookingValue] = useState<number | ''>('');
  const [lostReason, setLostReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (lead) {
      setClientName(lead.clientName || '');
      setContactNumber(lead.contactNumber || '');
      setClientDetails(lead.clientDetails || '');
      setLocation(lead.location || '');
      setSource(lead.source || 'Social Media');
      setAssignedEmployee(lead.assignedEmployee || '');
      setStatus(lead.status || 'Valid UC');
      setRemarks(lead.remarks || '');
      setNextFollowup(lead.nextFollowup ? lead.nextFollowup.split('T')[0] : '');
      setEstimatedValue(lead.estimatedValue || '');
      setBookingValue(lead.bookingValue || '');
      setLostReason(lead.lostReason || '');
    }
  }, [lead]);

  if (!lead) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const updates: Partial<Lead> = {
      clientName: clientName.trim(),
      contactNumber: contactNumber.trim(),
      clientDetails: clientDetails.trim(),
      location: location.trim(),
      status,
      remarks: remarks.trim(),
      nextFollowup,
      estimatedValue: estimatedValue !== '' ? Number(estimatedValue) : 0,
      bookingValue: bookingValue !== '' ? Number(bookingValue) : 0,
      lostReason: lostReason.trim(),
    };

    if (isAdmin) {
      updates.source = source;
      updates.assignedEmployee = assignedEmployee;
    }

    const success = await onSubmit(lead.leadId, updates);
    setIsSubmitting(false);
    if (success) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Edit Lead — ${lead.leadId}`}
      subtitle={`Created by ${lead.createdBy} on ${formatDate(lead.createdAt)}`}
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Source & Assigned Employee (Admin Only) */}
        {isAdmin && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-brand-50/50 dark:bg-brand-950/30 p-3 rounded-xl border border-brand-100 dark:border-brand-900/50">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-800 dark:text-brand-300 mb-1">
                Lead Source (Admin)
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as LeadSource)}
                className="w-full text-xs font-semibold px-3 py-2 bg-white dark:bg-slate-800 border border-brand-300 dark:border-brand-700 rounded-lg focus:outline-none"
              >
                {ALL_SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-800 dark:text-brand-300 mb-1">
                Reassign Employee (Admin)
              </label>
              <select
                value={assignedEmployee}
                onChange={(e) => setAssignedEmployee(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 bg-white dark:bg-slate-800 border border-brand-300 dark:border-brand-700 rounded-lg focus:outline-none"
              >
                {employees.map((emp) => (
                  <option key={emp.userId || emp.username} value={emp.name || emp.username}>
                    {emp.name || emp.username}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Client Name & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Client Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Contact Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 font-mono"
            />
          </div>
        </div>

        {/* Details & Location */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Client Requirements / Details
            </label>
            <textarea
              rows={2}
              value={clientDetails}
              onChange={(e) => setClientDetails(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Status, Next Follow-up & Values */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Lead Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as LeadStatus)}
              className="w-full text-sm px-3 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 font-semibold"
            >
              {ALL_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Next Follow-up Date
            </label>
            <input
              type="date"
              value={nextFollowup}
              onChange={(e) => setNextFollowup(e.target.value)}
              className="w-full text-sm px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Estimated Pipeline (₹)
            </label>
            <input
              type="number"
              value={estimatedValue}
              onChange={(e) => setEstimatedValue(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 font-mono"
            />
          </div>
        </div>

        {/* Won Stage: Booking Value Highlight */}
        {status === 'Won' && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 space-y-1.5">
            <label className="block text-xs font-bold text-emerald-800 dark:text-emerald-300">
              Confirmed Booking Value (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              placeholder="e.g. 750000"
              value={bookingValue}
              onChange={(e) => setBookingValue(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full text-sm px-3.5 py-2 bg-white dark:bg-slate-800 border border-emerald-500 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-900 dark:text-slate-100 font-mono font-bold"
            />
          </div>
        )}

        {/* Lost Stage: Lost Reason */}
        {status === 'Lost' && (
          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Lost Reason / Analysis
            </label>
            <input
              type="text"
              placeholder="e.g. Went with local carpenter / Pricing constraints"
              value={lostReason}
              onChange={(e) => setLostReason(e.target.value)}
              className="w-full text-sm px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none text-slate-900 dark:text-slate-100"
            />
          </div>
        )}

        {/* Remarks */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Remarks & Update Notes
          </label>
          <textarea
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 resize-none"
          />
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[11px] text-slate-400">
            Last updated: {formatDate(lead.updatedAt)} by {lead.updatedBy}
          </span>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting} leftIcon={<Save className="w-4 h-4" />}>
              Save Changes
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
