'use client';

import { useUser, useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { doc } from 'firebase/firestore';
import Image from 'next/image';
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from '@/components/ui/sidebar';
import { LayoutDashboard, Users, UserPlus, FilePenLine, Monitor, Sheet, FileText, Contact, Scaling, Settings, LogOut, Menu, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getAuth, signOut } from 'firebase/auth';
import type { School } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { AdminProvider } from '@/context/AdminContext';


function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const firestore = useFirestore();

  // We need to wait for the searchParams to be ready.
  // A loading state helps prevent premature checks.
  const [isParamsReady, setIsParamsReady] = useState(false);
  const [schoolAlias, setSchoolAlias] = useState<string | null>(null);

  useEffect(() => {
    const alias = searchParams.get('school');
    if (alias) {
      setSchoolAlias(alias);
      setIsParamsReady(true);
    } else {
        // If there's no alias in the params at all, we can consider it "ready"
        setIsParamsReady(true); 
    }
  }, [searchParams]);

  const adminRoleRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'roles_admin', user.uid);
  }, [user, firestore]);

  const { data: adminRole, isLoading: isRoleLoading, error: roleError } = useDoc(adminRoleRef);
  
  // Clean, sequential redirection logic inside a useEffect hook.
  useEffect(() => {
    // Don't do anything until all initial data is loaded.
    if (isUserLoading || !isParamsReady) {
      return; 
    }

    // After loading, if there's no alias, it's an invalid URL. Go home.
    if (!schoolAlias) {
      console.log("AuthGuard: No school alias in URL. Redirecting home.");
      router.replace(`/`);
      return;
    }

    // If there's an alias but no user, go to the login page for that school.
    if (!user) {
      console.log("AuthGuard: No user found. Redirecting to login.");
      router.replace(`/school/${schoolAlias}/admin/login`);
      return;
    }
    
    // If we have a user and alias, but are still waiting for the role, do nothing yet.
    if (isRoleLoading) {
        return;
    }

    // Now we have all data. Perform final checks.
    if (roleError) {
      console.error("AuthGuard: Permission error fetching admin role.", roleError);
      router.replace(`/school/${schoolAlias}/admin/login`);
      return;
    }
    
    if (!adminRole) {
      console.warn(`AuthGuard: Access Denied. Reason: Admin role document not found for UID: ${user.uid}`);
      router.replace(`/school/${schoolAlias}/admin/login`);
      return;
    }
    
    const dbSchoolAlias = adminRole.schoolAlias?.trim().toLowerCase();
    const urlSchoolAlias = schoolAlias.trim().toLowerCase();

    if (dbSchoolAlias !== urlSchoolAlias) {
      console.warn("AuthGuard: Access Denied. Reason: Alias mismatch.", { urlAlias: urlSchoolAlias, dbAlias: dbSchoolAlias });
      router.replace(`/school/${schoolAlias}/admin/login`);
      return;
    }

  }, [user, isUserLoading, adminRole, isRoleLoading, roleError, schoolAlias, isParamsReady, router]);

  // --- Rendering Logic ---

  // Unified loading state while we wait for auth and URL params.
  if (isUserLoading || !isParamsReady) {
    return <div className="flex h-screen items-center justify-center">Initializing Admin Portal...</div>;
  }
  
  // Show loading state while fetching the admin role.
  if (user && schoolAlias && isRoleLoading) {
     return <div className="flex h-screen items-center justify-center">Verifying permissions...</div>;
  }

  // If all checks passed and we have the data, render the children.
  if (user && adminRole && schoolAlias && adminRole.schoolAlias.trim().toLowerCase() === schoolAlias.trim().toLowerCase()) {
    return <>{children}</>;
  }

  // Fallback state to show while the redirect is in flight.
  return <div className="flex h-screen items-center justify-center">Access Denied. Redirecting...</div>;
}


