/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumModule } from '../types';

export const RADIOGRAPHY_CURRICULUM: CurriculumModule[] = [
  // Year 1, Semester 1
  { code: 'HAP 101', name: 'Human Anatomy and Physiology I', year: 1, semester: 1 },
  { code: 'PHY 101', name: 'Radiation Physics I', year: 1, semester: 1 },
  { code: 'ITM 101', name: 'Introduction to Medical Imaging', year: 1, semester: 1 },
  { code: 'MAT 101', name: 'Basic Mathematics', year: 1, semester: 1 },
  { code: 'COM 101', name: 'Communication Skills', year: 1, semester: 1 },

  // Year 1, Semester 2
  { code: 'HAP 102', name: 'Human Anatomy and Physiology II', year: 1, semester: 2 },
  { code: 'PHY 102', name: 'Radiation Physics II', year: 1, semester: 2 },
  { code: 'RAD 102', name: 'Radiographic Imaging I', year: 1, semester: 2 },
  { code: 'PAT 102', name: 'General Pathology', year: 1, semester: 2 },
  { code: 'CSC 102', name: 'Computer Applications in Medicine', year: 1, semester: 2 },

  // Year 2, Semester 1
  { code: 'RAD 201', name: 'Radiographic Technique I', year: 2, semester: 1 },
  { code: 'BIO 201', name: 'Radiation Biology & Protection', year: 2, semester: 1 },
  { code: 'IMG 201', name: 'Imaging Equipment I', year: 2, semester: 1 },
  { code: 'PAT 201', name: 'Systematic Pathology', year: 2, semester: 1 },
  { code: 'APP 201', name: 'Clinical Attachment I', year: 2, semester: 1 },

  // Year 2, Semester 2
  { code: 'RAD 202', name: 'Radiographic Technique II', year: 2, semester: 2 },
  { code: 'IMG 202', name: 'Imaging Equipment II', year: 2, semester: 2 },
  { code: 'PHA 202', name: 'Pharmacology & Contrast Media', year: 2, semester: 2 },
  { code: 'ETH 202', name: 'Medical Law and Ethics', year: 2, semester: 2 },
  { code: 'APP 202', name: 'Clinical Attachment II', year: 2, semester: 2 },

  // Year 3, Semester 1
  { code: 'RAD 301', name: 'Specialized Imaging Modalities (CT/MRI)', year: 3, semester: 1 },
  { code: 'RAD 302', name: 'Ultrasound Imaging', year: 3, semester: 1 },
  { code: 'RES 301', name: 'Research Methodology', year: 3, semester: 1 },
  { code: 'APP 301', name: 'Clinical Attachment III', year: 3, semester: 1 },

  // Year 3, Semester 2
  { code: 'RAD 303', name: 'Nuclear Medicine & Radiotherapy', year: 3, semester: 2 },
  { code: 'RES 302', name: 'Research Project', year: 3, semester: 2 },
  { code: 'APP 302', name: 'Clinical Attachment IV & Exam Review', year: 3, semester: 2 }
];

export function getModulesForSemester(year: number, semester: number): CurriculumModule[] {
  return RADIOGRAPHY_CURRICULUM.filter(m => m.year === year && m.semester === semester);
}

export function getModuleByCode(code: string): CurriculumModule | undefined {
  return RADIOGRAPHY_CURRICULUM.find(m => m.code === code);
}
