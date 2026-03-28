import { Timestamp } from 'firebase/firestore';

export type SchoolRequest = {
  id: string;
  schoolName: string;
  schoolAlias: string;
  schoolAddress: string;
  schoolLogoUrl: string;
  adminFullName: string;
  adminEmail: string;
  adminPhoneNumber: string;
  adminUserId: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt?: Timestamp; // Make optional as it's server-generated
};

export type School = {
  id: string;
  name: string;
  address: string;
  logoUrl: string;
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

export type StudentWithMarks = {
  id: string;
  studentIdentifier: string;
  fullName: string;
  gender: 'Male' | 'Female';
  marks: {
    [subjectCode: string]: Mark;
  };
  totalScore?: number;
  averageScore?: number;
  rank?: number;
  pass?: boolean;
};
