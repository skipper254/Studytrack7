/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Menu, Award, User, LogOut, Check, Phone, Mail, Edit, Wifi, WifiOff, Key } from 'lucide-react';
import { UserProfile } from '../types';
import { auth } from '../lib/firebase';
import { updatePassword } from 'firebase/auth';

interface NavbarProps {
  user: UserProfile | null;
  onUpdateProfile: (updatedData: { email: string; whatsappNumber: string }) => Promise<void>;
  onMenuToggle: () => void;
}

export default function Navbar({ user, onUpdateProfile, onMenuToggle }: NavbarProps) {
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [email, setEmail] = useState(user?.email || '');
  const [whatsapp, setWhatsapp] = useState(user?.whatsappNumber || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleProfileClick = () => {
    if (user) {
      setEmail(user.email);
      setWhatsapp(user.whatsappNumber);
      setSaveSuccess(false);
      setIsChangingPassword(false);
      setNewPassword('');
      setConfirmPassword('');
      setPasswordError('');
      setPasswordSuccess('');
      setIsProfileModalOpen(true);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setPasswordError('');
    
    try {
      // 1. If password change is requested, process it first
      if (isChangingPassword && newPassword) {
        if (newPassword.length < 6) {
          setPasswordError('Password must be at least 6 characters long');
          setIsSaving(false);
          return;
        }
        if (newPassword !== confirmPassword) {
          setPasswordError('Passwords do not match');
          setIsSaving(false);
          return;
        }
        
        const fbUser = auth.currentUser;
        if (fbUser) {
          await updatePassword(fbUser, newPassword);
          setPasswordSuccess('Password updated successfully!');
        } else {
          setPasswordError('No authenticated user found');
          setIsSaving(false);
          return;
        }
      }

      // 2. Standard profile contacts update
      await onUpdateProfile({ email, whatsappNumber: whatsapp });
      setSaveSuccess(true);
      setTimeout(() => {
        setIsProfileModalOpen(false);
      }, 1500);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/requires-recent-login') {
        setPasswordError('For security, please log out and log back in to change your password.');
      } else {
        setPasswordError(err.message || 'Failed to update profile or password');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <header className="bg-white border-b border-slate-200 h-16 px-8 flex items-center justify-between sticky top-0 z-30 shrink-0 shadow-sm">
        {/* Left Section: Mobile Menu Trigger + Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="md:hidden p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 focus:outline-none"
            aria-label="Toggle navigation menu"
            id="mobile-menu-hamburger"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="hidden sm:block">
            <h2 className="text-sm font-medium text-slate-500">
              Welcome back, <span className="text-slate-900 font-bold">{user?.fullName || 'Student'}</span>
            </h2>
          </div>
          <div className="sm:hidden">
            <h2 className="text-sm font-medium text-slate-500">
              Back, <span className="text-slate-900 font-bold">{user?.fullName?.split(' ')[0] || 'Student'}</span>
            </h2>
          </div>
        </div>

        {/* Right Section: Badges & Profile Trigger */}
        <div className="flex items-center gap-4">
          {/* Live Connectivity Mode Badge */}
          <div className="inline-flex items-center">
            {isOnline ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50/80 border border-emerald-200 rounded-full px-2.5 py-1 text-[10px] font-bold font-mono tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                <span className="hidden md:inline">Online</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-1 text-[10px] font-bold font-mono tracking-wider uppercase animate-pulse">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <WifiOff className="w-3.5 h-3.5 text-amber-500" />
                <span>Offline Mode</span>
              </span>
            )}
          </div>

          {/* Registration Number Badge */}
          {user && (
            <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full border border-slate-200 font-mono">
              {user.regNumber}
            </span>
          )}

          {/* Academic Semester Badge */}
          {user && user.role !== 'admin' && (
            <div className="hidden lg:inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200/80 font-mono">
              <span>Y{user.year}S{user.semester}</span>
            </div>
          )}

          {/* Profile Clickable Button */}
          <button
            onClick={handleProfileClick}
            className="flex items-center gap-2 p-0.5 hover:opacity-90 rounded-full transition duration-150 cursor-pointer"
            id="navbar-profile-trigger"
          >
            <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-xs shadow-xs">
              {user?.fullName ? user.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'ST'}
            </div>
          </button>
        </div>
      </header>

      {/* Edit Profile Dialog Modal */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 max-w-sm w-full relative">
            <h3 className="text-lg font-bold text-slate-950 mb-1">My Student Profile</h3>
            <p className="text-xs text-slate-500 mb-5">Keep your contact information updated to receive push updates.</p>

            <form onSubmit={handleSave} className="space-y-4" id="update-profile-form">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Primary Email
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <Mail className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  WhatsApp Number
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <Phone className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600 text-sm"
                    required
                  />
                </div>
              </div>

              {/* Change Password Collapsible Section */}
              <div className="border-t border-slate-100 pt-3 mt-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsChangingPassword(!isChangingPassword);
                    setPasswordError('');
                    setPasswordSuccess('');
                  }}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1.5 cursor-pointer focus:outline-none"
                  id="toggle-change-password-btn"
                >
                  <Key className="w-3.5 h-3.5" />
                  {isChangingPassword ? 'Cancel Password Change' : 'Change Portal Password?'}
                </button>

                {isChangingPassword && (
                  <div className="space-y-3 mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200" id="change-password-fields">
                    {passwordError && (
                      <p className="text-[11px] text-red-600 font-semibold leading-tight">{passwordError}</p>
                    )}
                    {passwordSuccess && (
                      <p className="text-[11px] text-emerald-600 font-semibold leading-tight">{passwordSuccess}</p>
                    )}
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600 text-xs"
                        required={isChangingPassword}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600 text-xs"
                        required={isChangingPassword}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-xs rounded-lg cursor-pointer"
                  id="cancel-profile-edit-btn"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  id="save-profile-edit-btn"
                >
                  {isSaving ? (
                    'Saving...'
                  ) : saveSuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Saved!</span>
                    </>
                  ) : (
                    <>
                      <Edit className="w-3.5 h-3.5" />
                      <span>Update Profile</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
