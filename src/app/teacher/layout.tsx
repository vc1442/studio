'use client';

import { useUser } from '@/firebase';
import { useRouter, useSearchParams } from 'next/navigation';
import { getAuth, signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const schoolAlias = searchParams.get('school');

  if (isUserLoading) {
    return <div className="flex h-screen items-center justify-center">Initializing Teacher Portal...</div>;
  }

  if (!user) {
    const loginPath = schoolAlias ? `/school/${schoolAlias}/teacher/login` : '/';
    router.replace(loginPath);
    return <div className="flex h-screen items-center justify-center">Redirecting to login...</div>;
  }

  // A basic check to see if the user is a teacher could be added here later
  // by fetching their user profile document.

  return <>{children}</>;
}


export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user } = useUser();
  const searchParams = useSearchParams();
  const schoolAlias = searchParams.get('school');
  
  const handleLogout = () => {
    const auth = getAuth();
    signOut(auth).then(() => {
      window.location.href = schoolAlias ? `/school/${schoolAlias}` : '/';
    });
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white border-b sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
                 <div>
                    <h1 className="text-xl font-bold text-slate-800">Teacher Dashboard</h1>
                    <p className="text-sm text-slate-500">{user?.email}</p>
                </div>
                <Button variant="ghost" onClick={handleLogout}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                </Button>
            </div>
        </header>
        <main className="p-4 sm:p-6">
            {children}
        </main>
      </div>
    </AuthGuard>
  )
}
