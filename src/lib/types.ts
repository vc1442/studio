import { Timestamp } from 'firebase/firestore';

export type SchoolRequest = {
  id: string;
  schoolName: string;
  schoolAlias: string;
  schoolAddress: string;
  schoolLogoUrl: string; // Should be base64 string
  adminFullName: string;
  adminEmail: string;
  adminPhoneNumber: string;
  adminUserId: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt?: Timestamp; // Make optional as it's server-generated
};

export type School = {
  id: string; // The alias
  name: string;
  address: string;
  logoUrl: string; // Can be a base64 data URL
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type UserProfile = {
    id: string;
    fullName: string;
    email: string;
    phoneNumber: string;
    isTeacher: boolean;
    schoolAlias: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
};

export type TeacherSubjectAssignment = {
  id: string;
  teacherId: string;
  subjectId: string;
  schoolAlias: string;
  academicYearId: string;
  assignedAt: Timestamp;
};


// For Broadsheet and Monitoring
export type Subject = {
  code: string;
  name: string;
  abbr: string;
  teacher?: { name: string; phone: string; };
};

export type Mark = {
  score: number;
  grade: string;
  teacherId?: string;
  submittedAt?: Date;
};

export type Student = {
    id: string; // Firestore document ID
    studentId?: string; // The human-readable ID, e.g. GHSB-F5A-01. Optional.
    name: string;
    sex: 'M' | 'F';
    class: string; // e.g., 'FORM FIVE ARTS'
    schoolAlias: string;
    series?: string; // e.g., 'S1' for A-Level
    parentName?: string;
    parentPhone?: string;
    residence?: string;
};


export type StudentWithMarks = {
  id: string; // Document ID
  studentId?: string;
  fullName: string;
  sex: 'M' | 'F';
  marks: {
    [subjectCode: string]: Mark;
  };
  totalScore?: number;
  averageScore?: number;
  rank?: number;
  totalPoints?: number;
  papersSat?: number;
  papersPassed?: number;
  status?: 'PASS' | 'FAIL';
  gradeCounts?: Record<string, number>;
  pass?: boolean;
};

export type AcademicLevel = 'O-Level' | 'A-Level';
