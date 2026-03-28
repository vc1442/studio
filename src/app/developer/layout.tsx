'use client';

import { useUser, useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { doc } from 'firebase/firestore';
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { LayoutDashboard, School, Users, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getAuth, signOut } from 'firebase/auth';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const developerRoleRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    // Check the 'roles_developer' collection as requested
    return doc(firestore, 'roles_developer', user.uid);
  }, [user, firestore]);

  const { data: developerRole, isLoading: isRoleLoading } = useDoc(developerRoleRef);
  
  useEffect(() => {
    if (isUserLoading || isRoleLoading) {
      return;
    }

    if (!user) {
      router.replace(`/developer/login`);
      return;
    }
    
    if (!developerRole) {
      // This state is reached if the user is logged in but their UID is not in the roles_developer collection.
      // The UI will guide them on how to fix it.
      return;
    }

  }, [user, isUserLoading, developerRole, isRoleLoading, router]);

  if (isUserLoading || isRoleLoading) {
    return <div className="flex h-screen items-center justify-center bg-slate-100 text-slate-600">Verifying permissions...</div>;
  }
  
  if (developerRole) {
    return <>{children}</>;
  }
  
  // This UI now correctly shows when the user is authenticated but not authorized.
  return (
      <div className="flex h-screen items-center justify-center bg-red-50 text-red-800 p-8">
          <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">Permission Error</h1>
              <p className="mb-2">Your account is authenticated, but we could not verify your developer permissions in the database.</p>
              <p className="mb-4">Please ensure a document exists in the <code className="bg-red-200 p-1 rounded">roles_developer</code> collection with the following Document ID:</p>
              <p className="font-mono bg-white p-2 rounded border border-red-200 text-sm">{user?.uid || 'Loading user ID...'}</p>
          </div>
      </div>
  );
}


export default function DeveloperLayout({
  children,
}: {
  children: React.ReactNode
}) {
    const pathname = usePathname();
    const router = useRouter();
    const handleLogout = () => {
        const auth = getAuth();
        signOut(auth).then(() => {
            window.location.href = '/';
        });
    };

    // If the user is on the login page, show it directly without the guarded layout.
    if (pathname === '/developer/login') {
        return <>{children}</>;
    }

  // For all other developer pages, use the protected layout with the sidebar.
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
                <SidebarMenuButton onClick={() => router.push('/developer')} isActive={pathname === '/developer'} tooltip="School Requests">
                  <School/>
                  <span>School Requests</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => router.push('/developer/manage-users')} isActive={pathname === '/developer/manage-users'} tooltip="Manage Schools">
                  <School/>
                  <span>Manage Schools</span>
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
