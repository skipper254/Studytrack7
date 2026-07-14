/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  uid: string;
  regNumber: string;
  fullName: string;
  email: string;
  whatsappNumber: string;
  year: number; // 1 to 3
  semester: number; // 1 to 2
  role: 'student' | 'admin';
}

export interface AdminRole {
  userId: string;
  adminLevel: 'super' | 'classRep';
  assignedYear: number | null; // null for super admin
  assignedSemester: number | null; // null for super admin
}

export interface CurriculumModule {
  code: string;
  name: string;
  year: number;
  semester: number;
}

export interface Grade {
  id?: string;
  studentReg: string;
  moduleCode: string;
  semesterKey: string; // e.g. "Y1S1", "Y2S2"
  score: number; // 0 to 100
  remarks: string; // From Grade Engine
  advice: string; // From Grade Engine
  revised: boolean; // "Mark as Revised" checkbox
  updatedAt: any; // Timestamp
}

export interface StudentStats {
  studentReg: string;
  semesterKey: string;
  averageScore: number;
  modulesAtRisk: number;
  overallStatus: 'Excellent' | 'Good' | 'At Risk' | 'Critical';
}

export interface AcademicEvent {
  id?: string;
  title: string;
  description: string;
  eventType: 'academic' | 'social';
  moduleCode?: string; // Optional linked curriculum code
  date: string; // ISO date string
  targetYear: number;
  targetSemester: number;
  createdBy: string; // creator name or UID
  createdAt: any;
}

export interface Roster {
  id?: string;
  title: string;
  year: number;
  semester: number;
  googleSheetUrl: string;
  effectiveDate: string; // ISO date
  uploadedBy: string;
  isActive: boolean;
  createdAt: any;
}

export interface ChatRoom {
  id: string; // room id, e.g., "Y1S1_GENERAL" or module code
  roomName: string;
  roomType: 'module' | 'year';
  moduleCode?: string;
  targetYear: number;
  targetSemester: number;
}

export interface ChatMessage {
  id?: string;
  roomId: string;
  senderReg: string;
  senderName: string;
  text: string;
  timestamp: any;
}

export interface ChatMember {
  roomId: string;
  studentReg: string;
  joinedAt: any;
}
