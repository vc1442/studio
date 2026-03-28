'use client';

import { useUser, useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { doc } from 'firebase/firestore';
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { LayoutDashboard, School, Users, LogOut, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getAuth, signOut } from 'firebase/auth';
import { usePathname } from 'next/navigation';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const [authError, setAuthError] = useState<string | null>(null);

  const superAdminRoleRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'superAdmins', user.uid);
  }, [user, firestore]);

  const { data: superAdminRole, isLoading: isRoleLoading, error: roleError } = useDoc(superAdminRoleRef);
  
  useEffect(() => {
    setAuthError(null);
    if (isUserLoading || isRoleLoading) {
      return;
    }

    if (!user) {
      router.replace(`/developer/login`);
      return;
    }

    if (roleError) {
      setAuthError(`A database error occurred while checking permissions: ${roleError.message}`);
      return;
    }

    if (!superAdminRole) {
      const detailedError = `Access Denied. Your account (UID: ${user.uid}) lacks Super Admin permissions. The app is checking for a document at the path: /superAdmins/${user.uid}. Please ensure this exact document exists in your Firestore database to grant access.`;
      setAuthError(detailedError);
      return;
    }
  }, [user, isUserLoading, superAdminRole, isRoleLoading, roleError, router]);

  if (isUserLoading || isRoleLoading) {
    return <div className="flex h-screen items-center justify-center bg-slate-100 text-slate-600">Loading Developer Portal...</div>;
  }
  
  if (authError) {
     return (
        <div className="flex h-screen items-center justify-center bg-slate-100 p-4">
            <div className="w-full max-w-md text-center bg-white p-8 rounded-2xl shadow-xl border border-red-200">
                <AlertTriangle className="mx-auto h-12 w-12 text-red-500" />
                <h1 className="mt-4 text-2xl font-black text-red-600">Permission Error</h1>
                <p className="mt-4 text-slate-600 text-sm">{authError}</p>
                <Button variant="destructive" onClick={() => router.replace('/')} className="mt-6">
                    Go to Homepage
                </Button>
            </div>
        </div>
     );
  }

  if (superAdminRole) {
    return <>{children}</>;
  }
  
  return <div className="flex h-screen items-center justify-center bg-slate-100 text-slate-600">Verifying permissions...</div>;
}


export default function DeveloperLayout({
  children,
}: {
  children: React.ReactNode
}) {
    const pathname = usePathname();
    const handleLogout = () => {
        const auth = getAuth();
        signOut(auth).then(() => {
            window.location.href = '/';
        });
    };

  return (
    <AuthGuard>
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2 p-2">
                <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground">
                    <LayoutDashboard className="w-5 h-5"/>
                </div>
                 <h2 className="text-lg font-bold">Dev Panel</h2>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton href="/developer" isActive={pathname === '/developer'} tooltip="School Requests">
                  <School/>
                  <span>School Requests</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton href="/developer/manage-users" isActive={pathname === '/developer/manage-users'} tooltip="Manage Users">
                  <Users/>
                  <span>Manage Users</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-slate-50">
            <div className="flex items-center justify-between mb-4">
                <SidebarTrigger />
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                    <LogOut className="w-4 h-4 mr-2"/>
                    Log Out
                </Button>
            </div>
            {children}
        </main>
      </SidebarProvider>
    </AuthGuard>
  )
}
