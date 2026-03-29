'use client';

import { useState, useRef, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Upload, Download, Loader2, AlertCircle, ShieldAlert } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { collection, doc, query, where, setDoc, serverTimestamp } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

// New type for uploaded teacher data
type UploadedTeacher = {
  FullName: string;
  Email: string;
  PhoneNumber: string;
};

// Component for listing existing teachers
function TeacherList() {
    const { school } = useAdmin();
    const firestore = useFirebase().firestore;

    const teachersQuery = useMemoFirebase(() => {
        if (!firestore || !school) return null;
        return query(collection(firestore, 'schools', school.id, 'users'), where('isTeacher', '==', true));
    }, [firestore, school]);
    const { data: teachers, isLoading: teachersLoading, error: teachersError } = useCollection<UserProfile>(teachersQuery);
    
    if (teachersLoading) {
        return <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>;
    }
    
    if (teachersError) {
        return (
            <Alert variant="destructive">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>Error Loading Teacher Data</AlertTitle>
                <AlertDescription>
                    Could not fetch the teacher list. Please check your network connection and permissions.
                </AlertDescription>
            </Alert>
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
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {teachers && teachers.length > 0 ? teachers.map(teacher => (
                            <TableRow key={teacher.id}>
                                <TableCell className="font-medium">{teacher.fullName}</TableCell>
                                <TableCell>{teacher.email}</TableCell>
                                <TableCell>{teacher.phoneNumber}</TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center text-muted-foreground">No teachers registered yet.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}


export default function ManageTeachersPage() {
  const { toast } = useToast();
  const { school } = useAdmin();
  const { auth, firestore } = useFirebase();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadedTeachers, setUploadedTeachers] = useState<UploadedTeacher[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  
  const handleDownloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([
      { FullName: 'Jane Doe', Email: 'jane.doe@example.com', PhoneNumber: '671234567' }
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Teachers');
    XLSX.writeFile(wb, 'teacher_registration_template.xlsx');
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData: UploadedTeacher[] = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
          toast({ variant: "destructive", title: "Empty File", description: "The uploaded file contains no data." });
          return;
        }

        const firstRow = jsonData[0];
        if (!firstRow.FullName || !firstRow.Email || !firstRow.PhoneNumber) {
             toast({ variant: "destructive", title: "Invalid Format", description: "File must contain 'FullName', 'Email', and 'PhoneNumber' columns." });
             return;
        }

        setUploadedTeachers(jsonData);
        toast({ title: "File Processed", description: `Found ${jsonData.length} teachers to register. Click 'Confirm' to save.` });
      } catch (error) {
        console.error("Error processing Excel file:", error);
        toast({ variant: "destructive", title: "Upload Failed", description: "Could not process the Excel file." });
      }
    };
    reader.readAsArrayBuffer(file);
    if (event.target) event.target.value = '';
  };
  
  const handleConfirmRegistration = async () => {
    if (uploadedTeachers.length === 0 || !school) return;

    setIsSaving(true);
    let createdCount = 0;
    const errors: string[] = [];

    for (const teacher of uploadedTeachers) {
      try {
        const password = `${school.id.slice(0, 4).toLowerCase()}${String(teacher.PhoneNumber).slice(-4)}`;

        const userCredential = await createUserWithEmailAndPassword(auth, teacher.Email, password);
        const user = userCredential.user;

        const userProfileRef = doc(firestore, 'schools', school.id, 'users', user.uid);
        await setDoc(userProfileRef, {
            id: user.uid,
            fullName: teacher.FullName,
            email: teacher.Email,
            phoneNumber: String(teacher.PhoneNumber),
            isTeacher: true,
            schoolAlias: school.id,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        createdCount++;
      } catch (error: any) {
        errors.push(`- ${teacher.Email}: ${error.code === 'auth/email-already-in-use' ? 'Email already exists.' : 'An error occurred.'}`);
      }
    }
    
    setIsSaving(false);
    setUploadedTeachers([]);

    if (createdCount > 0) {
        toast({
            title: 'Registration Complete',
            description: `${createdCount} out of ${uploadedTeachers.length} teachers were successfully registered.`,
        });
    }

    if (errors.length > 0) {
        toast({
            variant: 'destructive',
            title: 'Some Registrations Failed',
            description: `Could not register ${errors.length} teachers. \n${errors.join('\n')}`,
            duration: 9000,
        });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage Teachers</h1>
        <p className="text-muted-foreground">Register new teachers by uploading an Excel file.</p>
      </div>

       <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Important Notice</AlertTitle>
            <AlertDescription>
                Only register teachers who are responsible for entering mock examination marks.
            </AlertDescription>
        </Alert>
      
      <Card>
        <CardHeader>
          <CardTitle>Register Teachers via Excel Upload</CardTitle>
          <CardDescription>
            Download the template, fill it out, and upload it to register multiple teachers at once.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4">
          <Button onClick={handleDownloadTemplate}>
            <Download className="mr-2 h-4 w-4" />
            Download Template
          </Button>
          <Button variant="secondary" onClick={handleUploadClick}>
            <Upload className="mr-2 h-4 w-4" />
            Upload Excel File
          </Button>
          <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleFileChange}
              accept=".xlsx, .xls"
          />
        </CardContent>
        {uploadedTeachers.length > 0 && (
            <CardFooter>
                <Button onClick={handleConfirmRegistration} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                    Confirm & Register {uploadedTeachers.length} Teachers
                </Button>
            </CardFooter>
        )}
      </Card>
      
      <div className="mt-12">
        <TeacherList />
      </div>
    </div>
  );
}
