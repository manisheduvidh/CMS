/**
 * Real-Time Multi-Device CRM Lead Management
 * LoginPage.tsx - High-Aesthetic Corporate Login with Instant Demo Access
 */

import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../common/Button';
import { Layers, Lock, User, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;

    setIsLoading(true);
    await login(username.trim(), password);
    setIsLoading(false);
  };

  const handleQuickLogin = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-slate-950 to-brand-950 text-slate-100 selection:bg-brand-500 selection:text-white">
      {/* Decorative Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-6 relative z-10">
        {/* Brand Card Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white shadow-xl shadow-brand-500/25 mb-2">
            <Layers className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            WINDOORS<span className="text-brand-400">TECH</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium">
            Real-Time Multi-Device CRM Lead Management
          </p>
        </div>

        {/* Login Form Box */}
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  placeholder="admin or sales executive username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-2xl text-xs sm:text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none text-white placeholder-slate-500 font-mono"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-2xl text-xs sm:text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none text-white placeholder-slate-500 font-mono"
                />
              </div>
            </div>

            {/* Sign In Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full mt-2 rounded-2xl py-3.5 text-sm font-bold shadow-lg shadow-brand-500/25"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In to CRM
            </Button>
          </form>

          {/* Quick Credential Preset Chips for instant evaluation */}
          <div className="pt-4 border-t border-slate-800 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
              Quick Test Login
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin', 'Mani1999winOK')}
                className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-purple-950/40 border border-purple-800/50 hover:bg-purple-900/50 text-purple-200 text-xs font-semibold transition-all cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                <span>Admin Login</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('ashwin', 'password123')}
                className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-slate-800/60 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-blue-400" />
                <span>Ashwin (Exec)</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('veda', 'password123')}
                className="flex items-center justify-center gap-1 p-2 rounded-lg bg-slate-800/30 border border-slate-800 hover:bg-slate-800/60 text-slate-400 text-[11px] font-medium transition-all cursor-pointer"
              >
                <span>Veda (Exec)</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('soumya', 'password123')}
                className="flex items-center justify-center gap-1 p-2 rounded-lg bg-slate-800/30 border border-slate-800 hover:bg-slate-800/60 text-slate-400 text-[11px] font-medium transition-all cursor-pointer"
              >
                <span>Soumya (Exec)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Security & Database Badge */}
        <div className="text-center text-[11px] text-slate-500 space-y-1">
          <div className="flex items-center justify-center gap-1 text-emerald-400 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Permanent Google Sheets Persistence</span>
          </div>
          <p>Zero external databases • Concurrency LockService Active</p>
        </div>
      </div>
    </div>
  );
};
