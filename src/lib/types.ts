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
