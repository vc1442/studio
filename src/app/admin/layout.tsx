'use client';

import { useUser } from '@/firebase';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { getFirestore, doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const schoolAlias = searchParams.get('school');
  const { firestore } = initializeFirebase();

  const adminRoleRef = user ? doc(firestore, 'roles_admin', user.uid) : null;
  const { data: adminRole, isLoading: isRoleLoading } = useDoc(adminRoleRef);
  
  useEffect(() => {
    if (isUserLoading || isRoleLoading) {
      // Still checking auth state, do nothing yet
      return;
    }

    if (!user) {
      // Not logged in, redirect
      if(schoolAlias) {
        router.replace(`/school/${schoolAlias}/admin/login`);
      } else {
        router.replace('/');
      }
      return;
    }

    // @ts-ignore
    if (!adminRole || adminRole.schoolAlias !== schoolAlias) {
      // Logged in, but not an admin for this school
      console.warn("Access denied. User is not an admin for this school.");
      router.replace('/');
      return;
    }
  }, [user, isUserLoading, adminRole, isRoleLoading, router, schoolAlias]);

  if (isUserLoading || isRoleLoading || !adminRole) {
    return <div>Loading...</div>; // Or a proper loading spinner
  }

  return <>{children}</>;
}


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
      <AuthGuard>{children}</AuthGuard>
  )
}
