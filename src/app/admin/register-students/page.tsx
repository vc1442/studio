'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserPlus, UploadCloud, FileText, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAdmin } from '@/context/AdminContext';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import * as XLSX from 'xlsx';

const studentFormSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  gender: z.enum(['Male', 'Female'], { required_error: 'Please select a gender' }),
  dateOfBirth: z.string().optional(),
  parentName: z.string().optional(),
  parentPhone: z.string().optional(),
  residence: z.string().optional(),
});

type ParsedStudent = {
  Name: string;
  Sex: string;
  'Parent Name': string;
  'Parent Phone': string;
  Residence: string;
};

export default function RegisterStudentsPage() {
  const { toast } = useToast();
  const { school } = useAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parsedStudents, setParsedStudents] = useState<ParsedStudent[]>([]);
  const [isRegistrationLocked, setIsRegistrationLocked] = useState(false);

  const form = useForm<z.infer<typeof studentFormSchema>>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: { fullName: '' },
  });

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
      const data = new Uint8Array(e.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json<ParsedStudent>(worksheet);
      setParsedStudents(json);
      toast({
        title: "File Uploaded",
        description: `${json.length} student records loaded for preview.`,
      });
    };
    reader.readAsArrayBuffer(file);
  };
  
  const handleConfirmBulkUpload = () => {
    setIsSubmitting(true);
    // TODO: Add Firestore bulk write logic here
    console.log("Registering bulk students:", parsedStudents);
    toast({
      title: 'Bulk Registration Confirmed',
      description: `${parsedStudents.length} students have been added to the roster.`,
    });
    setTimeout(() => {
      setParsedStudents([]);
      setIsSubmitting(false);
    }, 1000);
  };


  const onSingleSubmit = (values: z.infer<typeof studentFormSchema>) => {
    setIsSubmitting(true);
    console.log('Registering single student:', values);
    toast({
      title: 'Student Registered',
      description: `${values.fullName} has been added.`,
    });
    // TODO: Add Firestore logic here
    setTimeout(() => {
      form.reset();
      setIsSubmitting(false);
    }, 1000);
  };

  const handleLockRegistration = () => {
    // TODO: Firestore logic to write to classRegistrationStatus collection
    setIsRegistrationLocked(true);
    toast({
        title: "Registration Locked",
        description: "Student IDs are now permanent. No further registrations are allowed for this class.",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-2xl font-bold">Register Students</h1>
            <p className="text-muted-foreground">Add new students to your school's roster individually or in bulk.</p>
        </div>
        <Button variant={isRegistrationLocked ? "destructive" : "secondary"} onClick={handleLockRegistration}>
            <Lock className="w-4 h-4 mr-2" />
            {isRegistrationLocked ? "Registration Locked" : "Lock Registration"}
        </Button>
      </div>

      <Tabs defaultValue="single">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="single" disabled={isRegistrationLocked}><UserPlus className="w-4 h-4 mr-2" />Register Single Student</TabsTrigger>
          <TabsTrigger value="bulk" disabled={isRegistrationLocked}><UploadCloud className="w-4 h-4 mr-2" />Bulk Upload via Excel</TabsTrigger>
        </TabsList>
        <TabsContent value="single">
          <Card>
            <CardHeader>
              <CardTitle>New Student Form</CardTitle>
              <CardDescription>Fill in the details for a single student registration.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSingleSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., John Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="gender"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gender</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select gender" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Male">Male</SelectItem>
                                <SelectItem value="Female">Female</SelectItem>
                              </SelectContent>
                            </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="dateOfBirth"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date of Birth</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="parentName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Parent's Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Parent's full name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="parentPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Parent's Phone</FormLabel>
                          <FormControl>
                            <Input placeholder="+237 6XX XXX XXX" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="residence"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Residence</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Molyko, Buea" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Registering...' : 'Register Student'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="bulk">
          <Card>
            <CardHeader>
              <CardTitle>Bulk Registration</CardTitle>
              <CardDescription>Upload an Excel file with student data for quick registration.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                  <li>Download the Excel template file.</li>
                  <li>Fill the template with your student data. Do not change the column headers.</li>
                  <li>Upload the completed file below to preview before saving.</li>
                </ol>
                <div className="flex gap-4">
                    <Button variant="secondary" onClick={handleDownloadTemplate}>
                        <FileText className="w-4 h-4 mr-2" />
                        Download Template
                    </Button>
                    <div className="flex-1">
                        <Input id="bulk-upload" type="file" onChange={handleFileUpload} accept=".xlsx, .xls" />
                    </div>
                </div>

                {parsedStudents.length > 0 && (
                    <div className="mt-6">
                        <h3 className="font-bold mb-2">Preview Data ({parsedStudents.length} records)</h3>
                         <div className="max-h-60 overflow-y-auto border rounded-lg">
                            <Table>
                                <TableHeader className="sticky top-0 bg-slate-50">
                                    <TableRow>
                                        {Object.keys(parsedStudents[0]).map(key => <TableHead key={key}>{key}</TableHead>)}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {parsedStudents.map((student, idx) => (
                                        <TableRow key={idx}>
                                            {Object.values(student).map((value, vIdx) => <TableCell key={vIdx}>{value}</TableCell>)}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                         </div>
                         <Button onClick={handleConfirmBulkUpload} className="mt-4" disabled={isSubmitting}>
                            {isSubmitting ? 'Registering...' : `Confirm & Register ${parsedStudents.length} Students`}
                         </Button>
                    </div>
                )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
