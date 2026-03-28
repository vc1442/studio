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

  const schoolAlias = searchParams.get('school');

  const adminRoleRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'roles_admin', user.uid);
  }, [user, firestore]);

  const { data: adminRole, isLoading: isRoleLoading } = useDoc(adminRoleRef);
  
  // ---- All hooks have been called. Now we can perform conditional rendering & redirects. ----

  if (isUserLoading) {
    return <div className="flex h-screen items-center justify-center">Initializing Admin Portal...</div>;
  }

  // After user loading is complete, check for school alias.
  // If it's missing, the user landed on /admin without the proper query param.
  if (!schoolAlias) {
    router.replace(`/`);
    return <div className="flex h-screen items-center justify-center">Invalid access. Redirecting home...</div>;
  }

  if (!user) {
    router.replace(`/school/${schoolAlias}/admin/login`);
    return <div className="flex h-screen items-center justify-center">Redirecting to login...</div>;
  }

  // If we have a user but are still fetching their role, show a loading state.
  if (isRoleLoading) {
    return <div className="flex h-screen items-center justify-center">Verifying permissions...</div>;
  }

  const dbSchoolAlias = adminRole?.schoolAlias?.trim().toLowerCase();
  const urlSchoolAlias = schoolAlias.trim().toLowerCase();
  
  if (!adminRole || !dbSchoolAlias || dbSchoolAlias !== urlSchoolAlias) {
      console.warn("Access denied. User is not an admin for this school or role mismatch.", {
        urlAlias: urlSchoolAlias,
        dbAlias: dbSchoolAlias,
      });
      router.replace(`/school/${schoolAlias}/admin/login`);
      return <div className="flex h-screen items-center justify-center">Access Denied. Redirecting...</div>;
  }
  
  return <>{children}</>;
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
