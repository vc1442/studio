'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { collection, doc, query, where, writeBatch, serverTimestamp } from 'firebase/firestore';
import type { UserProfile, TeacherSubjectAssignment, Subject } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { allALevelArtsSubjects, allALevelScienceSubjects, olevelClasses } from '@/lib/academic-structure';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { olevelSubjects, alevelSubjects } from '@/lib/subjects';

const formSchema = z.object({
  fullName: z.string().min(2, { message: "Full name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  phoneNumber: z.string().min(9, { message: "Phone number seems too short." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  level: z.string({ required_error: "Please select an academic level." }),
  classId: z.string({ required_error: "Please select a class." }),
  subjects: z.array(z.string()).min(1, "Select at least one subject.").max(4, "You can select a maximum of 4 subjects."),
});

type FormData = z.infer<typeof formSchema>;

function TeacherList() {
    const { school } = useAdmin();
    const firestore = useFirebase().firestore;

    const teachersQuery = useMemoFirebase(() => {
        if (!firestore || !school) return null;
        return query(collection(firestore, 'schools', school.id, 'users'), where('isTeacher', '==', true));
    }, [firestore, school]);
    const { data: teachers, isLoading: teachersLoading, error: teachersError } = useCollection<UserProfile>(teachersQuery);
    
    const assignmentsQuery = useMemoFirebase(() => {
        if (!firestore || !school) return null;
        return query(collection(firestore, `schools/${school.id}/academicYears/2023-2024/teacherSubjectAssignments`));
    }, [firestore, school]);
    const { data: assignments, isLoading: assignmentsLoading, error: assignmentsError } = useCollection<TeacherSubjectAssignment>(assignmentsQuery);

    const allSubjects = useMemo(() => [...olevelSubjects, ...alevelSubjects], []);

    const teacherData = useMemo(() => {
        if (!teachers || !assignments) return [];
        return teachers.map(teacher => {
            const teacherAssignments = assignments.filter(a => a.teacherId === teacher.id);
            const assignedSubjectNames = teacherAssignments.map(a => {
                return allSubjects.find(s => s.code === a.subjectId)?.name || 'Unknown Subject';
            });
            return {
                ...teacher,
                assignedSubjects: assignedSubjectNames,
            };
        });
    }, [teachers, assignments, allSubjects]);

    if (teachersLoading || assignmentsLoading) {
        return <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>;
    }
    
    if (teachersError || assignmentsError) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Registered Teachers</CardTitle>
                </CardHeader>
                <CardContent>
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error Loading Teacher Data</AlertTitle>
                        <AlertDescription>
                            There was an issue fetching the teacher list. Please check your network connection and permissions.
                            <p className="mt-2 text-xs font-mono">{(teachersError || assignmentsError)?.message}</p>
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
        );
    }


    return (
        <Card>
            <CardHeader>
                <CardTitle>Registered Teachers</CardTitle>
                <CardDescription>A list of all teachers registered for this school.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Full Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Phone</TableHead>
                            <TableHead>Assigned Subjects</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {teacherData.map(teacher => (
                            <TableRow key={teacher.id}>
                                <TableCell className="font-medium">{teacher.fullName}</TableCell>
                                <TableCell>{teacher.email}</TableCell>
                                <TableCell>{teacher.phoneNumber}</TableCell>
                                <TableCell>
                                    <div className="flex flex-wrap gap-1">
                                        {teacher.assignedSubjects.map(sub => <Badge key={sub} variant="secondary">{sub}</Badge>)}
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

export default function ManageTeachersPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const { school } = useAdmin();
  const { auth, firestore } = useFirebase();

  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  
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

  const { watch, setValue } = form;
  const watchedPhoneNumber = watch('phoneNumber');
  const watchedSubjects = watch('subjects');

  useEffect(() => {
      if (school && watchedPhoneNumber && watchedPhoneNumber.length >= 2 && watchedSubjects && watchedSubjects.length > 0) {
          const aliasPart = school.id.substring(0, 3).toUpperCase();
          const phonePart = watchedPhoneNumber.slice(-2);
          const subjectCodePart = watchedSubjects[0];
          const generatedPass = `${aliasPart}${phonePart}${subjectCodePart}`;
          setValue('password', generatedPass);
      }
  }, [school, watchedPhoneNumber, watchedSubjects, setValue]);


  const classOptions = useMemo(() => {
    if (selectedLevel === 'O-Level') return olevelClasses;
    if (selectedLevel === 'A-Level') return [{id: 'U6SCI', name: 'U6 Science'}, {id: 'U6ART', name: 'U6 Arts'}];
    return [];
  }, [selectedLevel]);

  const subjectOptions = useMemo((): Subject[] => {
    if (!selectedClassId) return [];
    const oLevelClass = olevelClasses.find(c => c.id === selectedClassId);
    if (oLevelClass) return oLevelClass.subjects;
    if (selectedClassId === 'U6SCI') return allALevelScienceSubjects;
    if (selectedClassId === 'U6ART') return allALevelArtsSubjects;
    return [];
  }, [selectedClassId]);

  const onSubmit = async (values: FormData) => {
    setIsLoading(true);

    if (!school) {
        toast({ variant: 'destructive', title: 'Error', description: 'School context not found.' });
        setIsLoading(false);
        return;
    }

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
        const user = userCredential.user;

        const batch = writeBatch(firestore);

        const userProfileRef = doc(firestore, 'schools', school.id, 'users', user.uid);
        batch.set(userProfileRef, {
            id: user.uid,
            fullName: values.fullName,
            email: values.email,
            phoneNumber: values.phoneNumber,
            isTeacher: true,
            schoolAlias: school.id,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        
        const academicYearId = '2023-2024'; // Using a fixed academic year as per schema
        values.subjects.forEach(subjectId => {
            const assignmentRef = doc(collection(firestore, `schools/${school.id}/academicYears/${academicYearId}/teacherSubjectAssignments`));
            batch.set(assignmentRef, {
                id: assignmentRef.id,
                teacherId: user.uid,
                subjectId: subjectId,
                schoolAlias: school.id,
                academicYearId: academicYearId,
                assignedAt: serverTimestamp(),
            });
        });
        
        await batch.commit();

        toast({
            title: 'Teacher Account Created',
            description: `An account for ${values.fullName} has been successfully created.`,
        });
        form.reset();
        setSelectedLevel('');
        setSelectedClassId('');

    } catch (error: any) {
        let description = 'Could not create account.';
        if (error.code === 'auth/email-already-in-use') {
            description = 'This email address is already in use by another account.';
        } else {
            description = error.message;
        }
        toast({
            variant: 'destructive',
            title: 'Creation Failed',
            description,
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage Teachers</h1>
        <p className="text-muted-foreground">Create teacher accounts and assign their subjects.</p>
      </div>
       <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Important Notice</AlertTitle>
            <AlertDescription>
                Only register teachers who are responsible for entering mock examination marks. This platform is not intended for general staff management.
            </AlertDescription>
        </Alert>
      
      <Card>
        <CardHeader>
          <CardTitle>Create New Teacher Account</CardTitle>
          <CardDescription>
            An initial password will be automatically generated based on the phone number and assigned subject.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <FormField control={form.control} name="fullName" render={({ field }) => (
                        <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="e.g., Jane Doe" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem><FormLabel>Email Address</FormLabel><FormControl><Input type="email" placeholder="teacher@example.com" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                        <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input placeholder="+237 6XX XXX XXX" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="password" render={({ field }) => (
                        <FormItem><FormLabel>Generated Password</FormLabel><FormControl><Input type="text" {...field} readOnly /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <div className="space-y-6">
                    <FormField control={form.control} name="level" render={({ field }) => (
                        <FormItem>
                            <FormLabel>1. Select Academic Level</FormLabel>
                            <Select onValueChange={(value) => { field.onChange(value); setSelectedLevel(value); setValue('classId', ''); setValue('subjects', []); }} value={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select a level..." /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="O-Level">O-Level</SelectItem>
                                    <SelectItem value="A-Level">A-Level</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}/>
                    <FormField control={form.control} name="classId" render={({ field }) => (
                        <FormItem>
                            <FormLabel>2. Select Class</FormLabel>
                            <Select onValueChange={(value) => { field.onChange(value); setSelectedClassId(value); setValue('subjects', []); }} value={field.value} disabled={!selectedLevel}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select a class..." /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {classOptions.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}/>
                    <FormField control={form.control} name="subjects" render={() => (
                        <FormItem>
                            <FormLabel>3. Select Subjects (Min 1, Max 4)</FormLabel>
                            <ScrollArea className="h-48 w-full rounded-md border p-4">
                                {subjectOptions.length > 0 ? subjectOptions.map(subject => (
                                    <FormField key={subject.code} control={form.control} name="subjects" render={({ field }) => (
                                        <FormItem className="flex flex-row items-center space-x-3 space-y-0 mb-2">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value?.includes(subject.code)}
                                                    onCheckedChange={(checked) => {
                                                        return checked
                                                        ? field.onChange([...(field.value || []), subject.code])
                                                        : field.onChange(field.value?.filter((value) => value !== subject.code));
                                                    }}
                                                />
                                            </FormControl>
                                            <FormLabel className="font-normal">{subject.name}</FormLabel>
                                        </FormItem>
                                    )}/>
                                )) : <p className="text-sm text-muted-foreground">Please select a class first.</p>}
                            </ScrollArea>
                            <FormMessage />
                        </FormItem>
                    )}/>
                </div>
              </div>
              <Separator className="mt-8" />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Creating Account...</> : 'Create Teacher Account'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <div className="mt-12">
        <TeacherList />
      </div>
    </div>
  );
}
