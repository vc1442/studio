'use client';

import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShieldCheck, GraduationCap, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { LOGO_URL } from '@/lib/constants';

export default function SchoolWelcomePage() {
  const params = useParams();
  const router = useRouter();
  const schoolAlias = params.schoolAlias as string;

  if (!schoolAlias) {
    return <div>Loading...</div>; // Or a proper loading state
  }
  
  const schoolName = schoolAlias.toUpperCase(); // Replace with actual data fetch

  const handlePortalClick = (portalPath: string) => {
    router.push(`/school/${schoolAlias}${portalPath}`);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <Image src={LOGO_URL} alt={`${schoolName} Logo`} width={100} height={100} className="mx-auto rounded-2xl shadow-lg mb-4" />
        <h1 className="text-4xl md:text-5xl font-black text-slate-800">Welcome to</h1>
        <h2 className="text-5xl md:text-6xl font-black text-brand-600">{schoolName}</h2>
        <p className="text-slate-500 mt-2">Your digital examination vault.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full">
        <motion.div whileHover={{ y: -5 }}>
          <Card className="text-center h-full cursor-pointer group" onClick={() => handlePortalClick('/admin/login')}>
            <CardHeader>
              <ShieldCheck className="w-16 h-16 mx-auto text-rose-500 bg-rose-50 rounded-full p-3 transition-all duration-300 group-hover:scale-110" />
              <CardTitle className="mt-4">Admin Portal</CardTitle>
              <CardDescription>School management & oversight.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="destructive">Access Portal</Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ y: -5 }}>
          <Card className="text-center h-full cursor-pointer group" onClick={() => handlePortalClick('/teacher/login')}>
            <CardHeader>
              <GraduationCap className="w-16 h-16 mx-auto text-indigo-500 bg-indigo-50 rounded-full p-3 transition-all duration-300 group-hover:scale-110" />
              <CardTitle className="mt-4">Teacher Portal</CardTitle>
              <CardDescription>Marks entry and student data.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button>Access Portal</Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ y: -5 }}>
          <Card className="text-center h-full cursor-pointer group" onClick={() => handlePortalClick('/parent/login')}>
            <CardHeader>
              <Users className="w-16 h-16 mx-auto text-cyan-500 bg-cyan-50 rounded-full p-3 transition-all duration-300 group-hover:scale-110" />
              <CardTitle className="mt-4">Parent Portal</CardTitle>
              <CardDescription>Student progress and results.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="secondary">Access Portal</Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
