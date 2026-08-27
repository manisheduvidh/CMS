/**
 * Real-Time Multi-Device CRM Lead Management
 * AddFollowupModal.tsx - Modal Form for Scheduling Follow-ups
 */

import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Lead, User } from '../../types/crm';
import { CalendarPlus } from 'lucide-react';

interface AddFollowupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<boolean>;
  leads: Lead[];
  employees: User[];
  isAdmin: boolean;
  initialLeadId?: string;
}

export const AddFollowupModal: React.FC<AddFollowupModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  leads,
  employees,
  isAdmin,
  initialLeadId,
}) => {
  const [leadId, setLeadId] = useState(initialLeadId || (leads[0]?.leadId || ''));
  const [employee, setEmployee] = useState(employees[0]?.name || '');
  const [followupDate, setFollowupDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [followupTime, setFollowupTime] = useState('11:00 AM');
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadId) return;

    setIsSubmitting(true);
    const success = await onSubmit({
      leadId,
      employee,
      followupDate,
      followupTime,
      remarks: remarks.trim(),
    });

    setIsSubmitting(false);
    if (success) {
      setRemarks('');
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Schedule Follow-up"
      subtitle="Creates a follow-up task and updates the lead's next follow-up date"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Select Lead */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Select Lead <span className="text-red-500">*</span>
          </label>
          <select
            value={leadId}
            onChange={(e) => setLeadId(e.target.value)}
            className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
          >
            {leads.map((l) => (
              <option key={l.leadId} value={l.leadId}>
                {l.leadId} — {l.clientName} ({l.status})
              </option>
            ))}
          </select>
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              value={followupDate}
              onChange={(e) => setFollowupDate(e.target.value)}
              className="w-full text-sm px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Time
            </label>
            <input
              type="text"
              placeholder="e.g. 11:30 AM"
              value={followupTime}
              onChange={(e) => setFollowupTime(e.target.value)}
              className="w-full text-sm px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Assigned Executive (Admin only) */}
        {isAdmin && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Assigned Executive
            </label>
            <select
              value={employee}
              onChange={(e) => setEmployee(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
            >
              {employees.map((emp) => (
                <option key={emp.userId || emp.username} value={emp.name || emp.username}>
                  {emp.name || emp.username}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Remarks */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Follow-up Goal / Notes
          </label>
          <textarea
            rows={2}
            placeholder="e.g. Confirm site visit measurement drawings / Negotiate quotation"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full text-sm px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting} leftIcon={<CalendarPlus className="w-4 h-4" />}>
            Schedule Task
          </Button>
        </div>
      </form>
    </Modal>
  );
};
