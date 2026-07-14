/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShieldAlert, 
  PlusCircle, 
  FileSpreadsheet, 
  Trash2, 
  CalendarDays, 
  Users, 
  Check, 
  AlertCircle 
} from 'lucide-react';
import { UserProfile, AcademicEvent, Roster, ChatMessage } from '../types';
import { RADIOGRAPHY_CURRICULUM } from '../data/curriculum';

interface AdminPanelViewProps {
  user: UserProfile;
  adminLevel: 'super' | 'classRep';
  assignedYear: number | null;
  assignedSemester: number | null;
  events: AcademicEvent[];
  messages: ChatMessage[];
  onAddEvent: (eventData: Omit<AcademicEvent, 'id' | 'createdBy' | 'createdAt'>) => Promise<void>;
  onUploadRoster: (rosterData: Omit<Roster, 'id' | 'uploadedBy' | 'createdAt'>) => Promise<void>;
  onDeleteMessage: (messageId: string) => Promise<void>;
}

export default function AdminPanelView({
  user,
  adminLevel,
  assignedYear,
  assignedSemester,
  events,
  messages,
  onAddEvent,
  onUploadRoster,
  onDeleteMessage
}: AdminPanelViewProps) {
  
  const isSuper = adminLevel === 'super';
  
  // Year/Semester locking values
  const defaultYear = isSuper ? 1 : (assignedYear || 1);
  const defaultSemester = isSuper ? 1 : (assignedSemester || 1);

  // Forms states
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventType, setEventType] = useState<'academic' | 'social'>('academic');
  const [eventModuleCode, setEventModuleCode] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventYear, setEventYear] = useState<number>(defaultYear);
  const [eventSemester, setEventSemester] = useState<number>(defaultSemester);

  const [rosterTitle, setRosterTitle] = useState('');
  const [rosterSheetUrl, setRosterSheetUrl] = useState('');
  const [rosterDate, setRosterDate] = useState('');
  const [rosterYear, setRosterYear] = useState<number>(defaultYear);
  const [rosterSemester, setRosterSemester] = useState<number>(defaultSemester);

  const [statusMsg, setStatusMsg] = useState<{ [key: string]: string }>({});
  const [errorMsg, setErrorMsg] = useState<{ [key: string]: string }>({});

  // Filter modules for drop down
  const applicableModules = RADIOGRAPHY_CURRICULUM.filter(m => {
    const yMatch = isSuper ? true : m.year === assignedYear;
    const sMatch = isSuper ? true : m.semester === assignedSemester;
    return yMatch && sMatch;
  });

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !eventDesc.trim() || !eventDate) return;

    setStatusMsg(prev => ({ ...prev, event: 'Scheduling event...' }));
    setErrorMsg(prev => ({ ...prev, event: '' }));

    try {
      await onAddEvent({
        title: eventTitle.trim(),
        description: eventDesc.trim(),
        eventType,
        moduleCode: eventModuleCode || undefined,
        date: eventDate,
        targetYear: isSuper ? eventYear : defaultYear,
        targetSemester: isSuper ? eventSemester : defaultSemester
      });

      setStatusMsg(prev => ({ ...prev, event: '✓ Event scheduled successfully!' }));
      setEventTitle('');
      setEventDesc('');
      setEventModuleCode('');
      setEventDate('');
      
      setTimeout(() => {
        setStatusMsg(prev => ({ ...prev, event: '' }));
      }, 3000);
    } catch (err: any) {
      setErrorMsg(prev => ({ ...prev, event: err.message || 'Error scheduling event' }));
      setStatusMsg(prev => ({ ...prev, event: '' }));
    }
  };

  const handleUploadRoster = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rosterTitle.trim() || !rosterSheetUrl.trim() || !rosterDate) return;

    setStatusMsg(prev => ({ ...prev, roster: 'Uploading roster...' }));
    setErrorMsg(prev => ({ ...prev, roster: '' }));

    try {
      await onUploadRoster({
        title: rosterTitle.trim(),
        googleSheetUrl: rosterSheetUrl.trim(),
        year: isSuper ? rosterYear : defaultYear,
        semester: isSuper ? rosterSemester : defaultSemester,
        effectiveDate: rosterDate,
        isActive: true
      });

      setStatusMsg(prev => ({ ...prev, roster: '✓ Roster sheet posted successfully!' }));
      setRosterTitle('');
      setRosterSheetUrl('');
      setRosterDate('');

      setTimeout(() => {
        setStatusMsg(prev => ({ ...prev, roster: '' }));
      }, 3000);
    } catch (err: any) {
      setErrorMsg(prev => ({ ...prev, roster: err.message || 'Error posting roster' }));
      setStatusMsg(prev => ({ ...prev, roster: '' }));
    }
  };

  // Moderation filtering (only show messages for the Class Rep's assigned year or all if super admin)
  const moderationMessages = messages.filter((msg) => {
    if (isSuper) return true;
    // We assume the message roomId might contain year indicator e.g. "Y1S1" or general room
    return msg.roomId.startsWith(`Y${assignedYear}`);
  });

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-600" />
          <span>Faculty Administration Portal</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {isSuper ? 'Super Administrator Access' : `Class Representative Access - Year ${assignedYear} Semester ${assignedSemester}`}
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Event creation form */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
            <PlusCircle className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Post Reminders / Exam Alerts</h3>
          </div>

          {statusMsg.event && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-lg">
              {statusMsg.event}
            </div>
          )}
          {errorMsg.event && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 text-xs font-semibold rounded-lg">
              {errorMsg.event}
            </div>
          )}

          <form onSubmit={handleCreateEvent} className="space-y-4" id="create-event-form">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Event Title
              </label>
              <input
                type="text"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="Physics CAT 1 (Revision Session)"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Description / Guidelines
              </label>
              <textarea
                value={eventDesc}
                onChange={(e) => setEventDesc(e.target.value)}
                placeholder="Bring manual notebooks and basic calculators for radioactive half-life calculations."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 text-xs h-20"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Event Category
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as any)}
                  className="w-full p-2 border border-slate-300 rounded-xl text-slate-900 bg-white text-xs cursor-pointer"
                >
                  <option value="academic">Academic / Exam</option>
                  <option value="social">Social / Sports</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Associated Module
                </label>
                <select
                  value={eventModuleCode}
                  onChange={(e) => setEventModuleCode(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl text-slate-900 bg-white text-xs cursor-pointer"
                >
                  <option value="">None (General)</option>
                  {applicableModules.map(m => (
                    <option key={m.code} value={m.code}>{m.code} - {m.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Event Date
                </label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl text-slate-900 text-xs"
                  required
                />
              </div>

              {isSuper ? (
                <>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Target Year
                    </label>
                    <select
                      value={eventYear}
                      onChange={(e) => setEventYear(Number(e.target.value))}
                      className="w-full p-2 border border-slate-300 rounded-xl text-slate-900 bg-white text-xs"
                    >
                      <option value={1}>Year 1</option>
                      <option value={2}>Year 2</option>
                      <option value={3}>Year 3</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Target Semester
                    </label>
                    <select
                      value={eventSemester}
                      onChange={(e) => setEventSemester(Number(e.target.value))}
                      className="w-full p-2 border border-slate-300 rounded-xl text-slate-900 bg-white text-xs"
                    >
                      <option value={1}>Semester 1</option>
                      <option value={2}>Semester 2</option>
                    </select>
                  </div>
                </>
              ) : (
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Audience Target
                  </label>
                  <div className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600">
                    Locked to Year {defaultYear}, Semester {defaultSemester}
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-xs transition cursor-pointer"
              id="submit-event-btn"
            >
              Broadcast Notification
            </button>
          </form>
        </div>

        {/* Upload Roster Sheet form */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">Post Clinical Rotation / Lecture Rota</h3>
          </div>

          {statusMsg.roster && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-lg">
              {statusMsg.roster}
            </div>
          )}
          {errorMsg.roster && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 text-xs font-semibold rounded-lg">
              {errorMsg.roster}
            </div>
          )}

          <form onSubmit={handleUploadRoster} className="space-y-4" id="upload-roster-form">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Roster Title
              </label>
              <input
                type="text"
                value={rosterTitle}
                onChange={(e) => setRosterTitle(e.target.value)}
                placeholder="Year 1 Semester 1 - Clinical Attachment Rotation May-June"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Google Sheet Link / URL
              </label>
              <input
                type="url"
                value={rosterSheetUrl}
                onChange={(e) => setRosterSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Effective Date
                </label>
                <input
                  type="date"
                  value={rosterDate}
                  onChange={(e) => setRosterDate(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl text-slate-900 text-xs"
                  required
                />
              </div>

              {isSuper ? (
                <>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Roster Year
                    </label>
                    <select
                      value={rosterYear}
                      onChange={(e) => setRosterYear(Number(e.target.value))}
                      className="w-full p-2 border border-slate-300 rounded-xl text-slate-900 bg-white text-xs"
                    >
                      <option value={1}>Year 1</option>
                      <option value={2}>Year 2</option>
                      <option value={3}>Year 3</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Roster Semester
                    </label>
                    <select
                      value={rosterSemester}
                      onChange={(e) => setRosterSemester(Number(e.target.value))}
                      className="w-full p-2 border border-slate-300 rounded-xl text-slate-900 bg-white text-xs"
                    >
                      <option value={1}>Semester 1</option>
                      <option value={2}>Semester 2</option>
                    </select>
                  </div>
                </>
              ) : (
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Audience Target
                  </label>
                  <div className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600">
                    Locked to Year {defaultYear}, Semester {defaultSemester}
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-xs transition cursor-pointer"
              id="submit-roster-btn"
            >
              Post Live Timetable
            </button>
          </form>
        </div>

      </div>

      {/* Moderation section: Delete messages */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
          <Trash2 className="w-4 h-4 text-red-600" />
          <h3 className="text-sm font-bold text-slate-900">Moderation Tools: Chat Channels Messages</h3>
        </div>

        <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1" id="moderation-messages-list">
          {moderationMessages.length === 0 ? (
            <div className="text-center p-6 text-xs text-slate-400 italic">No chat room messages posted yet.</div>
          ) : (
            moderationMessages.map((msg, index) => (
              <div 
                key={msg.id || index}
                className="p-3 bg-slate-50 border border-slate-200/50 rounded-xl flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-blue-700">{msg.senderName}</span>
                    <span className="text-slate-400 font-mono">({msg.senderReg})</span>
                    <span className="text-slate-300">•</span>
                    <span className="font-bold text-slate-500 font-mono bg-slate-200 px-1.5 py-0.2 rounded uppercase text-[9px]">
                      {msg.roomId}
                    </span>
                  </div>
                  <p className="text-slate-800 font-medium mt-1 leading-snug">{msg.text}</p>
                </div>

                <button
                  onClick={() => onDeleteMessage(msg.id!)}
                  className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-800 rounded-lg border border-red-100 transition flex-shrink-0 cursor-pointer"
                  title="Delete message from chat feed"
                  id={`delete-msg-btn-${msg.id || index}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
