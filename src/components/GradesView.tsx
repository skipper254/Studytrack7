/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Award, BookOpen, AlertCircle, Sparkles, RefreshCw } from 'lucide-react';
import { UserProfile, Grade } from '../types';
import { getModulesForSemester } from '../data/curriculum';
import { getRemarkAndAdvice } from '../utils/gradeEngine';

interface GradesViewProps {
  user: UserProfile;
  grades: Grade[];
  onUpdateGrade: (moduleCode: string, score: number, remarks: string, advice: string, revised: boolean) => Promise<void>;
}

export default function GradesView({ user, grades, onUpdateGrade }: GradesViewProps) {
  const currentSemesterModules = getModulesForSemester(user.year, user.semester);
  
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

  const [savingStatus, setSavingStatus] = useState<{ [code: string]: 'idle' | 'saving' | 'saved' }>( {});

  const handleScoreChange = (code: string, value: string) => {
    if (value === '' || /^\d+$/.test(value)) {
      const num = Number(value);
      if (value !== '' && (num < 0 || num > 100)) return;
      setEditingScores(prev => ({ ...prev, [code]: value }));
    }
  };

  const handleScoreSave = async (code: string, moduleName: string, revised: boolean) => {
    const scoreStr = editingScores[code];
    if (scoreStr === '') return;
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
      setSavingStatus(prev => ({ ...prev, [code]: 'idle' }));
    }
  };

  const getProgressStyles = (score: number) => {
    if (score < 50) {
      return {
        barColor: 'bg-red-500',
        textColor: 'text-red-700',
        badgeBg: 'bg-red-50 text-red-700 border-red-100'
      };
    } else if (score >= 50 && score <= 64) {
      return {
        barColor: 'bg-amber-500',
        textColor: 'text-amber-700',
        badgeBg: 'bg-amber-50 text-amber-700 border-amber-100'
      };
    } else if (score >= 65 && score <= 79) {
      return {
        barColor: 'bg-green-500',
        textColor: 'text-green-700',
        badgeBg: 'bg-green-50 text-green-700 border-green-100'
      };
    } else {
      return {
        barColor: 'bg-blue-600',
        textColor: 'text-blue-700',
        badgeBg: 'bg-blue-50 text-blue-700 border-blue-100'
      };
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Award className="w-5 h-5 text-blue-600" />
          <span>My Radiography Report Card</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Monitor grading profiles, review core Remarks engine feedback, and identify key adjustment advice on failing modules.
        </p>
      </div>

      {/* Grades Grid of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="grades-cards-grid">
        {currentSemesterModules.map((module) => {
          const gradeRecord = grades.find(g => g.moduleCode === module.code);
          const score = gradeRecord ? gradeRecord.score : 0;
          const isRevised = gradeRecord?.revised || false;
          const progressStyle = getProgressStyles(score);
          const status = savingStatus[module.code] || 'idle';
          const inputVal = editingScores[module.code];

          return (
            <div 
              key={module.code}
              className="bg-white border border-slate-200 rounded-2xl shadow-xs p-5 flex flex-col justify-between hover:shadow-md transition duration-150 relative"
            >
              {/* Badge & Code */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                    {module.code}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    Core Module
                  </span>
                </div>
                {gradeRecord && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${progressStyle.badgeBg}`}>
                    {gradeRecord.remarks}
                  </span>
                )}
              </div>

              {/* Title & Score Editor */}
              <div className="mb-4">
                <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{module.name}</h3>
                <div className="flex items-center gap-2.5 mt-3">
                  <div className="flex items-center">
                    <input
                      type="text"
                      value={inputVal}
                      onChange={(e) => handleScoreChange(module.code, e.target.value)}
                      onBlur={() => handleScoreSave(module.code, module.name, isRevised)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleScoreSave(module.code, module.name, isRevised);
                      }}
                      placeholder="--"
                      className="w-14 p-1 bg-slate-50 border border-slate-300 rounded-lg text-slate-950 text-center font-bold font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-xs"
                      id={`grade-score-input-${module.code}`}
                    />
                    <span className="text-xs font-semibold text-slate-400 ml-1">%</span>
                  </div>
                  
                  {status === 'saving' && (
                    <RefreshCw className="w-3.5 h-3.5 text-blue-500 animate-spin" />
                  )}
                  {status === 'saved' && (
                    <span className="text-[9px] font-bold bg-green-50 text-green-700 border border-green-100 px-1.5 py-0.5 rounded">
                      Saved
                    </span>
                  )}
                </div>
              </div>

              {/* Progress Meter bar */}
              <div className="space-y-1.5 mb-4">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                  <span>Score Weight</span>
                  <span className="font-mono">{score}/100</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${progressStyle.barColor}`}
                    style={{ width: `${Math.max(score, 5)}%` }}
                  />
                </div>
              </div>

              {/* Advice Box from Remark Rules */}
              {gradeRecord ? (
                <div className={`p-3 border rounded-xl text-xs flex gap-2 ${
                  score < 50 ? 'bg-red-50/50 border-red-100 text-red-950' :
                  score < 65 ? 'bg-amber-50/50 border-amber-100 text-amber-950' :
                  score < 80 ? 'bg-green-50/50 border-green-100 text-green-950' :
                  'bg-blue-50/50 border-blue-100 text-blue-950'
                }`}>
                  <div className="flex-shrink-0 mt-0.5">
                    {score < 50 ? (
                      <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                    )}
                  </div>
                  <p className="leading-relaxed font-medium">
                    {gradeRecord.advice}
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-400 italic font-medium">
                  Input a percentage score to activate evaluation insights.
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
