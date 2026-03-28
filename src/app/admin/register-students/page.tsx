'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserPlus, UploadCloud, FileText, Lock, ArrowLeft, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import * as XLSX from 'xlsx';
import { academicYears, olevelClasses, alevelSeries } from '@/lib/academic-structure';

// Schemas
const contextSchema = z.object({
  academicYear: z.string().nonempty("Academic Year is required"),
  academicLevel: z.enum(['O-Level', 'A-Level']),
  classOrSeries: z.string().nonempty("Class or Series is required"),
});

const studentFormSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  gender: z.enum(['Male', 'Female'], { required_error: 'Please select a gender' }),
  // Other fields from doc can be added here if needed
});

type ParsedStudent = { Name: string; Sex: string; "Parent Name": string; "Parent Phone": string, Residence: string };

export default function RegisterStudentsPage() {
  const { toast } = useToast();
  const [context, setContext] = useState<z.infer<typeof contextSchema> | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parsedStudents, setParsedStudents] = useState<ParsedStudent[]>([]);
  const [isRegistrationLocked, setIsRegistrationLocked] = useState(false);

  const contextForm = useForm<z.infer<typeof contextSchema>>({
    resolver: zodResolver(contextSchema),
    defaultValues: { academicLevel: 'O-Level' }
  });

  const studentForm = useForm<z.infer<typeof studentFormSchema>>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: { fullName: '' },
  });

  const watchedLevel = contextForm.watch('academicLevel');

  const availableClassesOrSeries = useMemo(() => {
    if (watchedLevel === 'O-Level') return olevelClasses;
    if (watchedLevel === 'A-Level') return [...alevelSeries.science, ...alevelSeries.arts];
    return [];
  }, [watchedLevel]);

  const handleDownloadTemplate = () => {
    const headers = ['Name', 'Sex', 'Parent Name', 'Parent Phone', 'Residence'];
    const ws = XLSX.utils.json_to_sheet([{}], { header: headers });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, "Student_Registration_Template.xlsx");
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json<ParsedStudent>(worksheet);
        
        // Basic validation
        if (json.length > 0 && ('Name' in json[0] && 'Sex' in json[0])) {
            setParsedStudents(json);
            toast({
              title: "File Uploaded",
              description: `${json.length} student records loaded for preview.`,
            });
        } else {
             toast({
              variant: "destructive",
              title: "Invalid File Format",
              description: "The Excel file must contain 'Name' and 'Sex' columns.",
            });
        }

      } catch (error) {
        console.error("Error parsing Excel file:", error);
        toast({
          variant: "destructive",
          title: "File Read Error",
          description: "There was an issue reading the uploaded file.",
        });
      }
    };
    reader.readAsArrayBuffer(file);
    // Reset file input to allow re-uploading the same file
    event.target.value = '';
  };
  
  const handleConfirmBulkUpload = () => {
    setIsSubmitting(true);
    // TODO: Implement actual Firestore write logic
    console.log("Registering bulk students:", context, parsedStudents);
    toast({
      title: 'Bulk Registration Confirmed',
      description: `${parsedStudents.length} students have been added to the class.`,
    });
    setTimeout(() => {
      setParsedStudents([]);
      setIsSubmitting(false);
    }, 1000);
  };

  const onSingleSubmit = (values: z.infer<typeof studentFormSchema>) => {
    setIsSubmitting(true);
     // TODO: Implement actual Firestore write logic
    console.log('Registering single student:', context, values);
    toast({
      title: 'Student Registered',
      description: `${values.fullName} has been added to the class.`,
    });
    setTimeout(() => {
      studentForm.reset();
      setIsSubmitting(false);
    }, 1000);
  };

  const handleLockRegistration = () => {
    // TODO: Implement actual Firestore write logic
    setIsRegistrationLocked(true);
    toast({
        title: "Registration Locked",
        description: "Student IDs are now permanent. No further registrations are allowed for this class.",
    })
  };
  
  const selectedClassName = useMemo(() => {
    if(!context?.classOrSeries) return '';
    const found = availableClassesOrSeries.find(c => c.id === context.classOrSeries);
    return found?.name || '';
  }, [context, availableClassesOrSeries]);

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">Register Students</h1>
          <p className="text-muted-foreground">Add new students to your school's roster for a specific class.</p>
        </div>
        {context && (
            <Button variant={isRegistrationLocked ? "destructive" : "secondary"} onClick={handleLockRegistration} disabled={isRegistrationLocked}>
                <Lock className="w-4 h-4 mr-2" />
                {isRegistrationLocked ? "Registration Locked" : "Lock Registration"}
            </Button>
        )}
      </div>

      {!context ? (
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Select Registration Context</CardTitle>
            <CardDescription>First, choose the academic year and class you want to register students into.</CardDescription>
          </CardHeader>
          <CardContent>
             <Form {...contextForm}>
              <form onSubmit={contextForm.handleSubmit(setContext)} className="space-y-6 max-w-md">
                 <FormField control={contextForm.control} name="academicYear" render={({ field }) => (
                    <FormItem><FormLabel>Academic Year</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select a year..." /></SelectTrigger></FormControl>
                            <SelectContent>{academicYears.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                        </Select><FormMessage />
                    </FormItem>
                )} />
                 <FormField control={contextForm.control} name="academicLevel" render={({ field }) => (
                    <FormItem><FormLabel>Academic Level</FormLabel>
                        <Select onValueChange={(value) => { field.onChange(value); contextForm.setValue('classOrSeries', ''); }} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select a level..." /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="O-Level">O-Level (Form 5)</SelectItem>
                                <SelectItem value="A-Level">A-Level (Upper 6)</SelectItem>
                            </SelectContent>
                        </Select><FormMessage />
                    </FormItem>
                )} />
                 {watchedLevel && <FormField control={contextForm.control} name="classOrSeries" render={({ field }) => (
                    <FormItem><FormLabel>Class / Series</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select a class or series..." /></SelectTrigger></FormControl>
                            <SelectContent>{availableClassesOrSeries.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                        </Select><FormMessage />
                    </FormItem>
                )} />}
                <Button type="submit">
                    <Settings className="w-4 h-4 mr-2"/>
                    Set Context & Proceed
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      ) : (
      <Tabs defaultValue="single">
        <div className="flex justify-between items-center mb-4 p-4 border rounded-lg bg-slate-50">
             <div>
                <p className="text-sm font-bold text-slate-800">Context: {context.academicYear} / {selectedClassName}</p>
                <p className="text-xs text-muted-foreground">Registering students for this class. You can change this context to switch to another class.</p>
             </div>
             <Button variant="outline" size="sm" onClick={() => setContext(null)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Change Context
             </Button>
        </div>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="single" disabled={isRegistrationLocked}><UserPlus className="w-4 h-4 mr-2" />Register Single Student</TabsTrigger>
          <TabsTrigger value="bulk" disabled={isRegistrationLocked}><UploadCloud className="w-4 h-4 mr-2" />Bulk Upload via Excel</TabsTrigger>
        </TabsList>
        <TabsContent value="single">
          <Card>
            <CardHeader><CardTitle>New Student Form</CardTitle><CardDescription>Fill in the details for a single student registration.</CardDescription></CardHeader>
            <CardContent>
              <Form {...studentForm}>
                <form onSubmit={studentForm.handleSubmit(onSingleSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <FormField control={studentForm.control} name="fullName" render={({ field }) => (
                        <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="e.g., John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={studentForm.control} name="gender" render={({ field }) => (
                        <FormItem><FormLabel>Gender</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl>
                              <SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem></SelectContent>
                            </Select><FormMessage />
                        </FormItem>
                    )} />
                  </div>
                  <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Registering...' : 'Register Student'}</Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="bulk">
          <Card>
            <CardHeader><CardTitle>Bulk Registration</CardTitle><CardDescription>Upload an Excel file with student data for quick registration.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                  <li>Download the Excel template file.</li>
                  <li>Fill the template with your student data. Do not change the column headers.</li>
                  <li>Upload the completed file below to preview before saving.</li>
                </ol>
                <div className="flex gap-4">
                    <Button variant="secondary" onClick={handleDownloadTemplate}><FileText className="w-4 h-4 mr-2" />Download Template</Button>
                    <div className="flex-1">
                      <Label htmlFor="bulk-upload" className="sr-only">Upload Excel File</Label>
                      <Input id="bulk-upload" type="file" onChange={handleFileUpload} accept=".xlsx, .xls, .csv" />
                    </div>
                </div>
                {parsedStudents.length > 0 && (
                    <div className="mt-6">
                        <h3 className="font-bold mb-2">Preview Data ({parsedStudents.length} records)</h3>
                         <div className="max-h-60 overflow-y-auto border rounded-lg">
                            <Table>
                                <TableHeader className="sticky top-0 bg-slate-50"><TableRow>{Object.keys(parsedStudents[0] || {}).map(key => <TableHead key={key}>{key}</TableHead>)}</TableRow></TableHeader>
                                <TableBody>{parsedStudents.map((student, idx) => (<TableRow key={idx}>{Object.values(student).map((value, vIdx) => <TableCell key={vIdx}>{value}</TableCell>)}</TableRow>))}</TableBody>
                            </Table>
                         </div>
                         <Button onClick={handleConfirmBulkUpload} className="mt-4" disabled={isSubmitting}>{isSubmitting ? 'Registering...' : `Confirm & Register ${parsedStudents.length} Students`}</Button>
                    </div>
                )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      )}
    </div>
  );
}
