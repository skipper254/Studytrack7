/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PastPaper {
  id: string;
  title: string;
  year: number;
  semester: number;
  moduleCode: string;
  url: string;
}

export const INITIAL_PAST_PAPERS: PastPaper[] = [
  {
    id: 'pp-01',
    title: 'HAP 101 - Human Anatomy and Physiology I Main Exam 2023',
    year: 1,
    semester: 1,
    moduleCode: 'HAP 101',
    url: 'https://docs.google.com/viewer?url=https://www.orau.org/health-physics-museum/files/library/manuals/radiation-safety-manual.pdf'
  },
  {
    id: 'pp-02',
    title: 'PHY 101 - Radiation Physics I Continuous Assessment Test (CAT) 2023',
    year: 1,
    semester: 1,
    moduleCode: 'PHY 101',
    url: 'https://docs.google.com/viewer?url=https://www.orau.org/health-physics-museum/files/library/manuals/radiation-safety-manual.pdf'
  },
  {
    id: 'pp-03',
    title: 'ITM 101 - Introduction to Medical Imaging Final Examination 2023',
    year: 1,
    semester: 1,
    moduleCode: 'ITM 101',
    url: 'https://docs.google.com/viewer?url=https://www.orau.org/health-physics-museum/files/library/manuals/radiation-safety-manual.pdf'
  },
  {
    id: 'pp-04',
    title: 'HAP 102 - Anatomy II End of Semester Exam 2024',
    year: 1,
    semester: 2,
    moduleCode: 'HAP 102',
    url: 'https://docs.google.com/viewer?url=https://www.orau.org/health-physics-museum/files/library/manuals/radiation-safety-manual.pdf'
  },
  {
    id: 'pp-05',
    title: 'PHY 102 - Radiation Physics II Main Exam 2024',
    year: 1,
    semester: 2,
    moduleCode: 'PHY 102',
    url: 'https://docs.google.com/viewer?url=https://www.orau.org/health-physics-museum/files/library/manuals/radiation-safety-manual.pdf'
  },
  {
    id: 'pp-06',
    title: 'RAD 201 - Radiographic Technique I Examination 2025',
    year: 2,
    semester: 1,
    moduleCode: 'RAD 201',
    url: 'https://docs.google.com/viewer?url=https://www.orau.org/health-physics-museum/files/library/manuals/radiation-safety-manual.pdf'
  },
  {
    id: 'pp-07',
    title: 'BIO 201 - Radiation Biology & Protection CAT 2025',
    year: 2,
    semester: 1,
    moduleCode: 'BIO 201',
    url: 'https://docs.google.com/viewer?url=https://www.orau.org/health-physics-museum/files/library/manuals/radiation-safety-manual.pdf'
  },
  {
    id: 'pp-08',
    title: 'RAD 301 - Specialized Imaging modalities CT/MRI Revision Paper 2025',
    year: 3,
    semester: 1,
    moduleCode: 'RAD 301',
    url: 'https://docs.google.com/viewer?url=https://www.orau.org/health-physics-museum/files/library/manuals/radiation-safety-manual.pdf'
  }
];

export interface RosterData {
  id: string;
  title: string;
  year: number;
  semester: number;
  googleSheetUrl: string;
  effectiveDate: string;
  uploadedBy: string;
  isActive: boolean;
}

export const INITIAL_ROSTERS: RosterData[] = [
  {
    id: 'rost-01',
    title: 'Year 1 Semester 1 - Block Lectures Timetable (June 2026)',
    year: 1,
    semester: 1,
    googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUYqgeb78FC16oGwxNY/edit',
    effectiveDate: '2026-06-01',
    uploadedBy: 'Admin - Class Coordinator',
    isActive: true
  },
  {
    id: 'rost-02',
    title: 'Year 2 Semester 1 - Clinical Attachment Rotation (May 2026)',
    year: 2,
    semester: 1,
    googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUYqgeb78FC16oGwxNY/edit',
    effectiveDate: '2026-05-15',
    uploadedBy: 'Admin - Clinical Coordinator',
    isActive: true
  },
  {
    id: 'rost-03',
    title: 'Year 3 Semester 1 - Ultrasound Clinical Roster (June 2026)',
    year: 3,
    semester: 1,
    googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUYqgeb78FC16oGwxNY/edit',
    effectiveDate: '2026-06-10',
    uploadedBy: 'Super Admin',
    isActive: true
  }
];
