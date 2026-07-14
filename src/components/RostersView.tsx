/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CalendarRange, ExternalLink, CalendarDays, ChevronDown, ChevronUp, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { UserProfile, Roster } from '../types';

interface RostersViewProps {
  user: UserProfile;
  rosters: Roster[];
}

export default function RostersView({ user, rosters }: RostersViewProps) {
  const [isOlderExpanded, setIsOlderExpanded] = useState(false);

  // Filter current active roster for the student's year and semester
  const currentSemesterRosters = rosters.filter(
    (r) => r.year === user.year && r.semester === user.semester
  );

  const activeRoster = currentSemesterRosters.find((r) => r.isActive) || currentSemesterRosters[0];
  const olderRosters = rosters.filter(
    (r) => r.id !== activeRoster?.id
  );

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <CalendarRange className="w-5 h-5 text-blue-600" />
          <span>Clinical & Academic Rosters</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Stay updated on radiography lectures, rotating hospital clinical attachments, and duty rosters.
        </p>
      </div>

      {/* Grid: Active Roster Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="rosters-layout">
        
        {/* Main active roster spotlight (2/3 width on large screens) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-gradient-to-br from-blue-700 to-indigo-900 rounded-2xl shadow-md p-6 text-white border border-blue-800 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-44 h-44 bg-white/5 rounded-full blur-2xl"></div>
            
            <div className="flex items-start justify-between relative z-10">
              <div>
                <span className="px-2.5 py-0.5 bg-white/20 text-white text-[9px] font-bold rounded-full uppercase tracking-widest border border-white/10">
                  Active Roster Sheet
                </span>
                <h3 className="text-lg font-bold mt-2.5 leading-snug">
                  {activeRoster ? activeRoster.title : `Year ${user.year} Semester ${user.semester} Academic Schedule`}
                </h3>
              </div>
              <div className="p-3 bg-white/10 rounded-xl text-white">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
            </div>

            {activeRoster ? (
              <div className="mt-6 space-y-4 relative z-10">
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="text-blue-200 font-medium">Effective Date</p>
                    <p className="font-bold text-white mt-0.5">
                      {new Date(activeRoster.effectiveDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <div>
                    <p className="text-blue-200 font-medium font-sans">Authorized By</p>
                    <p className="font-bold text-white mt-0.5">{activeRoster.uploadedBy || 'Portal Admin'}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-[10px] text-blue-200 font-medium">
                    This roster is fully certified by the radiography clinical coordinator.
                  </p>
                  <a
                    href={activeRoster.googleSheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-blue-900 hover:bg-slate-100 text-xs font-bold rounded-xl shadow-xs transition cursor-pointer self-start sm:self-auto flex-shrink-0"
                    id="view-full-roster-btn"
                  >
                    <span>View Full Roster</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="mt-8 text-center p-4">
                <AlertCircle className="w-8 h-8 mx-auto text-blue-200 mb-2" />
                <p className="text-xs text-blue-100 font-medium">
                  No active clinical schedule or roster uploaded for Year {user.year} Semester {user.semester} yet.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Older rosters sidebar (1/3 width) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Older Timetables</h4>
            <p className="text-sm font-bold text-slate-900 mt-0.5">Previous Rotations & Rosters</p>
          </div>

          <div className="flex-1 my-4 space-y-3 overflow-y-auto max-h-[220px]" id="older-rosters-list">
            {olderRosters.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-6">
                <CalendarDays className="w-8 h-8 text-slate-300" />
                <p className="text-[11px] text-slate-400 mt-2 font-medium">No previous rosters stored.</p>
              </div>
            ) : (
              olderRosters.map((roster) => (
                <div 
                  key={roster.id}
                  className="p-3 bg-slate-50 border border-slate-200/40 rounded-xl hover:bg-slate-100/60 transition duration-150"
                >
                  <div className="flex items-start justify-between gap-1">
                    <div>
                      <h5 className="text-xs font-bold text-slate-900 line-clamp-1">{roster.title}</h5>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {new Date(roster.effectiveDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <a
                      href={roster.googleSheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-800"
                      title="Open Roster Link"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="pt-2.5 border-t border-slate-100 text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase">
              Roster Archives
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
