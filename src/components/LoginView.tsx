/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Award, Lock, UserPlus } from 'lucide-react';

interface LoginViewProps {
  onLogin: (regNumber: string, password: string, forceRole?: 'student' | 'admin') => Promise<void>;
  isLoading: boolean;
}

export default function LoginView({ onLogin, isLoading }: LoginViewProps) {
  const [regNumber, setRegNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [useRegAsPassword, setUseRegAsPassword] = useState(true);

  // Sync password with registration number when sign up checkbox is checked
  useEffect(() => {
    if (useRegAsPassword && mode === 'signup') {
      setPassword(regNumber.trim().toUpperCase());
    }
  }, [regNumber, useRegAsPassword, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regNumber.trim()) {
      setError('Registration Number is required');
      return;
    }
    // Simple validation for KMTC Radiography format e.g. KMTC/RAD/2024/0123
    if (!regNumber.includes('/') && !regNumber.startsWith('ADMIN')) {
      setError('Please enter a valid Registration Number e.g. KMTC/RAD/2024/0123');
      return;
    }

    const finalPassword = useRegAsPassword && mode === 'signup'
      ? regNumber.trim().toUpperCase()
      : password;

    if (finalPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setError('');
    try {
      await onLogin(regNumber.trim().toUpperCase(), finalPassword);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Authentication failed. Please verify credentials.');
    }
  };

  const handleDemoLogin = async (role: 'student' | 'admin') => {
    setError('');
    const demoReg = role === 'admin' ? 'ADMIN/COORD/2026/001' : 'KMTC/RAD/2024/1102';
    try {
      await onLogin(demoReg, '123456', role);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Demo Login failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#1a365d] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative vector background */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl"></div>

      <motion.div 
         initial={{ opacity: 0, scale: 0.95 }}
         animate={{ opacity: 1, scale: 1 }}
         transition={{ duration: 0.3 }}
         className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8 max-w-md w-full relative z-10"
      >
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="relative inline-flex mb-4 shadow-md rounded-2xl overflow-hidden w-20 h-20 border border-slate-100 mx-auto">
            <img 
              src="/src/assets/images/app_icon_1782663448089.jpg" 
              alt="StudyTrack App Icon" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-3xl font-display font-black tracking-tight text-slate-900 leading-none">
            STUDY<span className="text-blue-600">TRACK</span>
          </h1>
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-widest mt-2.5">
            KMTC Radiography Portal
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-1.5" id="login-error-alert">
            <span>{error}</span>
          </div>
        )}

        {/* Auth Mode Tabs (Sign In vs Enroll / Sign Up) */}
        <div className="flex border-b border-slate-100 mb-6">
          <button
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 pb-3 text-sm font-bold text-center border-b-2 transition-all cursor-pointer ${
              mode === 'login' 
                ? 'border-blue-600 text-blue-600 font-extrabold' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
            id="auth-tab-login"
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`flex-1 pb-3 text-sm font-bold text-center border-b-2 transition-all cursor-pointer ${
              mode === 'signup' 
                ? 'border-blue-600 text-blue-600 font-extrabold' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
            id="auth-tab-signup"
          >
            Enroll / Sign Up
          </button>
        </div>

        {mode === 'login' && (
          <form onSubmit={handleSubmit} className="space-y-4" id="login-form">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Registration / Student ID
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                  <Award className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  placeholder="e.g. KMTC/RAD/2024/0123"
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-slate-950 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm"
                  required
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1.5 font-mono leading-none">
                First-time registration automatically sets up credentials.
              </p>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Portal Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-slate-950 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm hover:shadow transition text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
              id="login-submit-btn"
            >
              {isLoading ? 'Connecting service...' : 'Sign In to Portal'}
            </button>
          </form>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSubmit} className="space-y-4" id="signup-form">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Desired Student Registration Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                  <Award className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  placeholder="e.g. KMTC/RAD/2024/0123"
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-slate-950 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm"
                  required
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1.5 font-mono leading-relaxed">
                Use your official Kenya Medical Training College radiography registration ID.
              </p>
            </div>

            {/* Registration Number as password option */}
            <div className="flex items-start gap-2.5 p-3.5 bg-blue-50/50 rounded-xl border border-blue-100">
              <input
                type="checkbox"
                id="use-reg-as-pwd"
                checked={useRegAsPassword}
                onChange={(e) => {
                  setUseRegAsPassword(e.target.checked);
                  if (e.target.checked) {
                    setPassword(regNumber.trim().toUpperCase());
                  } else {
                    setPassword('');
                  }
                }}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <label htmlFor="use-reg-as-pwd" className="text-xs text-slate-700 font-medium cursor-pointer leading-tight select-none">
                <span className="font-bold text-blue-900 block mb-0.5">Use Reg Number as Password</span>
                Allows you to enroll and log in instantly using your official KMTC student registration ID as your password.
              </label>
            </div>

            {!useRegAsPassword && (
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Create Custom Portal Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-slate-950 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm"
                    required={!useRegAsPassword}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm hover:shadow transition text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
              id="signup-submit-btn"
            >
              <UserPlus className="w-4 h-4" />
              {isLoading ? 'Creating Learner Account...' : 'Enroll / Register Now'}
            </button>
          </form>
        )}

      </motion.div>
    </div>
  );
}
