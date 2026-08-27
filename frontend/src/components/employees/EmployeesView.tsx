/**
 * Real-Time Multi-Device CRM Lead Management
 * EmployeesView.tsx - Admin Employee Directory, Role Management & Password Reset
 */

import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCrmData } from '../../contexts/CrmDataContext';
import { useToast } from '../../contexts/ToastContext';
import { api } from '../../services/api';
import { User, UserRole } from '../../types/crm';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { formatDate } from '../../utils/dateUtils';
import {
  Users,
  UserPlus,
  KeyRound,
  ShieldCheck,
  UserCheck,
  CheckCircle2,
  XCircle,
  Lock,
} from 'lucide-react';

export const EmployeesView: React.FC = () => {
  const { user: currentUser, token, isAdmin } = useAuth();
  const { employees, refreshAll } = useCrmData();
  const { showToast } = useToast();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Add form state
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newPassword, setNewPassword] = useState('password123');
  const [newRole, setNewRole] = useState<UserRole>('Sales Executive');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset password state
  const [resetPassValue, setResetPassValue] = useState('password123');

  if (!isAdmin) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
        <ShieldCheck className="w-12 h-12 text-red-500 mx-auto mb-2" />
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Access Restricted</h3>
        <p className="text-xs text-slate-500 mt-1">
          Employee management is restricted to Administrators only.
        </p>
      </div>
    );
  }

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !currentUser) return;
    if (!newUsername.trim() || !newName.trim()) {
      showToast('Username and Name are required', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.createEmployee(
        token,
        {
          username: newUsername.trim().toLowerCase(),
          name: newName.trim(),
          password: newPassword,
          role: newRole,
        },
        currentUser
      );

      if (res.success) {
        showToast(`Employee ${newName} created successfully!`, 'success');
        setNewUsername('');
        setNewName('');
        setNewPassword('password123');
        setIsAddModalOpen(false);
        refreshAll();
      } else {
        showToast(res.message || 'Failed to create employee', 'error');
      }
    } catch (e: any) {
      showToast(e.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (targetUser: User) => {
    if (!token || !currentUser) return;
    const newActiveState = !targetUser.active;

    try {
      const res = await api.updateEmployee(
        token,
        targetUser.userId,
        { active: newActiveState },
        currentUser
      );
      if (res.success) {
        showToast(
          `Employee ${targetUser.name} is now ${newActiveState ? 'Active' : 'Disabled'}`,
          'info'
        );
        refreshAll();
      }
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !currentUser || !selectedUser) return;

    setIsSubmitting(true);
    try {
      const res = await api.resetPassword(token, selectedUser.userId, resetPassValue, currentUser);
      if (res.success) {
        showToast(res.message || 'Password reset successfully', 'success');
        setIsResetModalOpen(false);
        setSelectedUser(null);
      } else {
        showToast(res.message || 'Failed to reset password', 'error');
      }
    } catch (e: any) {
      showToast(e.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Users className="w-6 h-6 text-brand-600 dark:text-brand-400" />
            <span>Employee & User Directory</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage sales executives, access credentials, and role-based permissions
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<UserPlus className="w-4 h-4" />}
        >
          Add Employee
        </Button>
      </div>

      {/* Directory Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">User ID</th>
                <th className="py-3 px-4">Name & Username</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Last Login</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {employees.map((emp) => (
                <tr
                  key={emp.userId || emp.username}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  {/* User ID */}
                  <td className="py-3 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                    {emp.userId || 'USR000'}
                  </td>

                  {/* Name & Username */}
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900 dark:text-slate-100">{emp.name}</div>
                    <div className="text-[11px] text-slate-400 font-mono">@{emp.username}</div>
                  </td>

                  {/* Role */}
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        emp.role === 'Admin'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800'
                          : 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800'
                      }`}
                    >
                      {emp.role === 'Admin' ? (
                        <ShieldCheck className="w-3 h-3" />
                      ) : (
                        <UserCheck className="w-3 h-3" />
                      )}
                      <span>{emp.role}</span>
                    </span>
                  </td>

                  {/* Active / Disabled Status */}
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleToggleActive(emp)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        emp.active
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300'
                      }`}
                      title="Click to toggle status"
                    >
                      {emp.active ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Active</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3 text-red-600" />
                          <span>Disabled</span>
                        </>
                      )}
                    </button>
                  </td>

                  {/* Last Login */}
                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                    {emp.lastLogin ? formatDate(emp.lastLogin) : 'Never logged in'}
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => {
                        setSelectedUser(emp);
                        setIsResetModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                      <span>Reset Password</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Employee Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Employee"
        subtitle="Credentials will be securely hashed with SHA-256 in Google Sheets"
        maxWidth="md"
      >
        <form onSubmit={handleCreateEmployee} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Ramesh Babu"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Login Username <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. ramesh"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Role
            </label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as UserRole)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
            >
              <option value="Sales Executive">Sales Executive (Restricted to own leads)</option>
              <option value="Admin">Administrator (Full company access & AI)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Initial Password
            </label>
            <input
              type="text"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 font-mono"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting} leftIcon={<UserPlus className="w-4 h-4" />}>
              Create Employee
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title={`Reset Password for ${selectedUser?.name}`}
        subtitle={`Username: @${selectedUser?.username}`}
        maxWidth="sm"
      >
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              New Password
            </label>
            <input
              type="text"
              required
              value={resetPassValue}
              onChange={(e) => setResetPassValue(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 font-mono"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={() => setIsResetModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting} leftIcon={<Lock className="w-4 h-4" />}>
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
