'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { olevelSubjects, alevelSubjects } from '@/lib/subjects';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';

const step1Schema = z.object({
  academicYear: z.string().nonempty('Academic Year is required'),
  academicLevel: z.enum(['O-Level', 'A-Level'], { required_error: 'Academic Level is required' }),
  mockType: z.enum(['PRE-MOCK', 'MOCK'], { required_error: 'Mock Type is required' }),
  subject: z.string().nonempty('Subject is required'),
});

const marksSchema = z.object({
  marks: z.array(z.object({
    studentId: z.string(),
    studentName: z.string(),
    score: z.coerce.number().min(0, 'Score must be at least 0').max(100, 'Score cannot exceed 100'),
  }))
});

// Dummy data
const dummyClasses = ['Form 5A', 'Form 5B', 'Lower Sixth Arts', 'Lower Sixth Science'];
const dummyStudents = {
  'Form 5A': [
    { id: '1', name: 'Abanda Herman' },
    { id: '2', name: 'Bongwong Faith' },
    { id: '3', name: 'Chenwi Gilbert' },
  ],
  'Lower Sixth Science': [
    { id: '101', name: 'Ngufor Peter' },
    { id: '102', name: 'Fonguh Ashley' },
  ]
};

export default function RecordMarksPage() {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [selections, setSelections] = useState<z.infer<typeof step1Schema> | null>(null);

  const step1Form = useForm<z.infer<typeof step1Schema>>({
    resolver: zodResolver(step1Schema),
  });

  const marksForm = useForm<z.infer<typeof marksSchema>>({
    resolver: zodResolver(marksSchema),
  });
  const { fields, control } = useFieldArray({
    control: marksForm.control,
    name: "marks",
  });

  const handleStep1Submit = (data: z.infer<typeof step1Schema>) => {
    setSelections(data);
    const studentsForClass = (dummyStudents as any)[data.academicYear] || (dummyStudents as any)['Form 5A'];
    marksForm.reset({
      marks: studentsForClass.map((s: any) => ({ studentId: s.id, studentName: s.name, score: 0 }))
    });
    setStep(2);
  };

  const handleMarksSubmit = (data: z.infer<typeof marksSchema>) => {
    console.log("Submitting marks:", data.marks);
    toast({
      title: "Marks Submitted Successfully",
      description: `Marks for ${selections?.subject} have been recorded.`,
    });
    // In a real app, this would write to Firestore
    setStep(1); // Go back to step 1
  };

  const availableSubjects = selections?.academicLevel === 'A-Level' ? alevelSubjects : olevelSubjects;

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
                <CardTitle>Step {step}: {step === 1 ? "Select Examination Details" : `Enter Marks for ${selections?.subject}`}</CardTitle>
                <CardDescription>{step === 1 ? "Choose the context for the marks you want to enter." : "Enter the score for each student below."}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {step === 1 ? (
            <Form {...step1Form}>
              <form onSubmit={step1Form.handleSubmit(handleStep1Submit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select name="academicYear" onValueChange={(value) => step1Form.setValue('academicYear', value)}>
                    <SelectTrigger><SelectValue placeholder="Select Class" /></SelectTrigger>
                    <SelectContent>
                      {dummyClasses.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                   <Select name="academicLevel" onValueChange={(value) => step1Form.setValue('academicLevel', value as any)}>
                    <SelectTrigger><SelectValue placeholder="Select Academic Level" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="O-Level">O-Level</SelectItem>
                      <SelectItem value="A-Level">A-Level</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select name="mockType" onValueChange={(value) => step1Form.setValue('mockType', value as any)}>
                    <SelectTrigger><SelectValue placeholder="Select Mock Type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PRE-MOCK">PRE-MOCK</SelectItem>
                      <SelectItem value="MOCK">MOCK</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select name="subject" onValueChange={(value) => step1Form.setValue('subject', value)}>
                    <SelectTrigger><SelectValue placeholder="Select Subject" /></SelectTrigger>
                    <SelectContent>
                        {(step1Form.watch('academicLevel') === 'A-Level' ? alevelSubjects : olevelSubjects).map(s => <SelectItem key={s.code} value={s.name}>{s.name} ({s.abbr})</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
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
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Button type="submit">Save Marks</Button>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
