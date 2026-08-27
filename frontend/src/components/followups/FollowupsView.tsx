/**
 * Real-Time Multi-Device CRM Lead Management
 * FollowupsView.tsx - Follow-up Task Board with Priority Tabs & 1-Tap Actions
 */

import React, { useState } from 'react';
import { useCrmData } from '../../contexts/CrmDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../common/Button';
import { AddFollowupModal } from './AddFollowupModal';
import { formatDate, isToday, isOverdue } from '../../utils/dateUtils';
import { getTelUrl, getWhatsAppUrl } from '../../utils/phoneUtils';
import {
  CalendarClock,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  Phone,
  MessageSquare,
  MapPin,
  User,
} from 'lucide-react';

export const FollowupsView: React.FC = () => {
  const { followups, leads, employees, createFollowup, updateFollowup } = useCrmData();
  const { isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<'today' | 'overdue' | 'upcoming' | 'completed'>('today');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Filter categorization
  const todayList = followups.filter((f) => !f.completed && isToday(f.followupDate));
  const overdueList = followups.filter((f) => !f.completed && isOverdue(f.followupDate));
  const upcomingList = followups.filter((f) => !f.completed && !isToday(f.followupDate) && !isOverdue(f.followupDate));
  const completedList = followups.filter((f) => f.completed);

  let displayList = todayList;
  if (activeTab === 'overdue') displayList = overdueList;
  if (activeTab === 'upcoming') displayList = upcomingList;
  if (activeTab === 'completed') displayList = completedList;

  const handleToggleComplete = (followupId: string, currentCompleted: boolean) => {
    updateFollowup(followupId, { completed: !currentCompleted });
  };

  return (
    <div className="space-y-6">
      {/* Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <CalendarClock className="w-6 h-6 text-brand-600 dark:text-brand-400" />
            <span>Follow-up Management</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Never miss a client callback or measurement site visit
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Schedule Follow-up
        </Button>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Today's Follow-ups */}
        <div
          onClick={() => setActiveTab('today')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activeTab === 'today'
              ? 'bg-brand-50/80 border-brand-300 dark:bg-brand-950/40 dark:border-brand-700 shadow-xs'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-brand-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">
              Today's Follow-ups
            </span>
            <Clock className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {todayList.length}
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">Scheduled for action today</p>
        </div>

        {/* Overdue Follow-ups */}
        <div
          onClick={() => setActiveTab('overdue')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activeTab === 'overdue'
              ? 'bg-red-50/80 border-red-300 dark:bg-red-950/40 dark:border-red-700 shadow-xs'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-red-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-300">
              Overdue Tasks
            </span>
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
          </div>
          <div className="text-2xl font-extrabold text-red-600 dark:text-red-400 mt-2">
            {overdueList.length}
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">Requires immediate attention</p>
        </div>

        {/* Upcoming Follow-ups */}
        <div
          onClick={() => setActiveTab('upcoming')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activeTab === 'upcoming'
              ? 'bg-purple-50/80 border-purple-300 dark:bg-purple-950/40 dark:border-purple-700 shadow-xs'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-purple-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
              Upcoming
            </span>
            <CalendarClock className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {upcomingList.length}
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">Scheduled for upcoming days</p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('today')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'today'
              ? 'bg-brand-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Today ({todayList.length})
        </button>

        <button
          onClick={() => setActiveTab('overdue')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'overdue'
              ? 'bg-red-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Overdue ({overdueList.length})
        </button>

        <button
          onClick={() => setActiveTab('upcoming')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'upcoming'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Upcoming ({upcomingList.length})
        </button>

        <button
          onClick={() => setActiveTab('completed')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'completed'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Completed ({completedList.length})
        </button>
      </div>

      {/* Follow-up Tasks List */}
      <div className="space-y-3">
        {displayList.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-80" />
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">All clear in this section!</h4>
            <p className="text-xs text-slate-400 mt-1">No follow-ups pending right now.</p>
          </div>
        ) : (
          displayList.map((f) => {
            const lead = leads.find((l) => l.leadId === f.leadId);
            const telUrl = lead ? getTelUrl(lead.contactNumber) : '#';
            const waUrl = lead ? getWhatsAppUrl(lead.contactNumber, lead.clientName, f.employee) : '#';

            return (
              <div
                key={f.followupId}
                className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl border transition-all gap-3 ${
                  f.completed
                    ? 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
                    : isOverdue(f.followupDate)
                    ? 'bg-red-50/40 dark:bg-red-950/20 border-red-200 dark:border-red-800'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                {/* Left: Checkbox, Lead details & Remarks */}
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleToggleComplete(f.followupId, f.completed)}
                    className="mt-0.5 p-1 text-slate-400 hover:text-emerald-600 transition-colors"
                  >
                    <CheckCircle2
                      className={`w-5 h-5 ${
                        f.completed ? 'text-emerald-500 fill-emerald-500/20' : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-xs text-brand-600 dark:text-brand-400">
                        {f.leadId}
                      </span>
                      <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                        {lead?.clientName || 'Client'}
                      </span>
                      {lead?.location && (
                        <span className="flex items-center gap-0.5 text-xs text-slate-400">
                          <MapPin className="w-3 h-3" />
                          {lead.location}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {f.remarks || 'No notes specified.'}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-2">
                      <span className="flex items-center gap-1 font-mono font-semibold text-slate-600 dark:text-slate-300">
                        <Clock className="w-3 h-3" /> {formatDate(f.followupDate)} at {f.followupTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" /> {f.employee}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: 1-Tap Quick Action Buttons */}
                {lead && (
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <a
                      href={telUrl}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call</span>
                    </a>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold shadow-xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add Follow-up Modal */}
      <AddFollowupModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={createFollowup}
        leads={leads}
        employees={employees}
        isAdmin={isAdmin}
      />
    </div>
  );
};
