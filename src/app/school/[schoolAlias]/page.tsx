'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function SchoolWelcomePage() {
  const params = useParams();
  const router = useRouter();
  const schoolAlias = params.schoolAlias as string;

  useEffect(() => {
    if (schoolAlias) {
      // Redirect to the admin login page for this school alias
      router.replace(`/school/${schoolAlias}/admin/login`);
    }
  }, [schoolAlias, router]);


  // Render a loading state while the redirect is happening
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="text-center">
            <h1 className="text-2xl font-bold text-slate-700">Loading School Portal...</h1>
            <p className="text-slate-500">Please wait while we direct you to the {schoolAlias?.toUpperCase()} portal.</p>
        </div>
    </div>
  );
}
