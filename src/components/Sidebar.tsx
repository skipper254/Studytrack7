/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  BookOpen, 
  GraduationCap, 
  FileText, 
  CalendarDays, 
  MessageSquare, 
  ShieldAlert, 
  LogOut, 
  X,
  Stethoscope
} from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserProfile | null;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  user, 
  onLogout, 
  isOpen, 
  setIsOpen 
}: SidebarProps) {
  
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'curriculum', name: 'My Curriculum', icon: BookOpen },
    { id: 'grades', name: 'My Grades', icon: GraduationCap },
    { id: 'pastpapers', name: 'Past Papers', icon: FileText },
    { id: 'rosters', name: 'Rosters', icon: CalendarDays },
    { id: 'studyhub', name: 'Study Hub (Chat)', icon: MessageSquare },
  ];

  const isAdmin = user?.role === 'admin';

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsOpen(false); // Close drawer on mobile
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#1a365d] border-r border-white/10 text-white font-sans">
      {/* Brand Header */}
      <div className="p-6 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl overflow-hidden border border-white/20 shadow-md flex-shrink-0">
            <img 
              src="/src/assets/images/app_icon_1782663448089.jpg" 
              alt="App Icon" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight text-white leading-none">
              STUDY<span className="text-blue-400">TRACK</span>
            </h1>
            <p className="text-[10px] text-blue-200 mt-1.5 uppercase tracking-widest font-medium leading-none">
              Radiography Portal
            </p>
          </div>
        </div>
        {/* Mobile close button */}
        <button 
          onClick={() => setIsOpen(false)}
          className="md:hidden p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10"
          id="close-sidebar-btn"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        <p className="text-[10px] text-blue-200/50 uppercase font-bold tracking-widest px-2 mb-3">Menu</p>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-150 relative cursor-pointer ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-blue-100 hover:bg-white/5'
              }`}
              id={`nav-item-${item.id}`}
            >
              <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-white' : 'text-blue-200/80 group-hover:text-white'}`} />
              <span>{item.name}</span>
              {isActive && (
                <motion.div 
                  layoutId="activeIndicator"
                  className="absolute right-2.5 w-1.5 h-1.5 rounded-full bg-white"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          );
        })}

        {/* Admin Link if role == admin */}
        {isAdmin && (
          <button
            onClick={() => handleNavClick('admin')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-150 relative cursor-pointer ${
              activeTab === 'admin' 
                ? 'bg-amber-600 text-white shadow-sm' 
                : 'text-blue-100 hover:bg-white/5'
            }`}
            id="nav-item-admin"
          >
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span>Admin Panel</span>
            {activeTab === 'admin' && (
              <motion.div 
                layoutId="activeIndicator"
                className="absolute right-2.5 w-1.5 h-1.5 rounded-full bg-white"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
          </button>
        )}
      </nav>

      {/* User Status / Role Info & Logout */}
      <div className="p-4 border-t border-white/10 bg-black/10">
        {user && (
          <div className="mb-4 px-2" id="sidebar-user-footer">
            <p className="text-xs font-semibold text-white truncate">{user.fullName}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <p className="text-[10px] text-blue-200/80 font-medium uppercase tracking-wider">
                {user.role === 'admin' ? 'Faculty Admin' : `Year ${user.year} Student`}
              </p>
            </div>
          </div>
        )}
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-blue-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          id="logout-btn"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (always visible on screen > md) */}
      <aside className="hidden md:block w-64 h-screen sticky top-0 flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
        />
      )}

      {/* Mobile Sidebar (slide-in) */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 transition-transform duration-300 transform md:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
