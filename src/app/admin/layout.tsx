'use client';

import { useUser, useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { doc } from 'firebase/firestore';
import Image from 'next/image';
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from '@/components/ui/sidebar';
import { LayoutDashboard, Users, UserPlus, FilePenLine, Monitor, Sheet, FileText, Contact, Scaling, Settings, KeyRound, LogOut, Menu, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getAuth, signOut } from 'firebase/auth';
import type { School } from '@/lib/types';
import { usePathname } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"


function AuthGuard({ children, setSchool }: { children: React.ReactNode, setSchool: (school: School | null) => void }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const schoolAlias = searchParams.get('school');
  const firestore = useFirestore();

  // Fetch Admin Role
  const adminRoleRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'roles_admin', user.uid);
  }, [user, firestore]);
  const { data: adminRole, isLoading: isRoleLoading } = useDoc(adminRoleRef);

  // Fetch School Data
  const schoolRef = useMemoFirebase(() => {
    if (!schoolAlias || !firestore) return null;
    return doc(firestore, 'schools', schoolAlias);
  }, [schoolAlias, firestore]);
  const { data: schoolData, isLoading: isSchoolLoading } = useDoc<School>(schoolRef);

  useEffect(() => {
    const isLoading = isUserLoading || isRoleLoading || isSchoolLoading;
    if (isLoading) return;

    if (!user) {
      const path = schoolAlias ? `/school/${schoolAlias}/admin/login` : '/';
      router.replace(path);
      return;
    }

    // @ts-ignore
    const isAdmin = adminRole && adminRole.schoolAlias === schoolAlias;
    if (!isAdmin) {
      console.warn("Access denied. User is not an admin for this school.");
      router.replace('/');
      return;
    }
    
    // @ts-ignore
    setSchool(schoolData);

  }, [user, isUserLoading, adminRole, isRoleLoading, schoolData, isSchoolLoading, router, schoolAlias, setSchool]);

  const isLoading = isUserLoading || isRoleLoading || isSchoolLoading;
  // @ts-ignore
  const isAdmin = adminRole && adminRole.schoolAlias === schoolAlias;

  if (isLoading || !isAdmin || !schoolData) {
    return <div className="flex h-screen items-center justify-center">Loading Admin Portal...</div>;
  }

  return <>{children}</>;
}


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [school, setSchool] = useState<School | null>(null);
  const { user } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const schoolAlias = searchParams.get('school');

  const handleLogout = () => {
    const auth = getAuth();
    signOut(auth).then(() => {
      window.location.href = `/school/${schoolAlias}`;
    });
  };

  const isActive = (href: string) => {
    const hrefPathname = href.split('?')[0];

    // The dashboard is a special case at the root of the admin section.
    // It's active only if the current pathname is exactly '/admin' or '/admin/'.
    if (hrefPathname === '/admin') {
      return pathname === '/admin' || pathname === '/admin/';
    }

    // For all other pages, check if the current pathname starts with the link's pathname.
    // This correctly handles nested routes.
    return pathname.startsWith(hrefPathname);
  };
  
  const menuItems = [
    { href: `/admin?school=${schoolAlias}`, icon: LayoutDashboard, label: 'Dashboard' },
    { href: `/admin/register-students?school=${schoolAlias}`, icon: UserPlus, label: 'Register Students' },
    { href: `/admin/record-marks?school=${schoolAlias}`, icon: FilePenLine, label: 'Record Marks' },
    { href: `/admin/monitor-marks?school=${schoolAlias}`, icon: Monitor, label: 'Monitor Marks' },
    { href: `/admin/broadsheets?school=${schoolAlias}`, icon: Sheet, label: 'Broadsheets' },
    { href: `/admin/individual-reports?school=${schoolAlias}`, icon: FileText, label: 'Individual Reports' },
    { href: `/admin/manage-parents?school=${schoolAlias}`, icon: Contact, label: 'Manage Parents' },
    { href: `/admin/grade-boundaries?school=${schoolAlias}`, icon: Scaling, label: 'Grade Boundaries' },
    { href: `/admin/career-encyclopedia?school=${schoolAlias}`, icon: BookOpen, label: 'Career Encyclopedia' },
    { href: `/admin/manage-credentials?school=${schoolAlias}`, icon: KeyRound, label: 'Manage Credentials'},
    { href: `/admin/settings?school=${schoolAlias}`, icon: Settings, label: 'Settings' },
  ];

  return (
    <AuthGuard setSchool={setSchool}>
      <SidebarProvider>
        <div className="flex min-h-screen bg-slate-50">
          <Sidebar>
            <SidebarHeader>
              <div className="flex items-center gap-3 p-3">
                  {school?.logoUrl && <Image src={school.logoUrl} alt={`${school.name} Logo`} width={40} height={40} className="rounded-lg" />}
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
    </AuthGuard>
  )
}
