'use client';

import { useUser, useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { doc } from 'firebase/firestore';
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { LayoutDashboard, School, Users, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getAuth, signOut } from 'firebase/auth';
import { usePathname } from 'next/navigation';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const developerRoleRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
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
      console.warn("Access denied. User is not a developer.");
      router.replace('/');
      return;
    }
  }, [user, isUserLoading, developerRole, isRoleLoading, router]);

  if (isUserLoading || isRoleLoading || !developerRole) {
    return <div className="flex h-screen items-center justify-center">Loading Developer Portal...</div>;
  }

  return <>{children}</>;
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
            // Redirect to home page after logout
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
