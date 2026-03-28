'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserPlus, UploadCloud, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAdmin } from '@/context/AdminContext';

const studentFormSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  gender: z.enum(['Male', 'Female'], { required_error: 'Please select a gender' }),
  dateOfBirth: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid date' }),
  studentIdentifier: z.string().optional(),
});

export default function RegisterStudentsPage() {
  const { toast } = useToast();
  const { school } = useAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof studentFormSchema>>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      fullName: '',
    },
  });

  const generateStudentId = () => {
    if (!school?.id) return '';
    const year = new Date().getFullYear().toString().slice(-2);
    const randomNum = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
    const id = `${school.id.toUpperCase()}/S/${year}/${randomNum}`;
    form.setValue('studentIdentifier', id);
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Register Students</h1>
        <p className="text-muted-foreground">Add new students to your school's roster individually or in bulk.</p>
      </div>

      <Tabs defaultValue="single">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="single"><UserPlus className="w-4 h-4 mr-2" />Register Single Student</TabsTrigger>
          <TabsTrigger value="bulk"><UploadCloud className="w-4 h-4 mr-2" />Bulk Upload via Excel</TabsTrigger>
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
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      name="studentIdentifier"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Student ID</FormLabel>
                          <div className="flex items-center gap-2">
                            <FormControl>
                              <Input placeholder="Auto-generated or manual" {...field} />
                            </FormControl>
                            <Button type="button" variant="outline" onClick={generateStudentId}>Generate</Button>
                          </div>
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
                <p className="text-sm text-muted-foreground">Follow these steps to bulk upload students:</p>
                <ol className="list-decimal list-inside space-y-2 text-sm">
                  <li>Download the Excel template file.</li>
                  <li>Fill the template with your student data. Do not change the column headers.</li>
                  <li>Upload the completed file below.</li>
                </ol>
                <div className="flex gap-4">
                    <Button variant="secondary">
                        <FileText className="w-4 h-4 mr-2" />
                        Download Template
                    </Button>
                    <Button>
                        <UploadCloud className="w-4 h-4 mr-2" />
                        Upload Completed File
                    </Button>
                </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
