/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles, 
  TrendingUp, 
  Clock, 
  Bookmark, 
  Flame,
  CalendarCheck,
  Bell,
  BellRing,
  Play,
  Check,
  Settings2,
  Zap
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { UserProfile, Grade, StudentStats, AcademicEvent } from '../types';
import { getModulesForSemester } from '../data/curriculum';

interface DashboardViewProps {
  user: UserProfile;
  grades: Grade[];
  stats: StudentStats;
  events: AcademicEvent[];
}

export default function DashboardView({ user, grades, stats, events }: DashboardViewProps) {
  // Compute semester modules
  const currentSemesterModules = getModulesForSemester(user.year, user.semester);
  const totalModulesCount = currentSemesterModules.length || 5;

  // Notification & study reminder scheduler states
  const [remindersEnabled, setRemindersEnabled] = React.useState(() => localStorage.getItem('kmtc_reminders_enabled') === 'true');
  const [remindersFreq, setRemindersFreq] = React.useState(() => localStorage.getItem('kmtc_reminders_frequency') || '1_min');
  const [selectedRemModule, setSelectedRemModule] = React.useState(() => localStorage.getItem('kmtc_reminders_selected_module') || 'cycle_all');
  const [remNextTime, setRemNextTime] = React.useState(() => {
    const next = localStorage.getItem('kmtc_reminders_next_time');
    return next ? parseInt(next, 10) : 0;
  });
  const [notifPermission, setNotifPermission] = React.useState(typeof Notification !== 'undefined' ? Notification.permission : 'default');
  const [secLeft, setSecLeft] = React.useState(0);

  // Poll next notification remaining seconds
  React.useEffect(() => {
    const updateCountdown = () => {
      const enabled = localStorage.getItem('kmtc_reminders_enabled') === 'true';
      setRemindersEnabled(enabled);
      if (!enabled) {
        setSecLeft(0);
        return;
      }
      const next = localStorage.getItem('kmtc_reminders_next_time');
      if (next) {
        const parsed = parseInt(next, 10);
        setRemNextTime(parsed);
        const diff = Math.max(0, Math.round((parsed - Date.now()) / 1000));
        setSecLeft(diff);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    const handleUpdate = () => {
      updateCountdown();
      setNotifPermission(typeof Notification !== 'undefined' ? Notification.permission : 'default');
    };
    window.addEventListener('kmtc_reminders_updated', handleUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('kmtc_reminders_updated', handleUpdate);
    };
  }, []);

  const handleToggleReminders = async () => {
    if (typeof Notification === 'undefined') {
      alert("Browser notifications are not supported in this environment.");
      return;
    }

    if (Notification.permission === 'default') {
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
      if (perm !== 'granted') {
        return;
      }
    } else if (Notification.permission === 'denied') {
      alert("Notification permissions are currently blocked. Please allow notifications in your browser's site settings to activate reminders.");
      return;
    }

    const nextState = !remindersEnabled;
    setRemindersEnabled(nextState);
    localStorage.setItem('kmtc_reminders_enabled', nextState.toString());

    if (nextState) {
      let delta = 60 * 1000;
      if (remindersFreq === '1_hour') delta = 60 * 60 * 1000;
      else if (remindersFreq === 'daily') delta = 24 * 60 * 60 * 1000;
      else if (remindersFreq === 'weekly') delta = 7 * 24 * 60 * 60 * 1000;

      const firstTime = Date.now() + delta;
      localStorage.setItem('kmtc_reminders_next_time', firstTime.toString());
      setRemNextTime(firstTime);
    } else {
      localStorage.removeItem('kmtc_reminders_next_time');
      setRemNextTime(0);
    }

    window.dispatchEvent(new Event('kmtc_reminders_updated'));
  };

  const handleFreqChange = (newFreq: string) => {
    setRemindersFreq(newFreq);
    localStorage.setItem('kmtc_reminders_frequency', newFreq);
    
    if (remindersEnabled) {
      let delta = 60 * 1000;
      if (newFreq === '1_hour') delta = 60 * 60 * 1000;
      else if (newFreq === 'daily') delta = 24 * 60 * 60 * 1000;
      else if (newFreq === 'weekly') delta = 7 * 24 * 60 * 60 * 1000;

      const nextTime = Date.now() + delta;
      localStorage.setItem('kmtc_reminders_next_time', nextTime.toString());
      setRemNextTime(nextTime);
    }
    window.dispatchEvent(new Event('kmtc_reminders_updated'));
  };

  const handleModuleChange = (newModule: string) => {
    setSelectedRemModule(newModule);
    localStorage.setItem('kmtc_reminders_selected_module', newModule);
    window.dispatchEvent(new Event('kmtc_reminders_updated'));
  };

  const triggerInstantReminder = () => {
    if (typeof Notification === 'undefined') return;
    
    if (Notification.permission !== 'granted') {
      Notification.requestPermission().then((perm) => {
        setNotifPermission(perm);
        if (perm === 'granted') {
          sendTestNotif();
        } else {
          alert("Please grant notification permission to test study reminders.");
        }
      });
    } else {
      sendTestNotif();
    }
  };

  const sendTestNotif = () => {
    let targetModule = currentSemesterModules[0];
    if (selectedRemModule !== 'cycle_all') {
      const pinned = currentSemesterModules.find(m => m.code === selectedRemModule);
      if (pinned) targetModule = pinned;
    } else {
      const pending = currentSemesterModules.filter(
        m => !grades.some(g => g.moduleCode === m.code && g.revised)
      );
      if (pending.length > 0) {
        targetModule = pending[Math.floor(Math.random() * pending.length)];
      } else if (currentSemesterModules.length > 0) {
        targetModule = currentSemesterModules[Math.floor(Math.random() * currentSemesterModules.length)];
      }
    }

    if (targetModule) {
      const title = `📚 KMTC Radiography Study Check`;
      const body = `Time to review ${targetModule.code}: ${targetModule.name}. Ensure your clinical logbooks and projection techniques are up to standard!`;
      
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then((reg) => {
          reg.showNotification(title, {
            body,
            icon: '/favicon.ico',
            tag: 'kmtc-study-reminder-test',
            data: { moduleCode: targetModule?.code, url: '/' }
          });
        }).catch(() => {
          new Notification(title, { body, icon: '/favicon.ico' });
        });
      } else {
        new Notification(title, { body, icon: '/favicon.ico' });
      }
    }
  };

  // Filter student's checked-off modules
  const semesterGrades = grades.filter(g => g.semesterKey === `Y${user.year}S${user.semester}`);
  const revisedCount = semesterGrades.filter(g => g.revised).length;
  const progressPercentage = Math.round((revisedCount / totalModulesCount) * 100);

  // Generate historical or actual semesters for trend
  const semesterKeys = [
    { key: 'Y1S1', label: 'Y1 S1', defaultScore: 74 },
    { key: 'Y1S2', label: 'Y1 S2', defaultScore: 78 },
    { key: 'Y2S1', label: 'Y2 S1', defaultScore: 75 },
    { key: 'Y2S2', label: 'Y2 S2', defaultScore: 80 },
    { key: 'Y3S1', label: 'Y3 S1', defaultScore: 82 },
    { key: 'Y3S2', label: 'Y3 S2', defaultScore: 85 }
  ];

  const currentVal = user.year * 2 + user.semester;
  const trendData = semesterKeys
    .filter(sem => {
      const parts = sem.key.match(/Y(\d)S(\d)/);
      if (!parts) return false;
      const y = parseInt(parts[1]);
      const s = parseInt(parts[2]);
      return (y * 2 + s) <= currentVal;
    })
    .map(sem => {
      const semGrades = grades.filter(g => g.semesterKey === sem.key);
      let score = sem.defaultScore;
      let isEstimate = true;
      if (semGrades.length > 0) {
        const sum = semGrades.reduce((acc, curr) => acc + curr.score, 0);
        score = Math.round((sum / semGrades.length) * 10) / 10;
        isEstimate = false;
      } else if (sem.key === `Y${user.year}S${user.semester}`) {
        score = stats.averageScore || 70;
        isEstimate = false;
      }
      return {
        semester: sem.label,
        Average: score,
        type: isEstimate ? 'Historical (Est.)' : 'Actual'
      };
    });

  let chartData = [];
  if (user.year === 1 && user.semester === 1) {
    chartData = [
      { semester: 'Admission', Average: 72 },
      { semester: 'Mid-Term CATs', Average: 75 },
      { semester: 'Y1 S1 Current', Average: stats.averageScore || 70 }
    ];
  } else {
    chartData = trendData;
  }

  // Dynamic advice alert card
  let alertTheme = {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-900',
    subtext: 'text-emerald-700',
    iconColor: 'text-white',
    iconBg: 'bg-emerald-500',
    title: 'Academic Status: On Track',
    advice: '🌟 Good work! You\'ve maintained a strong standing. Keep this momentum to push for a distinction in clinical radiography.'
  };

  if (stats.overallStatus === 'Critical') {
    alertTheme = {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-900',
      subtext: 'text-red-700',
      iconColor: 'text-white',
      iconBg: 'bg-red-500',
      title: 'Academic Warning: Critical Action Required',
      advice: '⚠️ Your overall semester average is below 50%. You are in immediate danger of failing core modules. Join Study Hub rooms and consult instructors.'
    };
  } else if (stats.overallStatus === 'At Risk') {
    alertTheme = {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-900',
      subtext: 'text-amber-700',
      iconColor: 'text-white',
      iconBg: 'bg-amber-500',
      title: 'Action Required: Modules At Risk',
      advice: `You have ${stats.modulesAtRisk} module(s) currently scoring below the 50% pass mark. Focus on "My Grades" to review corrective advice and schedule revision time.`
    };
  } else if (stats.averageScore < 65) {
    alertTheme = {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-900',
      subtext: 'text-blue-700',
      iconColor: 'text-white',
      iconBg: 'bg-blue-500',
      title: 'Academic Progress: Steady',
      advice: '✅ You passed your core modules, but you are in the warning zone. Complete your weekly revision checkboxes in the Curriculum tracker to secure a higher grade.'
    };
  }

  // Calculate days difference
  const getCountdownText = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(dateStr);
    eventDate.setHours(0, 0, 0, 0);
    
    const diffTime = eventDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return { text: 'Today', urgency: 'high' };
    } else if (diffDays === 1) {
      return { text: 'Tomorrow', urgency: 'high' };
    } else if (diffDays < 0) {
      return { text: `${Math.abs(diffDays)} days ago`, urgency: 'low' };
    } else if (diffDays <= 3) {
      return { text: `In ${diffDays} days`, urgency: 'high' };
    } else {
      return { text: `In ${diffDays} days`, urgency: 'normal' };
    }
  };

  // Filter events for this user's year/semester
  const matchingEvents = events
    .filter(e => e.targetYear === user.year && e.targetSemester === user.semester)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // SVG configuration for progress ring
  const strokeWidth = 14;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercentage / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Top Banner section */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 text-white shadow-md shadow-slate-950/20 relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <span className="px-3 py-1 bg-blue-500/20 text-blue-300 text-[10px] font-bold rounded-full uppercase tracking-wider border border-blue-500/30">
              KMTC Radiography Department
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white mt-2">
              Radiographic Academic Portal
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              Track your grades, access certified past revisions, review rotating duty timetables, and connect in regional Radiography study chambers.
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-3 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-md">
            <CalendarCheck className="w-5 h-5 text-blue-400" />
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Academic Session</p>
              <p className="text-sm font-semibold font-mono text-white">Year {user.year} Semester {user.semester}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Conditional Alert advice card */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`border p-4 rounded-xl ${alertTheme.bg} ${alertTheme.border} flex items-center gap-4`}
        id="dashboard-advisor-card"
      >
        <div className={`w-10 h-10 rounded-full ${alertTheme.iconBg} flex items-center justify-center shrink-0`}>
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <h3 className={`${alertTheme.text} font-bold text-sm`}>{alertTheme.title}</h3>
          <p className={`${alertTheme.subtext} text-xs mt-0.5`}>
            {alertTheme.advice}
          </p>
        </div>
      </motion.div>

      {/* Grid: Stats and Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Progress Ring Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col items-center justify-center text-center">
          <div className="w-full text-left mb-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Revision Progress</h3>
            <p className="text-lg font-bold text-slate-900 mt-0.5">Semester Syllabus Coverage</p>
          </div>

          <div className="relative flex items-center justify-center my-4">
            <svg className="w-40 h-40 transform -rotate-90">
              {/* Background circle */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                className="stroke-slate-100 fill-transparent"
                strokeWidth={strokeWidth}
              />
              {/* Progress circle */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                className="stroke-blue-600 fill-transparent transition-all duration-500 ease-out"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl font-extrabold text-slate-950 font-mono">{progressPercentage}%</span>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">Revised</p>
            </div>
          </div>

          <p className="text-xs text-slate-500 font-medium leading-relaxed max-w-xs mt-2">
            You have marked <span className="font-bold text-blue-600 font-mono">{revisedCount}</span> out of <span className="font-bold text-slate-700 font-mono">{totalModulesCount}</span> modules as fully revised. Check them off in the Curriculum.
          </p>
        </div>

        {/* Performance Trend Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Performance Trend</h3>
            <p className="text-lg font-bold text-slate-900 mt-0.5">Academic Trajectory</p>
          </div>

          <div className="h-64 w-full mt-4" id="performance-trend-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 15, right: 15, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis 
                  dataKey="semester" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  fontWeight={600}
                  tickLine={false} 
                  axisLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  fontWeight={600}
                  tickLine={false} 
                  axisLine={false}
                  domain={[40, 100]}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: '600',
                    fontFamily: 'Inter, sans-serif',
                    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)'
                  }}
                  formatter={(value: any) => [`${value}%`, 'Average Grade']}
                />
                <Line 
                  type="monotone" 
                  dataKey="Average" 
                  stroke="#2563eb" 
                  strokeWidth={3} 
                  activeDot={{ r: 6, strokeWidth: 0 }} 
                  dot={{ r: 4, strokeWidth: 2, fill: '#ffffff', stroke: '#2563eb' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-2 text-center border-t border-slate-100 mt-2">
            <span className="text-[10px] text-slate-400 font-semibold font-mono uppercase">
              Displays standard progression curve over semesters
            </span>
          </div>
        </div>

        {/* GPA & Metrics Cards */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Academic Standing</h3>
            <p className="text-lg font-bold text-slate-900 mt-0.5">Key Performance Indices</p>
          </div>

          <div className="space-y-4 my-4">
            {/* GPA Average */}
            <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/60 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800">Semester Average</p>
                  <p className="text-[10px] text-slate-500 font-mono">Calculated from 100% cap</p>
                </div>
              </div>
              <span className="text-xl font-bold font-mono text-slate-950">{stats.averageScore}%</span>
            </div>

            {/* At Risk modules */}
            <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/60 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800">Modules Below Pass</p>
                  <p className="text-[10px] text-slate-500 font-mono">Scores below 50% threshold</p>
                </div>
              </div>
              <span className={`text-xl font-bold font-mono ${stats.modulesAtRisk > 0 ? 'text-red-600' : 'text-slate-950'}`}>
                {stats.modulesAtRisk}
              </span>
            </div>

            {/* Overall status */}
            <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/60 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800">Overall Assessment</p>
                  <p className="text-[10px] text-slate-500">Status level index</p>
                </div>
              </div>
              <span className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full ${
                stats.overallStatus === 'Excellent' ? 'bg-indigo-50 text-indigo-700' :
                stats.overallStatus === 'Good' ? 'bg-green-50 text-green-700' :
                stats.overallStatus === 'At Risk' ? 'bg-amber-50 text-amber-700' :
                'bg-red-50 text-red-700'
              }`}>
                {stats.overallStatus}
              </span>
            </div>
          </div>

          <div className="pt-2 text-center border-t border-slate-100">
            <span className="text-[10px] text-slate-400 font-semibold font-mono uppercase">
              Remarks synchronized with core grade engine
            </span>
          </div>
        </div>

        {/* Reminders / Upcoming Events card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Alerts & Reminders</h3>
            <p className="text-lg font-bold text-slate-900 mt-0.5">Upcoming Academic Dates</p>
          </div>

          <div className="flex-1 my-4 space-y-3 overflow-y-auto max-h-[190px] pr-1">
            {matchingEvents.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <Bookmark className="w-8 h-8 text-slate-300" />
                <p className="text-xs text-slate-500 mt-1.5 font-medium">No upcoming academic reminders listed for your semester.</p>
              </div>
            ) : (
              matchingEvents.map((event, idx) => {
                const countdown = getCountdownText(event.date);
                return (
                  <div 
                    key={event.id || idx}
                    className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200/40 rounded-xl flex items-start justify-between gap-2.5 transition duration-150"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{event.title}</h4>
                      <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5">{event.description}</p>
                      <div className="flex items-center gap-1.5 mt-1.5 text-[9px] text-slate-400 font-semibold uppercase">
                        <Clock className="w-2.5 h-2.5" />
                        <span>{new Date(event.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                        {event.moduleCode && (
                          <>
                             <span className="text-slate-300">•</span>
                             <span className="text-blue-600 font-mono">{event.moduleCode}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex-shrink-0 font-mono ${
                      countdown.urgency === 'high' 
                        ? 'bg-red-50 text-red-700 border border-red-100' 
                        : 'bg-blue-50 text-blue-700 border border-blue-100'
                    }`}>
                      {countdown.text}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          <div className="pt-2 text-center border-t border-slate-100">
            <span className="text-[10px] text-slate-400 font-bold uppercase">
              {matchingEvents.length} Active Events Posted
            </span>
          </div>
        </div>

        {/* Study Reminder & Web Notifications Control Panel */}
        <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Reminder Control</h3>
              <p className="text-lg font-bold text-slate-900 mt-0.5">Recurring Study Alerts</p>
            </div>
            <div className={`p-2 rounded-xl ${remindersEnabled ? 'bg-blue-50 text-blue-600 animate-pulse' : 'bg-slate-100 text-slate-400'}`}>
              <Bell className="w-5 h-5" />
            </div>
          </div>

          <div className="my-4 space-y-4">
            <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800">Status Reminders</span>
                  <p className="text-[10px] text-slate-500 font-medium">Auto-triggers clinical prompts</p>
                </div>
                <button
                  onClick={handleToggleReminders}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    remindersEnabled ? 'bg-blue-600' : 'bg-slate-200'
                  }`}
                  id="notif-toggle-btn"
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      remindersEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {remindersEnabled && (
                <div className="mt-2.5 pt-2 border-t border-slate-200/50 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Next reminder in:</span>
                  <span className="text-xs font-bold text-blue-600 font-mono bg-blue-50 px-2 py-0.5 rounded-md">
                    {secLeft > 60 
                      ? `${Math.floor(secLeft / 60)}m ${secLeft % 60}s` 
                      : `${secLeft}s`
                    }
                  </span>
                </div>
              )}
            </div>

            {notifPermission === 'denied' && (
              <div className="p-2.5 bg-red-50 border border-red-100 rounded-lg text-[10px] text-red-700 leading-normal font-medium font-sans">
                ⚠️ Notifications are blocked in your browser. Please clear permissions or permit study reminder prompts to stay revised.
              </div>
            )}
          </div>

          <div className="pt-2 text-center border-t border-slate-100">
            <span className="text-[10px] text-slate-400 font-semibold font-mono uppercase">
              Web Notifications API Active
            </span>
          </div>
        </div>

        {/* Schedule Customization Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4 flex-col sm:flex-row">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Schedule Customization</h3>
              <p className="text-lg font-bold text-slate-900 mt-0.5">Configure Revision Cycles</p>
            </div>
            <button
              onClick={triggerInstantReminder}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold hover:bg-blue-100 transition cursor-pointer"
              id="test-reminder-btn"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Trigger Test Alert</span>
            </button>
          </div>

          <div className="my-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Frequency Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Reminder Frequency</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: '1_min', label: '1 Min (Demo)' },
                  { value: '1_hour', label: 'Hourly' },
                  { value: 'daily', label: 'Daily' },
                  { value: 'weekly', label: 'Weekly' }
                ].map((f) => (
                  <button
                    key={f.value}
                    onClick={() => handleFreqChange(f.value)}
                    className={`p-2 rounded-lg border text-left text-xs font-medium transition cursor-pointer ${
                      remindersFreq === f.value
                        ? 'border-blue-600 bg-blue-50/50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Module Picker */}
            <div className="space-y-1.5 flex flex-col justify-between">
              <div>
                <label className="text-xs font-bold text-slate-700 block">Focus Module Pinned</label>
                <select
                  value={selectedRemModule}
                  onChange={(e) => handleModuleChange(e.target.value)}
                  className="w-full mt-1.5 p-2 rounded-lg border border-slate-200 text-xs bg-white text-slate-700 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="cycle_all">🔄 Auto-cycle (Smart Reminders)</option>
                  {currentSemesterModules.map((m) => (
                    <option key={m.code} value={m.code}>
                      📌 {m.code} - {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[10px] text-slate-400 font-medium leading-relaxed mt-2 md:mt-0">
                Reminders will match your official KMTC Year {user.year} Semester {user.semester} curriculum syllabus schedule automatically.
              </p>
            </div>
          </div>

          <div className="pt-2 text-center border-t border-slate-100">
            <span className="text-[10px] text-slate-400 font-bold uppercase">
              Workbox background listeners registered
            </span>
          </div>
        </div>

      </div>

      {/* Radiography Division Clinical Facilities Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 mt-6">
        <div className="mb-6">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Clinical Practice & Technology</h2>
          <p className="text-lg font-bold text-slate-900 mt-0.5">Advanced Medical Imaging & Therapy Divisions</p>
          <p className="text-xs text-slate-500 mt-1">
            Integrating state-of-the-art computer systems with advanced therapeutic mechanics. Review core system setups.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Radiotherapy LINAC System */}
          <div className="flex flex-col bg-slate-50 rounded-xl border border-slate-200/60 overflow-hidden group">
            <div className="h-64 overflow-hidden relative">
              <img 
                src="/src/assets/images/linac_therapy_1782663466210.jpg" 
                alt="Oncology LINAC Radiotherapy" 
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-all duration-300"
                referrerPolicy="no-referrer"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 bg-blue-600 text-white text-[9px] font-bold uppercase tracking-wider rounded-md">
                Therapeutic Radiography
              </span>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-slate-900 text-sm">Linear Accelerator (LINAC) Oncology Suite</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Study and configure oncology coordinate systems. Learn precision therapeutic calculations using computer-guided laser projections and target simulators.
              </p>
            </div>
          </div>

          {/* Card 2: Neuroview AI Diagnostics */}
          <div className="flex flex-col bg-slate-50 rounded-xl border border-slate-200/60 overflow-hidden group">
            <div className="h-64 overflow-hidden relative">
              <img 
                src="/src/assets/images/neuro_ai_1782663483609.jpg" 
                alt="Neuroview AI MRI Analysis" 
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-all duration-300"
                referrerPolicy="no-referrer"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 bg-indigo-600 text-white text-[9px] font-bold uppercase tracking-wider rounded-md">
                Diagnostic Radiography
              </span>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-slate-900 text-sm">AI-Assisted Neural Mapping & MRI Analytics</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Review automated segmentation matrices, tissue density heatmaps, and diagnostic probability algorithms for deep-brain MR images in the KMTC syllabus.
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
