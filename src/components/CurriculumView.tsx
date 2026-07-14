/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, CheckCircle, GraduationCap, RefreshCw, AlertCircle, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { UserProfile, Grade } from '../types';
import { getModulesForSemester } from '../data/curriculum';
import { getRemarkAndAdvice } from '../utils/gradeEngine';

interface CurriculumViewProps {
  user: UserProfile;
  grades: Grade[];
  onUpdateGrade: (moduleCode: string, score: number, remarks: string, advice: string, revised: boolean) => Promise<void>;
}

export default function CurriculumView({ user, grades, onUpdateGrade }: CurriculumViewProps) {
  const currentSemesterModules = getModulesForSemester(user.year, user.semester);
  
  // Calculate semester metrics for PDF report
  const semesterGrades = grades.filter(g => currentSemesterModules.some(m => m.code === g.moduleCode));
  const gradedCount = semesterGrades.length;
  const averageScore = gradedCount > 0 
    ? Math.round(semesterGrades.reduce((acc, curr) => acc + curr.score, 0) / gradedCount) 
    : 0;

  // Local state for score values so inputs are highly responsive
  const [editingScores, setEditingScores] = useState<{ [code: string]: string }>(() => {
    const initial: { [code: string]: string } = {};
    currentSemesterModules.forEach(m => {
      const match = grades.find(g => g.moduleCode === m.code);
      initial[m.code] = match ? String(match.score) : '';
    });
    return initial;
  });

  // Synchronize with database grades when they load asynchronously
  React.useEffect(() => {
    const initial: { [code: string]: string } = {};
    currentSemesterModules.forEach(m => {
      const match = grades.find(g => g.moduleCode === m.code);
      initial[m.code] = match ? String(match.score) : '';
    });
    setEditingScores(initial);
  }, [grades, user.year, user.semester]);

  const [savingStatus, setSavingStatus] = useState<{ [code: string]: 'idle' | 'saving' | 'saved' | 'error' }>({});

  const handleScoreChange = (code: string, value: string) => {
    // Only allow numbers and empty string
    if (value === '' || /^\d+$/.test(value)) {
      const num = Number(value);
      if (value !== '' && (num < 0 || num > 100)) return; // Bound at 0-100
      setEditingScores(prev => ({ ...prev, [code]: value }));
    }
  };

  const handleScoreBlurOrSubmit = async (code: string, moduleName: string, revised: boolean) => {
    const scoreStr = editingScores[code];
    if (scoreStr === '') return; // Don't save empty
    const scoreVal = Number(scoreStr);

    setSavingStatus(prev => ({ ...prev, [code]: 'saving' }));
    try {
      const { remark, advice } = getRemarkAndAdvice(scoreVal, moduleName);
      await onUpdateGrade(code, scoreVal, remark, advice, revised);
      setSavingStatus(prev => ({ ...prev, [code]: 'saved' }));
      setTimeout(() => {
        setSavingStatus(prev => ({ ...prev, [code]: 'idle' }));
      }, 1500);
    } catch (err) {
      console.error(err);
      setSavingStatus(prev => ({ ...prev, [code]: 'error' }));
    }
  };

  const handleRevisedToggle = async (code: string, moduleName: string, currentScoreStr: string, currentRevised: boolean) => {
    const nextRevised = !currentRevised;
    const scoreVal = currentScoreStr !== '' ? Number(currentScoreStr) : 0;
    const { remark, advice } = getRemarkAndAdvice(scoreVal, moduleName);

    setSavingStatus(prev => ({ ...prev, [code]: 'saving' }));
    try {
      await onUpdateGrade(code, scoreVal, remark, advice, nextRevised);
      setSavingStatus(prev => ({ ...prev, [code]: 'saved' }));
      setTimeout(() => {
        setSavingStatus(prev => ({ ...prev, [code]: 'idle' }));
      }, 1500);
    } catch (err) {
      console.error(err);
      setSavingStatus(prev => ({ ...prev, [code]: 'error' }));
    }
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    
    // Header Band (KMTC Deep Blue)
    doc.setFillColor(26, 54, 93);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('KENYA MEDICAL TRAINING COLLEGE', 14, 16);
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('RADIOGRAPHY DIVISION • OFFICIAL STUDENT PROGRESS REPORT', 14, 23);
    doc.text(`Academic Session: Year ${user.year} Semester ${user.semester}`, 14, 28);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-GB')}`, 150, 28);
    
    // Student Info Panel
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('STUDENT INFORMATION', 14, 52);
    
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(14, 55, 196, 55);
    
    doc.setFontSize(9.5);
    doc.text('Full Name:', 14, 63);
    doc.setFont('helvetica', 'normal');
    doc.text(user.fullName, 45, 63);
    
    doc.setFont('helvetica', 'bold');
    doc.text('Reg Number:', 14, 70);
    doc.setFont('helvetica', 'normal');
    doc.text(user.regNumber, 45, 70);
    
    doc.setFont('helvetica', 'bold');
    doc.text('Course of Study:', 14, 77);
    doc.setFont('helvetica', 'normal');
    doc.text('Diploma in Medical Imaging Sciences (Radiography)', 45, 77);
    
    // Right hand statistics
    doc.setFont('helvetica', 'bold');
    doc.text('Semester Average:', 120, 63);
    doc.setFont('helvetica', 'normal');
    doc.text(gradedCount > 0 ? `${averageScore}%` : 'N/A', 160, 63);
    
    doc.setFont('helvetica', 'bold');
    doc.text('Modules Revised:', 120, 70);
    doc.setFont('helvetica', 'normal');
    doc.text(`${semesterGrades.filter(g => g.revised).length} of ${currentSemesterModules.length}`, 160, 70);
    
    doc.setFont('helvetica', 'bold');
    doc.text('Academic Standing:', 120, 77);
    doc.setFont('helvetica', 'normal');
    const standing = gradedCount === 0 
      ? 'Pending' 
      : averageScore >= 75 
        ? 'Distinction Standard' 
        : averageScore >= 65 
          ? 'Credit Standard' 
          : averageScore >= 50 
            ? 'Pass Standard' 
            : 'At Risk';
    doc.text(standing, 160, 77);
    
    // Academic Progress Table
    let y = 92;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('CURRICULUM PROGRESS & GRADES', 14, y);
    doc.line(14, y + 3, 196, y + 3);
    
    y += 9;
    
    // Table Header
    doc.setFillColor(248, 250, 252);
    doc.rect(14, y, 182, 8, 'F');
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text('CODE', 16, y + 5.5);
    doc.text('MODULE NAME', 38, y + 5.5);
    doc.text('GRADE', 120, y + 5.5);
    doc.text('REVISED', 140, y + 5.5);
    doc.text('REMARKS', 160, y + 5.5);
    
    y += 8;
    
    // Row items
    currentSemesterModules.forEach((m) => {
      const r = grades.find(g => g.moduleCode === m.code);
      const score = r ? `${r.score}%` : 'Not Rated';
      const revisedStatus = r?.revised ? 'Revised' : 'Pending';
      const remarks = r?.remarks || 'No Grade Entry';
      
      doc.setDrawColor(241, 245, 249);
      doc.line(14, y + 8, 196, y + 8);
      
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      
      // Module Code
      doc.setFont('helvetica', 'bold');
      doc.text(m.code, 16, y + 5.5);
      doc.setFont('helvetica', 'normal');
      
      // Module Name
      const nameText = m.name.length > 40 ? m.name.substring(0, 38) + '...' : m.name;
      doc.text(nameText, 38, y + 5.5);
      
      // Score
      doc.text(score, 120, y + 5.5);
      
      // Revised Status
      if (r?.revised) {
        doc.setTextColor(16, 124, 65);
        doc.text(revisedStatus, 140, y + 5.5);
        doc.setTextColor(15, 23, 42);
      } else {
        doc.setTextColor(100, 116, 139);
        doc.text(revisedStatus, 140, y + 5.5);
        doc.setTextColor(15, 23, 42);
      }
      
      // Remarks
      doc.text(remarks, 160, y + 5.5);
      
      y += 8;
    });
    
    // Academic Advice / Notes Section
    y += 12;
    doc.setFillColor(254, 254, 254);
    doc.rect(14, y, 182, 24, 'F');
    doc.setDrawColor(191, 219, 254);
    doc.rect(14, y, 182, 24, 'S');
    
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('OFFICIAL ADVISORY REMARKS & CLINICAL INSTRUCTIONS:', 18, y + 6);
    
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    
    let adviceText = 'Please ensure you complete all required laboratory logs and have clinical supervisors verify your competence in radiography projections.';
    if (gradedCount > 0 && averageScore < 50) {
      adviceText = 'WARNING: Academic standing is critical. You are advised to form active study groups or book review hours with Faculty advisors immediately.';
    } else if (gradedCount > 0 && averageScore >= 75) {
      adviceText = 'EXCELLENT: You are meeting and exceeding academic benchmarks. Maintain this high calibre performance during hospital ward rotations.';
    }
    
    const splitAdvice = doc.splitTextToSize(adviceText, 172);
    doc.text(splitAdvice, 18, y + 12);
    
    // Signature block
    y += 36;
    doc.setDrawColor(203, 213, 225);
    doc.line(14, y, 80, y);
    doc.line(130, y, 196, y);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text('Student Signature / Acknowledgment', 14, y + 4);
    doc.text('KMTC Academic Registrar / Representative', 130, y + 4);
    
    // Document footer
    y += 14;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text('THIS REPORT IS AUTOMATICALLY GENERATED BY THE KMTC RADIOGRAPHY PORTAL AND IS SECURED FOR CLINICAL ATTACHMENT REVIEW.', 14, y);
    
    doc.save(`KMTC_Radiography_Progress_${user.regNumber.replace(/\//g, '_')}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span>My Curriculum Tracker</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review core Radiography modules assigned to Year {user.year} Semester {user.semester}. Record your scores and mark modules as revised.
          </p>
        </div>
        <button
          onClick={handleDownloadPDF}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all duration-150 cursor-pointer self-start sm:self-auto shrink-0"
          id="download-pdf-btn"
        >
          <Download className="w-4.5 h-4.5" />
          <span>Download PDF Report</span>
        </button>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="curriculum-table">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-4 px-6 w-16 text-center">Revised</th>
                <th className="py-4 px-4 w-28">Module Code</th>
                <th className="py-4 px-4">Module Name</th>
                <th className="py-4 px-4 w-32">Grade (0-100)</th>
                <th className="py-4 px-4 w-44">Remarks Engine</th>
                <th className="py-4 px-6 w-24 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
              {currentSemesterModules.map((module) => {
                const gradeRecord = grades.find(g => g.moduleCode === module.code);
                const isRevised = gradeRecord?.revised || false;
                const scoreStr = editingScores[module.code];
                const status = savingStatus[module.code] || 'idle';

                return (
                  <tr 
                    key={module.code}
                    className={`hover:bg-slate-50/50 transition duration-150 ${
                      isRevised ? 'bg-emerald-50/10' : ''
                    }`}
                  >
                    {/* Checkbox "Mark as Revised" */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => handleRevisedToggle(module.code, module.name, scoreStr, isRevised)}
                        className={`inline-flex items-center justify-center w-5 h-5 rounded-md border transition cursor-pointer ${
                          isRevised 
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm' 
                            : 'border-slate-300 hover:border-slate-400 text-transparent'
                        }`}
                        id={`revise-checkbox-${module.code}`}
                        title="Mark as Revised"
                      >
                        <CheckCircle className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                    </td>

                    {/* Module Code */}
                    <td className="py-4 px-4 font-mono font-bold text-xs text-blue-700">
                      {module.code}
                    </td>

                    {/* Module Name */}
                    <td className="py-4 px-4 font-medium text-slate-900">
                      <div className="flex flex-col">
                        <span>{module.name}</span>
                        {isRevised && (
                          <span className="text-[10px] text-emerald-600 font-semibold uppercase mt-0.5">
                            ✓ Revised Milestone Checked
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Grade Input */}
                    <td className="py-4 px-4">
                      <div className="relative flex items-center">
                        <input
                          type="text"
                          value={scoreStr}
                          onChange={(e) => handleScoreChange(module.code, e.target.value)}
                          onBlur={() => handleScoreBlurOrSubmit(module.code, module.name, isRevised)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleScoreBlurOrSubmit(module.code, module.name, isRevised);
                          }}
                          placeholder="--"
                          className="w-16 px-2 py-1 bg-slate-50 border border-slate-300 rounded-lg text-slate-950 text-center font-semibold font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-xs"
                          id={`score-input-${module.code}`}
                        />
                        <span className="text-[11px] text-slate-400 font-bold ml-1">%</span>
                      </div>
                    </td>

                    {/* Remarks Engine (computed or seeded) */}
                    <td className="py-4 px-4">
                      {gradeRecord?.remarks ? (
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-900 leading-none">
                            {gradeRecord.remarks}
                          </span>
                          <span className="text-[10px] text-slate-500 line-clamp-1 mt-1 leading-normal">
                            {gradeRecord.advice}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic font-medium">No score saved yet</span>
                      )}
                    </td>

                    {/* Sync Status Icon */}
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center">
                        {status === 'saving' && (
                          <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
                        )}
                        {status === 'saved' && (
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider border border-emerald-100">
                            Saved
                          </span>
                        )}
                        {status === 'error' && (
                          <AlertCircle className="w-4 h-4 text-red-500" title="Error saving" />
                        )}
                        {status === 'idle' && (
                          <span className="text-[10px] text-slate-400 font-semibold font-mono">
                            Synced
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Guide note card */}
      <div className="p-4 bg-blue-50 border border-blue-200 text-blue-900 rounded-2xl flex items-start gap-3">
        <GraduationCap className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed font-medium">
          <strong>Tip:</strong> Entering a score below <strong>50%</strong> will immediately trigger the Grade Warnings system, flagging that module as <em>At Risk</em> on your main Dashboard to prioritize your study efforts.
        </p>
      </div>
    </div>
  );
}
