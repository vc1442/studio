'use client';

import { useUser, useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { doc } from 'firebase/firestore';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const schoolAlias = searchParams.get('school');
  const firestore = useFirestore();

  const adminRoleRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'roles_admin', user.uid);
  }, [user, firestore]);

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

  // @ts-ignore
  if (isUserLoading || isRoleLoading || !adminRole || adminRole.schoolAlias !== schoolAlias) {
    return <div className="flex h-screen items-center justify-center">Loading Admin Portal...</div>;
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
