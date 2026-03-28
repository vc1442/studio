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
import { ArrowLeft, Edit, ListChecks } from 'lucide-react';
import { academicYears, mockTypes, olevelClasses, alevelSeries } from '@/lib/academic-structure';
import type { Subject } from '@/lib/types';

// Schemas
const contextSchema = z.object({
  academicYear: z.string().nonempty("Academic Year is required"),
  mockType: z.string().nonempty("Mock Type is required"),
  academicLevel: z.enum(['O-Level', 'A-Level']),
  classOrSeries: z.string().nonempty("Class or Series is required"),
});

const singleSubjectSchema = z.object({
  subject: z.string().nonempty("Please select a subject"),
});

const marksSchema = z.object({
  marks: z.array(z.object({
    studentId: z.string(),
    studentName: z.string(),
    score: z.coerce.number().min(0, 'Score must be >= 0').max(100, 'Score must be <= 100').optional(),
  }))
});

const bulkMarksSchema = z.object({
  marks: z.array(z.object({
    studentId: z.string(),
    studentName: z.string(),
    scores: z.record(z.string(), z.coerce.number().min(0, 'Score must be >= 0').max(100, 'Score must be <= 100').optional()),
  }))
});


// Dummy data for now
const dummyStudents = [
  { id: '1', studentIdentifier: 'GHSB/S/23/001', name: 'Abanda Herman' },
  { id: '2', studentIdentifier: 'GHSB/S/23/002', name: 'Bongwong Faith' },
  { id: '3', studentIdentifier: 'GHSB/S/23/003', name: 'Chenwi Gilbert' },
  { id: '4', studentIdentifier: 'GHSB/S/23/004', name: 'Djomo Erika' },
  { id: '5', studentIdentifier: 'GHSB/S/23/005', name: 'Eposi Frank' },
];

type Stage = 'context' | 'mode_select' | 'bulk_entry' | 'individual_entry_subject' | 'individual_entry_marks';

