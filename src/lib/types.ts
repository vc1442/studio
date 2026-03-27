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
