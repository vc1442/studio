'use client';

import { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Download, Upload, Loader2, Lock, LockOpen, UserPlus, ArrowLeft, Award } from 'lucide-react';
import { LEVELS, ORDINARY_LEVEL_CLASSES, ADVANCED_LEVEL_CLASSES, ADVANCED_LEVEL_SERIES } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useFirestore, useMemoFirebase, useCollection, useDoc } from '@/firebase';
import { doc, collection, query, where, writeBatch, setDoc, addDoc } from 'firebase/firestore';
import type { Student } from '@/lib/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { useAdmin } from '@/context/AdminContext';

type NewStudentData = Partial<Omit<Student, 'studentId'>>;


export default function RegisterStudentsPage() {
    const router = useRouter();
    const [level, setLevel] = useState<string | undefined>();
    const [selectedClass, setSelectedClass] = useState<string | undefined>();
    const [series, setSeries] = useState<string | undefined>();
    const [uploadedStudents, setUploadedStudents] = useState<any[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [isLocking, setIsLocking] = useState(false);
    const [isDistributing, setIsDistributing] = useState(false);
    
    const [newStudent, setNewStudent] = useState<NewStudentData>({ name: '', sex: undefined, parentName: '', parentPhone: '', residence: '' });
    const [isRegisteringManually, setIsRegisteringManually] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();

    const firestore = useFirestore();
    const { school } = useAdmin();
    const schoolAlias = school?.id;
    
    const studentsQuery = useMemoFirebase(() => {
        if (!firestore || !selectedClass || !schoolAlias) return null;
        return query(
          collection(firestore, "students"),
          where("class", "==", selectedClass),
          where("schoolAlias", "==", schoolAlias)
        );
    }, [firestore, selectedClass, schoolAlias]);

    const { data: registeredStudents, isLoading: areStudentsLoading } = useCollection<Student>(studentsQuery);
    
    const registrationStatusRef = useMemoFirebase(() => {
        if (!firestore || !selectedClass || !schoolAlias) return null;
        const statusId = `${schoolAlias}_${selectedClass.replace(/ /g, '_')}`;
        return doc(firestore, 'classRegistrationStatus', statusId);
    }, [firestore, selectedClass, schoolAlias]);

    const { data: registrationStatus, isLoading: isStatusLoading } = useDoc<{ isLocked: boolean, idsAssigned?: boolean }>(registrationStatusRef);

    const isLocked = registrationStatus?.isLocked === true;
    const idsAssigned = registrationStatus?.idsAssigned === true;
    const isLoading = areStudentsLoading || isStatusLoading;

    const classOptions = useMemo(() => {
        if (level === LEVELS.ORDINARY) return ORDINARY_LEVEL_CLASSES;
        if (level === LEVELS.ADVANCED) return ADVANCED_LEVEL_CLASSES;
        return [];
    }, [level]);

    const seriesOptions = useMemo(() => {
        if (level === LEVELS.ADVANCED && selectedClass && selectedClass in ADVANCED_LEVEL_SERIES) {
            // @ts-ignore
            return ADVANCED_LEVEL_SERIES[selectedClass];
        }
        return [];
    }, [level, selectedClass]);
    
    const handleLevelChange = (value: string) => {
        setLevel(value);
        setSelectedClass(undefined);
        setSeries(undefined);
        setUploadedStudents([]);
    }

    const handleClassChange = (value: string) => {
        setSelectedClass(value);
        setSeries(undefined);
        setUploadedStudents([]);
    }
    
    const handleDownloadTemplate = () => {
        if (!selectedClass || !level) return;

        const schoolName = school?.name || "BlingsMock Digital";

        const data: (string | number)[][] = [
            [schoolName],
            [`Class: ${selectedClass} | Level: ${level}`],
            [],
        ];

        const columns = ['Name', 'Sex', 'Parent Name', 'Parent Phone', 'Residence'];
        data.push(columns);
        data.push(['Jane Doe (Example)', 'F', 'John Doe', '671234567', 'Buea']);
        
        const ws = XLSX.utils.aoa_to_sheet(data);

        const merge1 = { s: { r: 0, c: 0 }, e: { r: 0, c: columns.length - 1 } };
        const merge2 = { s: { r: 1, c: 0 }, e: { r: 1, c: columns.length - 1 } };
        ws['!merges'] = [merge1, merge2];
        
        const colWidths = [{ wch: 30 }, { wch: 5 }, { wch: 30 }, { wch: 15 }, { wch: 20 }];
        ws['!cols'] = colWidths;

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Student Registration');

        XLSX.writeFile(wb, `${selectedClass.replace(/ /g, '_')}_template.xlsx`);
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !selectedClass) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = e.target.result;
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];

                const rows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, blankrows: false });

                const headerRowIndex = rows.findIndex(row => 
                    row.some(cell => typeof cell === 'string' && cell.toLowerCase().trim() === 'name')
                );
                
                if (headerRowIndex === -1) {
                    throw new Error("Invalid template format. Header row containing 'Name' not found.");
                }

                const headers = rows[headerRowIndex].map(h => String(h).trim());
                const dataRows = rows.slice(headerRowIndex + 1);

                const studentData = dataRows.map(row => {
                    const studentObject: { [key: string]: any } = {};
                    headers.forEach((header, index) => {
                        studentObject[header] = row[index];
                    });
                    return studentObject;
                }).filter(student => student.Name); 

                if (studentData.length === 0) {
                     toast({
                        variant: "destructive",
                        title: "No Students Found",
                        description: "The uploaded file does not seem to contain any student data in the expected format.",
                    });
                    return;
                }
                
                setUploadedStudents(studentData);
                toast({
                    title: "Upload Successful",
                    description: `Successfully processed ${studentData.length} student records for ${selectedClass}.`,
                });
            } catch (error) {
                console.error("Error processing Excel file:", error);
                const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
                toast({
                    variant: "destructive",
                    title: "Upload Failed",
                    description: `There was an error processing the Excel file. ${errorMessage}`,
                });
            }
        };
        reader.readAsArrayBuffer(file);
        if (event.target) {
            event.target.value = '';
        }
    };

    const addStudentsToDatabase = async (studentsToAdd: NewStudentData[]) => {
        if (!firestore || !selectedClass || !schoolAlias) return false;
        
        try {
            const batch = writeBatch(firestore);
            let currentIdNumber = registeredStudents?.length || 0;

            const classAbbr = selectedClass
                .replace('FORM FIVE', 'F5')
                .replace('UPPER SIXTH', 'U6')
                .replace(' ARTS', 'A')
                .replace(' SCIENCE', 'SC')
                .replace(/ /g, '');

            studentsToAdd.forEach(student => {
                const studentDocRef = doc(collection(firestore, 'students'));
                const studentData: Student = {
                    name: student.name || 'Unknown',
                    sex: student.sex || 'M',
                    class: selectedClass,
                    schoolAlias: schoolAlias,
                    parentName: student.parentName,
                    parentPhone: String(student.parentPhone || ''),
                    residence: student.residence,
                };
                if (level === LEVELS.ADVANCED && series) {
                    studentData.series = series;
                }

                if (idsAssigned) {
                    currentIdNumber++;
                    studentData.studentId = `${schoolAlias.toUpperCase()}${classAbbr}${String(currentIdNumber).padStart(2, '0')}`;
                }

                batch.set(studentDocRef, studentData);
            });
            await batch.commit();
            return true;
        } catch (error) {
            console.error("Error saving students:", error);
            toast({ variant: 'destructive', title: 'Save Failed', description: 'Could not save new students to the database.' });
            return false;
        }
    };
    
    const handleConfirmRegistration = async () => {
        setIsSaving(true);
        const newStudents = uploadedStudents.map(s => ({
            name: s['Name'],
            sex: s['Sex'] as 'M' | 'F',
            parentName: s['Parent Name'],
            parentPhone: String(s['Parent Phone'] || ''),
            residence: s['Residence']
        }));

        const success = await addStudentsToDatabase(newStudents);
        
        if (success) {
            toast({ title: "Students Added", description: `${newStudents.length} students have been added to the registration list.` });
            setUploadedStudents([]);
        }
        setIsSaving(false);
    };

    const handleManualRegister = async () => {
        if (!newStudent.name || !newStudent.sex) {
            toast({ variant: 'destructive', title: 'Incomplete Details', description: 'Please enter at least student name and sex.' });
            return;
        }
        setIsRegisteringManually(true);
        
        const success = await addStudentsToDatabase([newStudent]);

        if (success) {
            toast({ title: 'Student Added', description: `${newStudent.name} has been added to the registration list.` });
            setNewStudent({ name: '', sex: undefined, parentName: '', parentPhone: '', residence: '' });
        }
        setIsRegisteringManually(false);
    };

    const handleDistributeIds = async () => {
        if (!firestore || !schoolAlias || !selectedClass || !registeredStudents) return;
        setIsDistributing(true);

        const studentsWithoutIds = registeredStudents.filter(s => !s.studentId);
        if (studentsWithoutIds.length === 0) {
            toast({ title: "No Action Needed", description: "All students in this class already have an ID." });
            setIsDistributing(false);
            return;
        }

        studentsWithoutIds.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        
        const classAbbr = selectedClass
            .replace('FORM FIVE', 'F5')
            .replace('UPPER SIXTH', 'U6')
            .replace(' ARTS', 'A')
            .replace(' SCIENCE', 'SC')
            .replace(/ /g, '');

        try {
            const batch = writeBatch(firestore);
            
            studentsWithoutIds.forEach((student, index) => {
                const studentNumber = index + 1;
                const studentId = `${schoolAlias.toUpperCase()}${classAbbr}${String(studentNumber).padStart(2, '0')}`;
                const studentDocRef = doc(firestore, 'students', student.id); // 'student.id' is the docId from useCollection
                batch.update(studentDocRef, { studentId: studentId });
            });

            if (registrationStatusRef) {
                batch.set(registrationStatusRef, { idsAssigned: true }, { merge: true });
            }

            await batch.commit();
            toast({ title: "Student IDs Distributed", description: `Assigned IDs to ${studentsWithoutIds.length} students.` });

        } catch (error) {
            console.error("Error distributing IDs:", error);
            toast({ variant: 'destructive', title: 'Distribution Failed', description: 'Could not assign student IDs.' });
        } finally {
            setIsDistributing(false);
        }
    };

    const handleLockRegistration = async () => {
        if (!registrationStatusRef || !selectedClass || !schoolAlias) return;

        if (registeredStudents?.some(s => !s.studentId)) {
            toast({ variant: 'destructive', title: 'Cannot Lock', description: 'Please distribute student IDs before locking registration.' });
            return;
        }

        setIsLocking(true);
        try {
            await setDoc(registrationStatusRef, { 
                id: registrationStatusRef.id,
                schoolAlias: schoolAlias,
                class: selectedClass,
                isLocked: true 
            }, { merge: true });
            toast({ title: 'Class Registration Locked', description: `Student IDs for ${selectedClass} are now permanent.` });
        } catch(error) {
            console.error("Error locking registration:", error);
            toast({ variant: 'destructive', title: 'Lock Failed', description: 'Could not lock registration for this class.' });
        } finally {
            setIsLocking(false);
        }
    };


    if (!school) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Student Registration Setup</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    <p className="ml-4">Loading School Settings...</p>
                </CardContent>
            </Card>
        );
    }
    
    return (
        <div className="space-y-8">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold">Register Students</h1>
                    <p className="text-muted-foreground">
                        Manage student enrollment for different classes and series.
                    </p>
                </div>
                 <Button variant="outline" onClick={() => router.push(`/admin?school=${schoolAlias}`)}><ArrowLeft className="mr-2 h-4 w-4"/> Back to Dashboard</Button>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle>Student Registration Setup</CardTitle>
                    <CardDescription>Select the class to begin registration.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="grid gap-2">
                            <Label>Level</Label>
                            <Select value={level} onValueChange={handleLevelChange}>
                                <SelectTrigger><SelectValue placeholder="Select Level..." /></SelectTrigger>
                                <SelectContent>
                                    {Object.values(LEVELS).map((l) => (
                                        <SelectItem key={l} value={l}>{l}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label>Class</Label>
                            <Select value={selectedClass} onValueChange={handleClassChange} disabled={!level}>
                                <SelectTrigger><SelectValue placeholder="Select Class..." /></SelectTrigger>
                                <SelectContent>
                                    {classOptions.map((c) => (
                                        <SelectItem key={c} value={c}>{c}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        {level === LEVELS.ADVANCED && (
                            <div className="grid gap-2">
                                <Label>Series (Optional)</Label>
                                <Select value={series} onValueChange={setSeries} disabled={seriesOptions.length === 0}>
                                    <SelectTrigger><SelectValue placeholder="Select Series..." /></SelectTrigger>
                                    <SelectContent>
                                        {seriesOptions.map((s) => (
                                            <SelectItem key={s} value={s}>{s}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {selectedClass && (
                <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                     <Card className="flex-1">
                        <CardHeader>
                            <CardTitle>Option 1: Register Manually</CardTitle>
                            <CardDescription>Add students one by one.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="student-name">Student Full Name</Label>
                                    <Input id="student-name" value={newStudent.name} onChange={e => setNewStudent(s => ({...s, name: e.target.value}))} disabled={isLocked} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="student-sex">Sex</Label>
                                    <Select value={newStudent.sex} onValueChange={(v) => setNewStudent(s => ({...s, sex: v as 'M' | 'F'}))} disabled={isLocked}>
                                        <SelectTrigger><SelectValue placeholder="Select Sex..." /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="M">Male</SelectItem>
                                            <SelectItem value="F">Female</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="parent-name">Parent Name</Label>
                                    <Input id="parent-name" value={newStudent.parentName} onChange={e => setNewStudent(s => ({...s, parentName: e.target.value}))} disabled={isLocked} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="parent-phone">Parent Phone</Label>
                                    <Input id="parent-phone" type="tel" value={newStudent.parentPhone} onChange={e => setNewStudent(s => ({...s, parentPhone: e.target.value}))} disabled={isLocked} />
                                </div>
                            </div>
                             <div className="grid gap-2">
                                <Label htmlFor="residence">Residence</Label>
                                <Input id="residence" value={newStudent.residence} onChange={e => setNewStudent(s => ({...s, residence: e.target.value}))} disabled={isLocked} />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button onClick={handleManualRegister} disabled={isLocked || isRegisteringManually}>
                                {isRegisteringManually ? <Loader2 className="mr-2 animate-spin"/> : <UserPlus className="mr-2" />}
                                Add Student to List
                            </Button>
                        </CardFooter>
                    </Card>

                    <Card className="flex-1">
                        <CardHeader>
                            <CardTitle>Option 2: Upload Excel File</CardTitle>
                            <CardDescription>Register multiple students at once by uploading a file.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-wrap gap-4">
                             <Button disabled={isLocked} onClick={handleDownloadTemplate}>
                                 <Download className="mr-2" /> Download Template
                             </Button>
                             <Button variant="secondary" disabled={isLocked} onClick={handleUploadClick}>
                                  <Upload className="mr-2" /> Upload File
                             </Button>
                        </CardContent>
                        <CardFooter>
                             {uploadedStudents.length > 0 && !isLocked && (
                                <Button onClick={handleConfirmRegistration} disabled={isSaving}>
                                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                    Confirm & Add {uploadedStudents.length} Students
                                </Button>
                             )}
                        </CardFooter>
                    </Card>
                </div>

                 <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>Registration Status for {selectedClass}</CardTitle>
                        <CardDescription>
                            After adding all students, distribute IDs. Once confirmed, lock the registration to make IDs permanent.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap items-start gap-4">
                       <div>
                         <Label className="text-xs text-muted-foreground">ID Status</Label>
                         {isLoading ? <Skeleton className="h-9 w-40 mt-1" /> : (
                            idsAssigned ? (
                                <Badge variant="default" className="text-base p-2 flex items-center gap-2 w-fit bg-green-600">
                                    <Award className="h-5 w-5" />
                                    Student IDs Assigned
                                </Badge>
                            ) : (
                                <Badge variant="secondary" className="text-base p-2 flex items-center gap-2 w-fit">
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    IDs Not Assigned
                                </Badge>
                            )
                         )}
                       </div>
                        <div>
                         <Label className="text-xs text-muted-foreground">Registration Lock</Label>
                         {isLoading ? <Skeleton className="h-9 w-40 mt-1" /> : (
                            isLocked ? (
                                <Badge variant="destructive" className="text-base p-2 flex items-center gap-2 w-fit">
                                    <Lock className="h-5 w-5" />
                                    Registration Locked
                                </Badge>
                            ) : (
                                <Badge variant="secondary" className="text-base p-2 flex items-center gap-2 w-fit">
                                    <LockOpen className="h-5 w-5" />
                                    Registration Unlocked
                                </Badge>
                            )
                         )}
                       </div>
                    </CardContent>
                    
                        <CardFooter className="gap-4">
                             <Button onClick={handleDistributeIds} disabled={isLoading || isDistributing || idsAssigned || isLocked}>
                                {isDistributing ? <Loader2 className="mr-2 animate-spin"/> : <Award className="mr-2" />}
                                Distribute Student IDs
                            </Button>
                             <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive" disabled={isLoading || isLocked || !idsAssigned}>
                                        <Lock className="mr-2" /> Lock Registration
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This will lock the student list for <span className="font-bold">{selectedClass}</span>. 
                                        After locking, student IDs will be permanent and no further changes or additions will be possible.
                                        This action cannot be undone.
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={handleLockRegistration}
                                        disabled={isLocking}
                                        className="bg-destructive hover:bg-destructive/90"
                                    >
                                        {isLocking && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                        Yes, Lock Registration
                                    </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </CardFooter>
                 </Card>
                
                <div className="mt-8">
                    <Card>
                        <CardHeader>
                             <CardTitle>Registered Students in {selectedClass || 'Selected Class'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {areStudentsLoading ? (
                                <div className="flex justify-center items-center h-48">
                                    <Loader2 className="h-8 w-8 animate-spin" />
                                </div>
                            ) : (
                                <ScrollArea className="h-96">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Student Access Code (ID)</TableHead>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Parent Name</TableHead>
                                                <TableHead>Parent Phone</TableHead>
                                                {level === LEVELS.ADVANCED && <TableHead>Series</TableHead>}
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {registeredStudents && [...registeredStudents].sort((a,b) => (a.studentId || 'ZZZ').localeCompare(b.studentId || 'ZZZ')).map((student) => (
                                                <TableRow key={student.id}>
                                                    <TableCell className="font-mono">{student.studentId || 'Unassigned'}</TableCell>
                                                    <TableCell className="font-medium">{student.name}</TableCell>
                                                    <TableCell>{student.parentName || '-'}</TableCell>
                                                    <TableCell>{student.parentPhone || '-'}</TableCell>
                                                    {level === LEVELS.ADVANCED && <TableCell>{student.series || '-'}</TableCell>}
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </ScrollArea>
                            )}
                        </CardContent>
                    </Card>
                </div>
                </>
            )}
        </div>
    );
}
```</content>
  </change>
  <change>
    <file>src/lib/types.ts</file>
    <content><![CDATA[import { Timestamp } from 'firebase/firestore';

export type SchoolRequest = {
  id: string;
  schoolName: string;
  schoolAlias: string;
  schoolAddress: string;
  schoolLogoUrl: string; // Should be base64 string
  adminFullName: string;
  adminEmail: string;
  adminPhoneNumber: string;
  adminUserId: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt?: Timestamp; // Make optional as it's server-generated
};

export type School = {
  id: string; // The alias
  name: string;
  address: string;
  logoUrl: string; // Can be a base64 data URL
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type UserProfile = {
    id: string;
    fullName: string;
    email: string;
    phoneNumber: string;
    isTeacher: boolean;
    schoolAlias: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
};

// For Broadsheet and Monitoring
export type Subject = {
  code: string;
  name: string;
  abbr: string;
  teacher?: { name: string; phone: string; };
};

export type Mark = {
  score: number;
  grade: string;
  teacherId?: string;
  submittedAt?: Date;
};

export type Student = {
    id: string; // Firestore document ID
    studentId?: string; // The human-readable ID, e.g. GHSB-F5A-01. Optional.
    name: string;
    sex: 'M' | 'F';
    class: string; // e.g., 'FORM FIVE ARTS'
    schoolAlias: string;
    series?: string; // e.g., 'S1' for A-Level
    parentName?: string;
    parentPhone?: string;
    residence?: string;
};


export type StudentWithMarks = {
  id: string; // Document ID
  studentId: string;
  fullName: string;
  sex: 'M' | 'F';
  marks: {
    [subjectCode: string]: Mark;
  };
  totalScore?: number;
  averageScore?: number;
  rank?: number;
  totalPoints?: number;
  papersSat?: number;
  papersPassed?: number;
  status?: 'PASS' | 'FAIL';
  gradeCounts?: Record<string, number>;
  pass?: boolean;
};

export type AcademicLevel = 'O-Level' | 'A-Level';
