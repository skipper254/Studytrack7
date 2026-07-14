/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Grade, StudentStats } from '../types';

export function getRemarkAndAdvice(score: number, moduleName: string): { remark: string; advice: string } {
  if (score < 50) {
    return {
      remark: "🔴 Below Average (Fail)",
      advice: `⚠️ You are below the pass mark (50%). Join the ${moduleName} Study Hub, review Google Drive notes, and speak to your lecturer.`
    };
  } else if (score >= 50 && score <= 64) {
    return {
      remark: "🟡 Average (Pass)",
      advice: `✅ You passed, but you're in the danger zone. Focus on past papers for this module to secure a higher grade.`
    };
  } else if (score >= 65 && score <= 79) {
    return {
      remark: "🟢 Good",
      advice: "🌟 Good work! Keep this momentum to push for a distinction."
    };
  } else {
    return {
      remark: "💎 Excellent",
      advice: "🏆 Outstanding! Consider mentoring peers in the Study Hub."
    };
  }
}

export function computeSemesterStats(
  grades: Grade[],
  semesterKey: string,
  studentReg: string,
  totalModulesCount: number = 5
): StudentStats {
  const semesterGrades = grades.filter(g => g.semesterKey === semesterKey);
  
  if (semesterGrades.length === 0) {
    return {
      studentReg,
      semesterKey,
      averageScore: 0,
      modulesAtRisk: 0,
      overallStatus: 'Good'
    };
  }

  const sum = semesterGrades.reduce((acc, curr) => acc + curr.score, 0);
  const averageScore = Math.round((sum / semesterGrades.length) * 10) / 10;
  
  const modulesAtRisk = semesterGrades.filter(g => g.score < 50).length;

  let overallStatus: 'Excellent' | 'Good' | 'At Risk' | 'Critical';
  if (averageScore < 50) {
    overallStatus = 'Critical';
  } else if (modulesAtRisk > 0) {
    overallStatus = 'At Risk';
  } else if (averageScore >= 80) {
    overallStatus = 'Excellent';
  } else {
    overallStatus = 'Good'; // Covers 50 - 79
  }

  return {
    studentReg,
    semesterKey,
    averageScore,
    modulesAtRisk,
    overallStatus
  };
}
