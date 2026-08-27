/**
 * Real-Time Multi-Device CRM Lead Management
 * AddLeadModal.tsx - Modal Form for Creating New CRM Leads
 */

import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { LeadSource, LeadStatus, User } from '../../types/crm';
import { PlusCircle, Sparkles } from 'lucide-react';

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (leadData: any) => Promise<boolean>;
  employees: User[];
  isAdmin: boolean;
  currentUsername: string;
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

export const AddLeadModal: React.FC<AddLeadModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  employees,
  isAdmin,
  currentUsername,
}) => {
  const [source, setSource] = useState<LeadSource>('Social Media');
  const [clientName, setClientName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [clientDetails, setClientDetails] = useState('');
  const [location, setLocation] = useState('');
  const [assignedEmployee, setAssignedEmployee] = useState(
    isAdmin ? (employees[0]?.name || 'Ashwin') : currentUsername
  );
  const [status, setStatus] = useState<LeadStatus>('Valid UC');
  const [remarks, setRemarks] = useState('');
  const [nextFollowup, setNextFollowup] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [estimatedValue, setEstimatedValue] = useState<number | ''>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!clientName.trim()) {
      newErrors.clientName = 'Client Name is required';
    }
    if (!contactNumber.trim()) {
      newErrors.contactNumber = 'Contact Number is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    const success = await onSubmit({
      source,
      clientName: clientName.trim(),
      contactNumber: contactNumber.trim(),
      clientDetails: clientDetails.trim(),
      location: location.trim(),
      assignedEmployee: isAdmin ? assignedEmployee : currentUsername,
      status,
      remarks: remarks.trim(),
      nextFollowup,
      estimatedValue: estimatedValue ? Number(estimatedValue) : 0,
      bookingValue: 0,
    });

    setIsSubmitting(false);
    if (success) {
      // Reset form
      setClientName('');
      setContactNumber('');
      setClientDetails('');
      setLocation('');
      setRemarks('');
      setEstimatedValue('');
      setErrors({});
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New CRM Lead"
      subtitle="Lead ID and timestamps will be automatically assigned with atomic LockService"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Source Selector */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Lead Source <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSource('Social Media')}
              className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                source === 'Social Media'
                  ? 'bg-pink-50 text-pink-700 border-pink-500 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-500 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>Social Media (SM0000X)</span>
            </button>

            <button
              type="button"
              onClick={() => setSource('Web/Call')}
              className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                source === 'Web/Call'
                  ? 'bg-cyan-50 text-cyan-700 border-cyan-500 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-500 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>Web / Direct Call (WC0000X)</span>
            </button>
          </div>
        </div>

        {/* Client Name & Contact Number */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Client Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Rajesh Kumar"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
            />
            {errors.clientName && <p className="text-[11px] text-red-500 mt-1">{errors.clientName}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Contact Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              placeholder="e.g. +91 98450 12345"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 font-mono"
            />
            {errors.contactNumber && <p className="text-[11px] text-red-500 mt-1">{errors.contactNumber}</p>}
          </div>
        </div>

        {/* Client Requirements / Details */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Client Requirements & Specs
          </label>
          <textarea
            rows={2}
            placeholder="e.g. 3 BHK Villa — 6 sliding acoustic windows, 2 sliding balcony doors in anthracite grey"
            value={clientDetails}
            onChange={(e) => setClientDetails(e.target.value)}
            className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 resize-none"
          />
        </div>

        {/* Location & Assigned Employee */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Location / Project Area
            </label>
            <input
              type="text"
              placeholder="e.g. Whitefield, Bengaluru"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Assigned Executive
            </label>
            {isAdmin ? (
              <select
                value={assignedEmployee}
                onChange={(e) => setAssignedEmployee(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
              >
                {employees.map((emp) => (
                  <option key={emp.userId || emp.username} value={emp.name || emp.username}>
                    {emp.name || emp.username}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                disabled
                value={currentUsername}
                className="w-full text-sm px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 cursor-not-allowed font-medium"
              />
            )}
          </div>
        </div>

        {/* Initial Status, Next Follow-up & Estimated Value */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Initial Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as LeadStatus)}
              className="w-full text-sm px-3 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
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
              Estimated Value (₹)
            </label>
            <input
              type="number"
              placeholder="e.g. 450000"
              value={estimatedValue}
              onChange={(e) => setEstimatedValue(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 font-mono"
            />
          </div>
        </div>

        {/* Remarks */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Initial Remarks / Notes
          </label>
          <textarea
            rows={2}
            placeholder="e.g. Discussed on call, requested catalog and site visit confirmation"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 resize-none"
          />
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting} leftIcon={<PlusCircle className="w-4 h-4" />}>
            Create Lead
          </Button>
        </div>
      </form>
    </Modal>
  );
};