export default function RecordMarksPage() {
  const { toast } = useToast();
  const [stage, setStage] = useState<Stage>('context');
  const [selections, setSelections] = useState<z.infer<typeof contextSchema> | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<z.infer<typeof singleSubjectSchema> | null>(null);
  
  const contextForm = useForm<z.infer<typeof contextSchema>>({
    resolver: zodResolver(contextSchema),
    defaultValues: { academicLevel: 'O-Level', mockType: 'MOCK' }
  });

  const singleSubjectForm = useForm<z.infer<typeof singleSubjectSchema>>({
    resolver: zodResolver(singleSubjectSchema),
  });
  
  const marksForm = useForm<z.infer<typeof marksSchema>>({
    resolver: zodResolver(marksSchema),
  });

  const bulkMarksForm = useForm<z.infer<typeof bulkMarksSchema>>({
    resolver: zodResolver(bulkMarksSchema),
  });

  const { fields: studentMarkFields } = useFieldArray({ control: marksForm.control, name: "marks" });
  const { fields: studentBulkMarkFields } = useFieldArray({ control: bulkMarksForm.control, name: "marks" });
  
  const watchedLevel = contextForm.watch('academicLevel');
  const watchedClass = contextForm.watch('classOrSeries');

  const availableClassesOrSeries = useMemo(() => {
    if (watchedLevel === 'O-Level') return olevelClasses;
    if (watchedLevel === 'A-Level') return [...alevelSeries.science, ...alevelSeries.arts];
    return [];
  }, [watchedLevel]);

  const classSubjects = useMemo((): Subject[] => {
    if (!watchedLevel || !watchedClass) return [];
    
    if (watchedLevel === 'A-Level') {
        const isScience = alevelSeries.science.some(s => s.id === watchedClass);
        if (isScience) return alevelSubjects.filter(s => alevelSeries.science.flatMap(series => series.subjects).some(sub => sub.code === s.code));
        const isArts = alevelSeries.arts.some(s => s.id === watchedClass);
        if (isArts) return alevelSubjects.filter(s => alevelSeries.arts.flatMap(series => series.subjects).some(sub => sub.code === s.code));
    }
    
    const found = availableClassesOrSeries.find(c => c.id === watchedClass);
    return found ? found.subjects : [];
  }, [watchedLevel, watchedClass, availableClassesOrSeries]);
  
  const handleContextSubmit = (data: z.infer<typeof contextSchema>) => {
    setSelections(data);
    setStage('mode_select');
  };

  const goToBulkEntry = () => {
    bulkMarksForm.reset({
      marks: dummyStudents.map(s => ({ studentId: s.id, studentName: s.name, scores: {} }))
    });
    setStage('bulk_entry');
  };

  const goToIndividualEntry = () => {
    singleSubjectForm.reset();
    marksForm.reset();
    setStage('individual_entry_subject');
  };

  const handleSingleSubjectSubmit = (data: z.infer<typeof singleSubjectSchema>) => {
    setSelectedSubject(data);
    marksForm.reset({
      marks: dummyStudents.map(s => ({ studentId: s.id, studentName: s.name, score: undefined }))
    });
    setStage('individual_entry_marks');
  };

  const handleMarksSubmit = (data: z.infer<typeof marksSchema>) => {
    console.log("Submitting individual marks:", selections, selectedSubject, data.marks);
    toast({
      title: "Marks Submitted Successfully",
      description: `Marks for ${selectedSubject?.subject} have been recorded.`,
    });
  };

  const handleBulkMarksSubmit = (data: z.infer<typeof bulkMarksSchema>) => {
    console.log("Submitting bulk marks:", selections, data.marks);
    toast({
      title: "Bulk Marks Submitted Successfully",
      description: `All marks for ${selections?.classOrSeries} have been recorded.`,
    });
  };
  
  const handleBulkKeyDown = (e: React.KeyboardEvent, studentIndex: number, subjectIndex: number) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();

    const totalSubjects = classSubjects.length;
    const totalStudents = dummyStudents.length;

    let nextSubjectIndex = subjectIndex + 1;
    let nextStudentIndex = studentIndex;

    if (nextSubjectIndex >= totalSubjects) {
      nextSubjectIndex = 0;
      nextStudentIndex++;
    }
    
    if (nextStudentIndex >= totalStudents) {
        // End of grid, maybe focus the save button
        const saveButton = document.querySelector('button[type="submit"]') as HTMLButtonElement;
        saveButton?.focus();
        return;
    }

    const nextSubjectCode = classSubjects[nextSubjectIndex].code;
    const nextInput = document.querySelector(`input[name="marks.${nextStudentIndex}.scores.${nextSubjectCode}"]`) as HTMLInputElement;

    if (nextInput) {
      nextInput.focus();
      nextInput.select();
    }
  };


  const selectedClassName = useMemo(() => {
     if(!selections?.classOrSeries) return '';
     const found = availableClassesOrSeries.find(c => c.id === selections.classOrSeries);
     return found?.name || '';
  }, [selections, availableClassesOrSeries]);
  
  const selectedSubjectName = useMemo(() => {
     if(!selectedSubject?.subject) return '';
     const subject = classSubjects.find(s => s.code === selectedSubject.subject);
     return subject?.name || '';
  }, [selectedSubject, classSubjects]);

  const renderContent = () => {
    switch(stage) {
      case 'context':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Select Examination Context</CardTitle>
              <CardDescription>Choose the year, mock type, and class for which you want to enter marks.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...contextForm}>
                <form onSubmit={contextForm.handleSubmit(handleContextSubmit)} className="space-y-6 max-w-2xl">
                  {/* ... Context form fields ... */}
                   <FormField control={contextForm.control} name="academicYear" render={({ field }) => ( <FormItem> <FormLabel>Academic Year</FormLabel> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue placeholder="Select a year..." /></SelectTrigger></FormControl> <SelectContent>{academicYears.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent> </Select><FormMessage /> </FormItem> )} />
                   <FormField control={contextForm.control} name="mockType" render={({ field }) => ( <FormItem> <FormLabel>Mock Type</FormLabel> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue placeholder="Select a mock type..." /></SelectTrigger></FormControl> <SelectContent>{mockTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent> </Select><FormMessage /> </FormItem> )} />
                   <FormField control={contextForm.control} name="academicLevel" render={({ field }) => ( <FormItem> <FormLabel>Academic Level</FormLabel> <Select onValueChange={(value) => { field.onChange(value); contextForm.setValue('classOrSeries', ''); }} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue placeholder="Select a level..." /></SelectTrigger></FormControl> <SelectContent> <SelectItem value="O-Level">O-Level (Form 5)</SelectItem> <SelectItem value="A-Level">A-Level (Upper 6)</SelectItem> </SelectContent> </Select><FormMessage /> </FormItem> )} />
                   {watchedLevel && <FormField control={contextForm.control} name="classOrSeries" render={({ field }) => ( <FormItem> <FormLabel>Class / Series</FormLabel> <Select onValueChange={(value) => { field.onChange(value); }} value={field.value}> <FormControl><SelectTrigger><SelectValue placeholder="Select a class or series..." /></SelectTrigger></FormControl> <SelectContent>{availableClassesOrSeries.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent> </Select><FormMessage /> </FormItem> )} />}
                  <Button type="submit">Proceed to Select Entry Mode</Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        );
      
      case 'mode_select':
        return (
          <Card>
             <CardHeader>
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={() => setStage('context')}><ArrowLeft className="h-4 w-4" /></Button>
                    <div>
                        <CardTitle>Step 2: Choose Mark Entry Mode</CardTitle>
                        <CardDescription>For {selectedClassName} - {selections?.mockType} {selections?.academicYear}</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                <Button variant="outline" className="h-auto p-6 flex flex-col items-start gap-2" onClick={goToBulkEntry}>
                    <ListChecks className="w-8 h-8 text-primary"/>
                    <h3 className="text-lg font-bold">Bulk Marks Entry</h3>
                    <p className="text-sm text-muted-foreground text-left">Enter marks for all subjects for the selected class in a single grid.</p>
                </Button>
                 <Button variant="outline" className="h-auto p-6 flex flex-col items-start gap-2" onClick={goToIndividualEntry}>
                    <Edit className="w-8 h-8 text-primary"/>
                    <h3 className="text-lg font-bold">Single Subject Entry</h3>
                    <p className="text-sm text-muted-foreground text-left">Select one subject and enter marks for all students in that subject.</p>
                </Button>
            </CardContent>
          </Card>
        );

      case 'bulk_entry':
         return (
            <Card>
                <CardHeader>
                  <div className="flex items-center gap-4">
                      <Button variant="outline" size="icon" onClick={() => setStage('mode_select')}><ArrowLeft className="h-4 w-4" /></Button>
                      <div>
                          <CardTitle>Bulk Entry for {selectedClassName}</CardTitle>
                          <CardDescription>Enter scores for all subjects. Use 'Enter' to move to the next cell.</CardDescription>
                      </div>
                  </div>
              </CardHeader>
               <CardContent>
                 <Form {...bulkMarksForm}>
                    <form onSubmit={bulkMarksForm.handleSubmit(handleBulkMarksSubmit)}>
                      <div className="overflow-x-auto border rounded-lg">
                        <Table>
                          <TableHeader className="bg-slate-50">
                            <TableRow>
                              <TableHead className="sticky left-0 bg-slate-50 z-10">Student ID</TableHead>
                              <TableHead className="sticky left-[150px] bg-slate-50 z-10">Student Name</TableHead>
                              {classSubjects.map(s => <TableHead key={s.code} className="text-center">{s.abbr}</TableHead>)}
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {studentBulkMarkFields.map((field, studentIndex) => (
                              <TableRow key={field.id}>
                                <TableCell className="sticky left-0 bg-white font-mono">{dummyStudents[studentIndex].studentIdentifier}</TableCell>
                                <TableCell className="sticky left-[150px] bg-white font-medium">{field.studentName}</TableCell>
                                {classSubjects.map((subject, subjectIndex) => (
                                   <TableCell key={subject.code}>
                                      <FormField
                                        key={subject.code}
                                        control={bulkMarksForm.control}
                                        name={`marks.${studentIndex}.scores.${subject.code}`}
                                        render={({ field: formField }) => (
                                          <FormItem>
                                            <FormControl>
                                              <Input
                                                type="number"
                                                className="min-w-[70px] text-right no-spinner"
                                                {...formField}
                                                onChange={e => formField.onChange(e.target.value === '' ? undefined : e.target.value)}
                                                onKeyDown={(e) => handleBulkKeyDown(e, studentIndex, subjectIndex)}
                                              />
                                            </FormControl>
                                          </FormItem>
                                        )}
                                      />
                                   </TableCell>
                                ))}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                       <Button className="mt-6" type="submit">Save All Marks</Button>
                    </form>
                 </Form>
               </CardContent>
            </Card>
        );

      case 'individual_entry_subject':
         return (
             <Card>
                <CardHeader>
                  <div className="flex items-center gap-4">
                      <Button variant="outline" size="icon" onClick={() => setStage('mode_select')}><ArrowLeft className="h-4 w-4" /></Button>
                      <div>
                          <CardTitle>Single Subject Entry: Select Subject</CardTitle>
                          <CardDescription>Choose the subject you want to enter marks for in {selectedClassName}.</CardDescription>
                      </div>
                  </div>
              </CardHeader>
              <CardContent>
                 <Form {...singleSubjectForm}>
                    <form onSubmit={singleSubjectForm.handleSubmit(handleSingleSubjectSubmit)} className="max-w-md space-y-6">
                       <FormField
                          control={singleSubjectForm.control}
                          name="subject"
                          render={({ field }) => (
                              <FormItem>
                                  <FormLabel>Subject</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                      <FormControl><SelectTrigger><SelectValue placeholder="Select a subject..." /></SelectTrigger></FormControl>
                                      <SelectContent>{classSubjects.map(s => <SelectItem key={s.code} value={s.code}>{s.name} ({s.abbr})</SelectItem>)}</SelectContent>
                                  </Select>
                                  <FormMessage />
                              </FormItem>
                          )}
                        />
                       <Button type="submit">Proceed to Enter Marks</Button>
                    </form>
                 </Form>
              </CardContent>
            </Card>
        );

      case 'individual_entry_marks':
         return (
            <Card>
                <CardHeader>
                  <div className="flex items-center gap-4">
                      <Button variant="outline" size="icon" onClick={() => setStage('individual_entry_subject')}><ArrowLeft className="h-4 w-4" /></Button>
                      <div>
                          <CardTitle>Entering Marks for {selectedSubjectName}</CardTitle>
                          <CardDescription>Use 'Enter' to quickly move to the next student.</CardDescription>
                      </div>
                  </div>
              </CardHeader>
               <CardContent>
                 <Form {...marksForm}>
                  <form onSubmit={marksForm.handleSubmit(handleMarksSubmit)} className="space-y-6 max-w-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[100px]">S/N</TableHead>
                          <TableHead>Student Name</TableHead>
                          <TableHead className="w-[150px] text-right">Score (/100)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {studentMarkFields.map((field, index) => (
                          <TableRow key={field.id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell>{field.studentName}</TableCell>
                            <TableCell className="text-right">
                              <FormField
                                key={field.id}
                                control={marksForm.control}
                                name={`marks.${index}.score`}
                                render={({ field: formField }) => (
                                  <FormItem>
                                     <FormControl>
                                      <Input
                                        type="number"
                                        className="text-right no-spinner"
                                        {...formField}
                                        onChange={e => formField.onChange(e.target.value === '' ? undefined : e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                const nextIndex = index + 1;
                                                if (nextIndex < studentMarkFields.length) {
                                                    const nextInput = document.querySelector(`input[name="marks.${nextIndex}.score"]`) as HTMLInputElement;
                                                    nextInput?.focus();
                                                    nextInput?.select();
                                                }
                                            }
                                        }}
                                      />
                                      </FormControl>
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                     <Button type="submit">Save Marks for {selectedSubjectName}</Button>
                  </form>
                </Form>
               </CardContent>
            </Card>
        );

    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Record Marks</h1>
        <p className="text-muted-foreground">A guided wizard to help you enter student marks accurately.</p>
      </div>
      {renderContent()}
    </div>
  );
}
