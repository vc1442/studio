'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Building, Mail, User, Lock, Phone, Upload, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useFirebase, FirestorePermissionError, errorEmitter } from '@/firebase';
import Image from 'next/image';

export default function RegisterSchool() {
  const [schoolName, setSchoolName] = useState('');
  const [schoolAlias, setSchoolAlias] = useState('');
  const [schoolAddress, setSchoolAddress] = useState('');
  const [schoolLogo, setSchoolLogo] = useState<string | null>(null); // To hold base64 string
  const [schoolLogoFile, setSchoolLogoFile] = useState<File | null>(null); // To hold file object for preview
  const [adminFullName, setAdminFullName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhoneNumber, setAdminPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { auth, firestore } = useFirebase();

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast({
          variant: "destructive",
          title: "File Too Large",
          description: "Please upload a logo smaller than 2MB.",
        });
        return;
      }
      setSchoolLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        // The result is the base64 data URL
        setSchoolLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    if (!schoolLogo) {
      toast({
        variant: "destructive",
        title: "Logo Required",
        description: "Please upload a school logo to continue.",
      });
      setIsLoading(false);
      return;
    }

    let user;
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, adminEmail, password);
      user = userCredential.user;
    } catch (error: any) {
      console.error("Auth creation failed:", error);
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message || "Could not create administrator account.",
      });
      setIsLoading(false);
      return;
    }
    
    const requestData = {
        schoolName,
        schoolAlias: schoolAlias.toLowerCase(),
        schoolAddress,
        schoolLogoUrl: schoolLogo, // Store the base64 data URL
        adminFullName,
        adminEmail,
        adminPhoneNumber,
        adminUserId: user.uid,
        status: 'pending',
        requestedAt: serverTimestamp(),
      };

    try {
      await addDoc(collection(firestore, 'schoolRequests'), requestData);
      
      toast({
        title: "Registration Submitted",
        description: "Your school registration is pending approval.",
      });

      router.push('/');
    } catch(error) {
        console.error("Firestore write failed:", error);
        const permissionError = new FirestorePermissionError({
            path: 'schoolRequests',
            operation: 'create',
            requestResourceData: requestData,
        });
        errorEmitter.emit('permission-error', permissionError);

        toast({
            variant: "destructive",
            title: "Registration Failed",
            description: "Could not save your registration details. Please try again.",
        });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-4xl bg-white rounded-2xl shadow-xl p-8 md:p-12"
      >
        <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-2">Register Your School</h1>
        <p className="text-slate-500 mb-8">Submit your school's details for approval.</p>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          <h2 className="md:col-span-2 text-lg font-bold text-slate-700 border-b pb-2 mb-2">School Details</h2>
          
          <div className="space-y-2">
            <Label htmlFor="schoolName">School Name</Label>
            <div className="relative">
              <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input id="schoolName" type="text" placeholder="e.g., Government High School Buea" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} required className="pl-9" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="schoolAlias">School Alias</Label>
            <Input id="schoolAlias" type="text" placeholder="e.g., GHSB" value={schoolAlias} onChange={(e) => setSchoolAlias(e.target.value)} required />
          </div>

          <div className="md:col-span-2 space-y-2">
            <Label htmlFor="schoolAddress">School Address</Label>
            <Input id="schoolAddress" type="text" placeholder="Your school's physical address" value={schoolAddress} onChange={(e) => setSchoolAddress(e.target.value)} required />
          </div>
          
          <div className="md:col-span-2 space-y-2">
            <Label htmlFor="schoolLogo">School Logo</Label>
            <div className="flex items-center gap-4">
              <label htmlFor="schoolLogo" className="flex-1 cursor-pointer">
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:bg-slate-50">
                  <Upload className="mx-auto w-8 h-8 text-slate-400 mb-2" />
                  <span className="text-sm text-slate-500">{schoolLogoFile ? schoolLogoFile.name : 'Click to upload a logo (<2MB)'}</span>
                </div>
                <Input id="schoolLogo" type="file" onChange={handleLogoChange} className="hidden" accept="image/*" />
              </label>
              {schoolLogoFile && (
                <Image src={URL.createObjectURL(schoolLogoFile)} alt="Logo preview" width={64} height={64} className="rounded-lg object-cover" />
              )}
            </div>
          </div>


          <h2 className="md:col-span-2 text-lg font-bold text-slate-700 border-b pb-2 mb-2 mt-6">Administrator Details</h2>

          <div className="space-y-2">
            <Label htmlFor="adminFullName">Full Name</Label>
             <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input id="adminFullName" type="text" placeholder="John Doe" value={adminFullName} onChange={(e) => setAdminFullName(e.target.value)} required className="pl-9" />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="adminEmail">Email Address</Label>
             <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input id="adminEmail" type="email" placeholder="you@example.com" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} required className="pl-9" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="adminPhoneNumber">Phone Number</Label>
             <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input id="adminPhoneNumber" type="tel" placeholder="+237 6XX XXX XXX" value={adminPhoneNumber} onChange={(e) => setAdminPhoneNumber(e.target.value)} required className="pl-9" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required className="pl-9" />
            </div>
          </div>

          <div className="md:col-span-2 mt-8">
            <Button type="submit" className="w-full text-lg py-6 font-bold" disabled={isLoading}>
              {isLoading ? 'Submitting...' : 'Submit for Approval'}
            </Button>
            <Button type="button" variant="ghost" className="w-full mt-4" onClick={() => router.push('/')}>
                <Home className="mr-2 h-4 w-4" />
                Back to Home
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
