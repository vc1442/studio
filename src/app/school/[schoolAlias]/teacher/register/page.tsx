'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Phone, Home, BookCopy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { writeBatch, doc, serverTimestamp, collection } from 'firebase/firestore';
import { useFirebase } from '@/firebase';
import { olevelSubjects, alevelSubjects } from '@/lib/subjects';

const formSchema = z.object({
  fullName: z.string().min(3, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  phoneNumber: z.string().min(9, 'Please enter a valid phone number'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  subjects: z.array(z.string()).refine(value => value.some(item => item), {
    message: 'You have to select at least one subject.',
  }),
});

type FormData = z.infer<typeof formSchema>;

export default function TeacherRegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const params = useParams();
  const schoolAlias = params.schoolAlias as string;
  const { toast } = useToast();
  const { auth, firestore } = useFirebase();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      password: '',
      subjects: [],
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      // 1. Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      const batch = writeBatch(firestore);

      // 2. Create UserProfile document in the correct subcollection
      const userProfileRef = doc(firestore, 'schools', schoolAlias, 'users', user.uid);
      batch.set(userProfileRef, {
        id: user.uid,
        fullName: data.fullName,
        email: data.email,
        phoneNumber: data.phoneNumber,
        schoolAlias: schoolAlias,
        isTeacher: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 3. Create TeacherSubjectAssignment documents
      const academicYearId = '2023-2024'; // Hardcoded as per plan
      data.subjects.forEach(subjectId => {
        const assignmentRef = doc(collection(firestore, 'schools', schoolAlias, 'academicYears', academicYearId, 'teacherSubjectAssignments'));
        batch.set(assignmentRef, {
          id: assignmentRef.id,
          teacherId: user.uid,
          subjectId: subjectId,
          schoolAlias: schoolAlias,
          academicYearId: academicYearId,
          assignedAt: serverTimestamp(),
        });
      });

      await batch.commit();

      toast({
        title: 'Registration Successful',
        description: 'Your teacher account has been created. Please log in.',
      });
      router.push(`/school/${schoolAlias}/teacher/login`);

    } catch (error: any) {
      console.error("Teacher registration failed:", error);
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message || "An unexpected error occurred.",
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
        className="w-full max-w-4xl bg-white rounded-2xl shadow-xl p-8 md:p-12"
      >
        <div className="text-center">
          <div className="inline-block p-4 bg-indigo-50 text-indigo-600 rounded-2xl mb-4">
            <User className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black text-slate-800 mb-2">Teacher Registration</h1>
          <p className="text-slate-500 mb-8">Create your account for <span className="font-bold text-brand-600">{schoolAlias.toUpperCase()}</span></p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <FormField control={form.control} name="fullName" render={({ field }) => (
                  <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="you@example.com" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                  <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input type="tel" placeholder="+237 6XX XXX XXX" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="Min. 6 characters" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField
                control={form.control}
                name="subjects"
                render={() => (
                  <FormItem>
                    <div className="mb-4">
                      <FormLabel className="text-base font-bold flex items-center gap-2"><BookCopy/> Taught Subjects</FormLabel>
                       <p className="text-sm text-muted-foreground">Select all subjects you are responsible for.</p>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-bold mb-2">O-Level Subjects</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 border rounded-lg max-h-60 overflow-y-auto">
                          {olevelSubjects.map((subject) => (
                            <FormField
                              key={subject.code}
                              control={form.control}
                              name="subjects"
                              render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(subject.code)}
                                      onCheckedChange={(checked) => {
                                        return checked
                                          ? field.onChange([...field.value, subject.code])
                                          : field.onChange(field.value?.filter((value) => value !== subject.code));
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal">{subject.name}</FormLabel>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                      </div>
                       <div>
                        <h4 className="font-bold mb-2">A-Level Subjects</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 border rounded-lg max-h-60 overflow-y-auto">
                          {alevelSubjects.map((subject) => (
                            <FormField
                              key={subject.code}
                              control={form.control}
                              name="subjects"
                              render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(subject.code)}
                                      onCheckedChange={(checked) => {
                                        return checked
                                          ? field.onChange([...field.value, subject.code])
                                          : field.onChange(field.value?.filter((value) => value !== subject.code));
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal">{subject.name}</FormLabel>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-col items-center gap-4 pt-6">
              <Button type="submit" className="w-full max-w-md text-lg py-6" disabled={isLoading}>
                {isLoading ? 'Creating Account...' : 'Create My Account'}
              </Button>
               <Button type="button" variant="ghost" className="w-full max-w-md" onClick={() => router.push(`/school/${schoolAlias}/teacher/login`)}>
                <Home className="mr-2 h-4 w-4" />
                Back to Login
            </Button>
            </div>
          </form>
        </Form>
      </motion.div>
    </div>
  );
}

    