function AdminPageContent({ children }: { children: React.ReactNode }) {
  const [school, setSchool] = useState<School | null>(null);
  const { user } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const firestore = useFirestore();
  const schoolAlias = searchParams.get('school')!;

  const schoolRef = useMemoFirebase(() => {
    return doc(firestore, 'schools', schoolAlias.trim().toLowerCase());
  }, [schoolAlias, firestore]);
  const { data: schoolData, isLoading: isSchoolLoading } = useDoc<School>(schoolRef);

  useEffect(() => {
    if (schoolData) {
      setSchool(schoolData);
    }
  }, [schoolData]);

  const handleLogout = () => {
    const auth = getAuth();
    signOut(auth).then(() => {
      window.location.href = schoolAlias ? `/school/${schoolAlias}` : '/';
    });
  };

  const isActive = (href: string) => {
    const currentPath = pathname + (searchParams.toString() ? '?' + searchParams.toString() : '');
    return currentPath === href;
  };
  
  const menuItems = [
    { href: `/admin?school=${schoolAlias}`, icon: LayoutDashboard, label: 'Dashboard' },
    { href: `/admin/register-students?school=${schoolAlias}`, icon: UserPlus, label: 'Register Students' },
    { href: `/admin/record-marks?school=${schoolAlias}`, icon: FilePenLine, label: 'Record Marks' },
    { href: `/admin/monitor-marks?school=${schoolAlias}`, icon: Monitor, label: 'Monitor Marks' },
    { href: `/admin/olevel-broadsheet?school=${schoolAlias}`, icon: Sheet, label: 'O-Level Broadsheet' },
    { href: `/admin/alevel-broadsheet?school=${schoolAlias}`, icon: Sheet, label: 'A-Level Broadsheet' },
    { href: `/admin/individual-reports?school=${schoolAlias}`, icon: FileText, label: 'Individual Reports' },
    { href: `/admin/manage-parents?school=${schoolAlias}`, icon: Contact, label: 'Manage Parents' },
    { href: `/admin/career-encyclopedia?school=${schoolAlias}`, icon: BookOpen, label: 'Career Encyclopedia'},
    { href: `/admin/grade-boundaries?school=${schoolAlias}`, icon: Scaling, label: 'Grade Boundaries' },
    { href: `/admin/settings?school=${schoolAlias}`, icon: Settings, label: 'Settings' },
  ];

  if (isSchoolLoading || !school) {
    return <div className="flex h-screen items-center justify-center">Loading School Data...</div>;
  }

  return (
    <AdminProvider school={school}>
        <SidebarProvider>
          <div className="flex min-h-screen bg-slate-50">
            <Sidebar>
              <SidebarHeader>
                <div className="flex items-center gap-3 p-3">
                    {school?.logoUrl && <Image src={school.logoUrl} alt={`${school.name} Logo`} width={40} height={40} className="rounded-lg object-cover" />}
                    <div className="flex flex-col">
                      <h2 className="text-sm font-bold text-slate-800 leading-tight">{school?.name}</h2>
                      <p className="text-xs text-slate-500">Admin Portal</p>
                    </div>
                </div>
              </SidebarHeader>
              <SidebarContent>
                <SidebarMenu>
                  {menuItems.map(item => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton 
                        onClick={() => router.push(item.href)}
                        isActive={isActive(item.href)} 
                        tooltip={item.label}
                      >
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarContent>
              <SidebarFooter>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="flex items-center justify-start gap-3 w-full p-3 h-auto">
                        <Avatar className="h-9 w-9">
                            {user?.photoURL && <AvatarImage src={user.photoURL} alt="User avatar" />}
                            <AvatarFallback>{user?.email?.[0].toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="text-left group-data-[collapsible=icon]:hidden">
                              <p className="text-sm font-medium truncate">{user?.displayName || user?.email}</p>
                              <p className="text-xs text-muted-foreground">Administrator</p>
                          </div>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none">{user?.displayName || 'Admin'}</p>
                          <p className="text-xs leading-none text-muted-foreground">
                            {user?.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
              </SidebarFooter>
            </Sidebar>
            
            <main className="flex-1">
              <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-white/80 backdrop-blur-lg px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 py-4">
                  <SidebarTrigger className="md:hidden">
                      <Menu className="h-5 w-5" />
                  </SidebarTrigger>
                  <div className="flex-1">
                      {/* Header content can go here if needed */}
                  </div>
              </header>
              <div className="p-4 sm:p-6">
                  {children}
              </div>
            </main>
          </div>
        </SidebarProvider>
      </AdminProvider>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthGuard>
      <AdminPageContent>
        {children}
      </AdminPageContent>
    </AuthGuard>
  )
}
