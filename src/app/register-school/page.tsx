'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Building, Mail, User, Lock, Phone, Upload, Home, Key, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { useFirebase, FirestorePermissionError, errorEmitter } from '@/firebase';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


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
  const [aliasStatus, setAliasStatus] = useState<'idle' | 'checking' | 'exists' | 'available'>('idle');

  const router = useRouter();
  const { toast } = useToast();
  const { auth, firestore } = useFirebase();

  useEffect(() => {
    if (schoolAlias.trim() === '') {
        setAliasStatus('idle');
        return;
    }

    setAliasStatus('checking');
    const debounceTimer = setTimeout(async () => {
        const alias = schoolAlias.trim().toLowerCase();
        if (alias) {
            try {
                const schoolDocRef = doc(firestore, 'schools', alias);
                const docSnap = await getDoc(schoolDocRef);
                setAliasStatus(docSnap.exists() ? 'exists' : 'available');
            } catch (error) {
                console.error("Error checking alias:", error);
                setAliasStatus('idle'); // Fallback to neutral state on error
            }
        }
    }, 500); // 500ms debounce

    return () => clearTimeout(debounceTimer);
}, [schoolAlias, firestore]);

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
        setSchoolLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (aliasStatus === 'exists' || aliasStatus === 'checking') {
        toast({
            variant: "destructive",
            title: "Alias Issue",
            description: "Please choose a unique school alias before submitting.",
        });
        return;
    }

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
        description: error.code === 'auth/email-already-in-use' ? `This email address is already in use.` : error.message,
      });
      setIsLoading(false);
      return;
    }
    
    const requestData = {
        schoolName,
        schoolAlias: schoolAlias.toLowerCase(),
        schoolAddress,
        schoolLogoUrl: schoolLogo,
        adminFullName,
        adminEmail: adminEmail,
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
        className="w-full max-w-5xl bg-white rounded-2xl shadow-xl p-8 md:p-12"
      >
        <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-2">Register Your School</h1>
        <p className="text-slate-500 mb-8">Submit your school's details for approval by our team.</p>

        <Alert variant="destructive" className="mb-8 bg-amber-50 border-amber-200 text-amber-800">
            <AlertCircle className="h-4 w-4 !text-amber-600" />
            <AlertTitle className="text-amber-900 font-bold">Important Notices</AlertTitle>
            <AlertDescription className="!text-amber-700">
                <ul className="list-disc pl-5 space-y-1 mt-2">
                <li>Ensure all administrative credentials provided are official.</li>
                <li>Double-check the school's unique identification alias before submitting.</li>
                </ul>
            </AlertDescription>
        </Alert>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            {/* Left Column */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-800 border-b pb-3">1. School Information</h2>
              
              <div className="space-y-2">
                <Label htmlFor="schoolName">Official School Name</Label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input id="schoolName" type="text" placeholder="e.g., Government High School Buea" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} required className="pl-9" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="schoolAlias">School Alias (for login)</Label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input id="schoolAlias" type="text" placeholder="e.g., GHSB" value={schoolAlias} onChange={(e) => setSchoolAlias(e.target.value)} required className="pl-9 uppercase" />
                </div>
                 {aliasStatus === 'checking' && <p className="text-xs text-slate-500 flex items-center gap-1 pt-1"><Loader2 className="animate-spin w-3 h-3" /> Checking availability...</p>}
                 {aliasStatus === 'exists' && <p className="text-xs text-red-600 font-semibold pt-1">This alias is already in use. To ensure uniqueness, please append the two-letter code of your Region or Town. Example: If your school is GBHS Mbalmayo, use GBHSMB.</p>}
                 {aliasStatus === 'available' && <p className="text-xs text-green-600 font-semibold pt-1">Alias is available.</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="schoolAddress">School Address</Label>
                <Input id="schoolAddress" type="text" placeholder="Your school's physical address" value={schoolAddress} onChange={(e) => setSchoolAddress(e.target.value)} required />
              </div>
              
              <div className="space-y-2">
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
                    <div className="w-16 h-16 rounded-lg object-cover border p-1 flex items-center justify-center">
                        <Image src={URL.createObjectURL(schoolLogoFile)} alt="Logo preview" width={64} height={64} className="rounded-md object-contain" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-800 border-b pb-3">2. Administrator Details</h2>

              <div className="space-y-2">
                <Label htmlFor="adminFullName">Administrator's Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input id="adminFullName" type="text" placeholder="John Doe" value={adminFullName} onChange={(e) => setAdminFullName(e.target.value)} required className="pl-9" />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="adminPhoneNumber">Administrator's Phone Number</Label>
                <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input id="adminPhoneNumber" type="tel" placeholder="+237 6XX XXX XXX" value={adminPhoneNumber} onChange={(e) => setAdminPhoneNumber(e.target.value)} required className="pl-9" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminEmail">Administrator Login Email</Label>
                <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input id="adminEmail" type="email" placeholder="you@example.com" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} required className="pl-9" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Create Password</Label>
                <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input id="password" type="password" placeholder="Must be at least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required className="pl-9" />
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 pt-8 flex flex-col items-center">
            <Button type="submit" className="w-full max-w-md text-lg py-6 font-bold" disabled={isLoading || aliasStatus === 'exists' || aliasStatus === 'checking'}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Submit for Approval'}
            </Button>
            <Button type="button" variant="ghost" className="w-full max-w-md mt-4" onClick={() => router.push('/')}>
                <Home className="mr-2 h-4 w-4" />
                Back to Home
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
