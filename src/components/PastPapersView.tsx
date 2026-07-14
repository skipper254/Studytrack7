/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { FileText, Download, Filter, Search, BookMarked, Eye, X } from 'lucide-react';
import { UserProfile } from '../types';
import { INITIAL_PAST_PAPERS, PastPaper } from '../data/staticData';
import { RADIOGRAPHY_CURRICULUM } from '../data/curriculum';

interface PastPapersViewProps {
  user: UserProfile;
}

export default function PastPapersView({ user }: PastPapersViewProps) {
  // Filters state
  const [selectedYear, setSelectedYear] = useState<string>(String(user.year));
  const [selectedSemester, setSelectedSemester] = useState<string>(String(user.semester));
  const [selectedModuleCode, setSelectedModuleCode] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filter modules lists for the dropdown
  const filteredModules = RADIOGRAPHY_CURRICULUM.filter(m => {
    const yMatch = selectedYear === 'all' || String(m.year) === selectedYear;
    const sMatch = selectedSemester === 'all' || String(m.semester) === selectedSemester;
    return yMatch && sMatch;
  });

  // Filter papers list based on dropdowns and advanced search query (by title keyword, module code, year, or semester)
  const filteredPapers = INITIAL_PAST_PAPERS.filter((paper) => {
    const yMatch = selectedYear === 'all' || String(paper.year) === selectedYear;
    const sMatch = selectedSemester === 'all' || String(paper.semester) === selectedSemester;
    const mMatch = selectedModuleCode === 'all' || paper.moduleCode === selectedModuleCode;
    
    const query = searchQuery.trim().toLowerCase();
    if (query === '') {
      return yMatch && sMatch && mMatch;
    }

    // Match keyword/title
    const titleMatch = paper.title.toLowerCase().includes(query);
    
    // Match module code
    const moduleMatch = paper.moduleCode.toLowerCase().includes(query);
    
    // Match academic year (e.g. "year 1", "yr 1", "year 2", "1", "2")
    const yearMatchQuery = 
      query === String(paper.year) ||
      `year ${paper.year}`.includes(query) ||
      `yr ${paper.year}`.includes(query) ||
      `academic year ${paper.year}`.includes(query);

    // Match semester (e.g. "semester 1", "sem 1", "1", "2")
    const semesterMatchQuery =
      query === String(paper.semester) ||
      `semester ${paper.semester}`.includes(query) ||
      `sem ${paper.semester}`.includes(query);

    const qMatch = titleMatch || moduleMatch || yearMatchQuery || semesterMatchQuery;
    
    return yMatch && sMatch && mMatch && qMatch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          <span>Past Examination Papers</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Access high-contrast revision catalogs, mock assessments, and KMTC Board continuous radiography exam sheets.
        </p>
      </div>

      {/* Filter and Search Container */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search past papers by code, title, academic year, or semester (e.g., HAP 101, Year 1, Semester 2)..."
            className="w-full pl-10 pr-10 py-2 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors"
              title="Clear search query"
              id="clear-search-btn"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Year Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Filter className="w-3 h-3 text-slate-400" />
              <span>Academic Year</span>
            </label>
            <select
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setSelectedModuleCode('all'); // reset module code
              }}
              className="w-full p-2 border border-slate-300 rounded-xl text-slate-900 bg-white focus:outline-none focus:border-blue-600 text-xs font-medium cursor-pointer"
            >
              <option value="all">All Years</option>
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
            </select>
          </div>

          {/* Semester Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Semester
            </label>
            <select
              value={selectedSemester}
              onChange={(e) => {
                setSelectedSemester(e.target.value);
                setSelectedModuleCode('all'); // reset
              }}
              className="w-full p-2 border border-slate-300 rounded-xl text-slate-900 bg-white focus:outline-none focus:border-blue-600 text-xs font-medium cursor-pointer"
            >
              <option value="all">All Semesters</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
            </select>
          </div>

          {/* Module Code Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Radiography Module
            </label>
            <select
              value={selectedModuleCode}
              onChange={(e) => setSelectedModuleCode(e.target.value)}
              className="w-full p-2 border border-slate-300 rounded-xl text-slate-900 bg-white focus:outline-none focus:border-blue-600 text-xs font-medium cursor-pointer"
            >
              <option value="all">All Modules</option>
              {filteredModules.map(m => (
                <option key={m.code} value={m.code}>{m.code} - {m.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results List */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Available Papers Catalogs
          </span>
          <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold font-mono">
            {filteredPapers.length} Matches
          </span>
        </div>

        {filteredPapers.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <BookMarked className="w-12 h-12 text-slate-300 mb-2" />
            <h3 className="font-bold text-slate-800 text-sm">No exam papers found</h3>
            <p className="text-slate-500 text-xs mt-1 max-w-sm">
              We couldn't find any papers matching your current filters. Try setting "Academic Year" or "Semester" filters to "All".
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100" id="past-papers-list">
            {filteredPapers.map((paper) => (
              <div 
                key={paper.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition duration-150"
              >
                <div className="flex gap-3">
                  <div className="p-2.5 bg-red-50 text-red-600 rounded-xl border border-red-100 flex-shrink-0 h-10 w-10 flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-950 leading-snug">
                      {paper.title}
                    </h4>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                        {paper.moduleCode}
                      </span>
                      <span className="text-slate-300 text-xs">•</span>
                      <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                        Year {paper.year} Sem {paper.semester}
                      </span>
                      <span className="text-slate-300 text-xs">•</span>
                      <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-0.5">
                        <CheckCircle2Icon /> Available
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 self-end sm:self-center">
                  <a
                    href={paper.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg shadow-xs cursor-pointer transition"
                    id={`preview-paper-btn-${paper.id}`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Notes</span>
                  </a>
                  <a
                    href={paper.url}
                    download
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer transition"
                    id={`download-paper-btn-${paper.id}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Inline SVG icon
function CheckCircle2Icon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-check-circle-2">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
