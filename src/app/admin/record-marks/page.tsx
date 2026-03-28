'use client';

import { useState, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import { academicYears, mockTypes, olevelClasses, alevelSeries } from '@/lib/academic-structure';
import type { Subject } from '@/lib/types';

// Schemas
const contextSchema = z.object({
  academicYear: z.string().nonempty("Academic Year is required"),
  mockType: z.string().nonempty("Mock Type is required"),
  academicLevel: z.enum(['O-Level', 'A-Level']),
  classOrSeries: z.string().nonempty("Class or Series is required"),
  subject: z.string().nonempty("Subject is required"),
});

const marksSchema = z.object({
  marks: z.array(z.object({
    studentId: z.string(),
    studentName: z.string(),
    score: z.coerce.number().min(0, 'Score must be >= 0').max(100, 'Score must be <= 100').optional(),
  }))
});

// Dummy data for now
const dummyStudents = [
  { id: '1', name: 'Abanda Herman' },
  { id: '2', name: 'Bongwong Faith' },
  { id: '3', name: 'Chenwi Gilbert' },
  { id: '4', name: 'Djomo Erika' },
  { id: '5', name: 'Eposi Frank' },
];


export default function RecordMarksPage() {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [selections, setSelections] = useState<z.infer<typeof contextSchema> | null>(null);
  
  const contextForm = useForm<z.infer<typeof contextSchema>>({
    resolver: zodResolver(contextSchema),
    defaultValues: { academicLevel: 'O-Level' }
  });

  const marksForm = useForm<z.infer<typeof marksSchema>>({
    resolver: zodResolver(marksSchema),
  });
  
  const { fields, control } = useFieldArray({
    control: marksForm.control,
    name: "marks",
  });
  
  const watchedLevel = contextForm.watch('academicLevel');
  const watchedClass = contextForm.watch('classOrSeries');

  const availableClassesOrSeries = useMemo(() => {
    if (watchedLevel === 'O-Level') {
      return olevelClasses;
    }
    if (watchedLevel === 'A-Level') {
      return [...alevelSeries.science, ...alevelSeries.arts];
    }
    return [];
  }, [watchedLevel]);

  const availableSubjects = useMemo((): Subject[] => {
    if (!watchedLevel || !watchedClass) return [];
    const found = availableClassesOrSeries.find(c => c.id === watchedClass);
    return found ? found.subjects : [];
  }, [watchedLevel, watchedClass, availableClassesOrSeries]);
  
  const handleContextSubmit = (data: z.infer<typeof contextSchema>) => {
    setSelections(data);
    // In a real app, you'd fetch students for the selected class here.
    // For now, use dummy data.
    marksForm.reset({
      marks: dummyStudents.map(s => ({ studentId: s.id, studentName: s.name, score: 0 }))
    });
    setStep(2);
  };

  const handleMarksSubmit = (data: z.infer<typeof marksSchema>) => {
    console.log("Submitting marks:", selections, data.marks);
    toast({
      title: "Marks Submitted Successfully",
      description: `Marks for ${selections?.subject} have been recorded.`,
    });
    // In a real app, this would write to Firestore
    // Optional: go back to step 1 to enter more marks
    // setStep(1); 
  };

  const selectedSubjectName = useMemo(() => {
     if(!selections?.subject) return '';
     const subject = availableSubjects.find(s => s.code === selections.subject);
     return subject?.name || '';
  }, [selections, availableSubjects]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Record Marks</h1>
        <p className="text-muted-foreground">A guided wizard to help you enter student marks accurately.</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
             {step === 2 && <Button variant="outline" size="icon" onClick={() => setStep(1)}><ArrowLeft className="h-4 w-4" /></Button>}
            <div>
                <CardTitle>Step {step}: {step === 1 ? "Select Examination Details" : `Enter Marks for ${selectedSubjectName}`}</CardTitle>
                <CardDescription>{step === 1 ? "Choose the context for the marks you want to enter." : "Enter the score for each student. Use the 'Enter' key to navigate."}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {step === 1 ? (
            <Form {...contextForm}>
              <form onSubmit={contextForm.handleSubmit(handleContextSubmit)} className="space-y-6 max-w-2xl">
                <FormField control={contextForm.control} name="academicYear" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Academic Year</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select a year..." /></SelectTrigger></FormControl>
                            <SelectContent>{academicYears.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                        </Select><FormMessage />
                    </FormItem>
                )} />
                 <FormField control={contextForm.control} name="mockType" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Mock Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select a mock type..." /></SelectTrigger></FormControl>
                            <SelectContent>{mockTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                        </Select><FormMessage />
                    </FormItem>
                )} />
                 <FormField control={contextForm.control} name="academicLevel" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Academic Level</FormLabel>
                        <Select onValueChange={(value) => { field.onChange(value); contextForm.setValue('classOrSeries', ''); contextForm.setValue('subject', ''); }} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select a level..." /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="O-Level">O-Level (Form 5)</SelectItem>
                                <SelectItem value="A-Level">A-Level (Upper 6)</SelectItem>
                            </SelectContent>
                        </Select><FormMessage />
                    </FormItem>
                )} />

                {watchedLevel && <FormField control={contextForm.control} name="classOrSeries" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Class / Series</FormLabel>
                        <Select onValueChange={(value) => { field.onChange(value); contextForm.setValue('subject', ''); }} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select a class or series..." /></SelectTrigger></FormControl>
                            <SelectContent>{availableClassesOrSeries.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                        </Select><FormMessage />
                    </FormItem>
                )} />}
                
                {watchedClass && <FormField control={contextForm.control} name="subject" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Subject</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select a subject to mark..." /></SelectTrigger></FormControl>
                            <SelectContent>{availableSubjects.map(s => <SelectItem key={s.code} value={s.code}>{s.name} ({s.abbr})</SelectItem>)}</SelectContent>
                        </Select><FormMessage />
                    </FormItem>
                )} />}

                <Button type="submit">Proceed to Enter Marks</Button>
              </form>
            </Form>
          ) : (
            <Form {...marksForm}>
              <form onSubmit={marksForm.handleSubmit(handleMarksSubmit)} className="space-y-6">
                 <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">S/N</TableHead>
                      <TableHead>Student Name</TableHead>
                      <TableHead className="w-[150px] text-right">Score (/100)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((field, index) => (
                      <TableRow key={field.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{field.studentName}</TableCell>
                        <TableCell className="text-right">
                          <Input
                            type="number"
                            {...marksForm.register(`marks.${index}.score`)}
                            className="text-right"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const nextIndex = index + 1;
                                    if (nextIndex < fields.length) {
                                        const nextInput = document.querySelector(`input[name="marks.${nextIndex}.score"]`) as HTMLInputElement;
                                        nextInput?.focus();
                                        nextInput?.select();
                                    }
                                }
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="flex gap-4">
                    <Button type="submit">Save and Finalize Marks</Button>
                    <Button variant="outline" onClick={() => setStep(1)}>Go Back</Button>
                </div>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
