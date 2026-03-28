'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Edit, ListChecks, Upload, Download } from 'lucide-react';
import { academicYears, mockTypes, olevelClasses, alevelSeries, allALevelArtsSubjects, allALevelScienceSubjects } from '@/lib/academic-structure';
import type { Subject } from '@/lib/types';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';

// Dummy data
const dummyStudents = [
  { id: '1', studentIdentifier: 'GHSB/S/23/001', name: 'Abanda Herman' },
  { id: '2', studentIdentifier: 'GHSB/S/23/002', name: 'Bongwong Faith' },
  { id: '3', studentIdentifier: 'GHSB/S/23/003', name: 'Chenwi Gilbert' },
  { id: '4', studentIdentifier: 'GHSB/S/23/004', name: 'Djomo Erika' },
  { id: '5', studentIdentifier: 'GHSB/S/23/005', name: 'Eposi Frank' },
];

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


type Stage = 
  | 'initial'
  | 'o_level_class'
  | 'a_level_stream'
  | 'a_level_series'
  | 'entry_mode'
  | 'individual_subject'
  | 'individual_marks'
  | 'bulk_marks';

export default function RecordMarksPage() {
    const { toast } = useToast();
    const [stage, setStage] = useState<Stage>('initial');
    const [year, setYear] = useState('');
    const [mockType, setMockType] = useState('');
    const [level, setLevel] = useState<'O-Level' | 'A-Level' | null>(null);
    const [stream, setStream] = useState<'Arts' | 'Science' | null>(null);
    const [selectedClass, setSelectedClass] = useState<{id: string, name: string} | null>(null);
    const [selectedSubject, setSelectedSubject] = useState<{code: string, name: string} | null>(null);

    const marksForm = useForm<z.infer<typeof marksSchema>>({ resolver: zodResolver(marksSchema) });
    const bulkMarksForm = useForm<z.infer<typeof bulkMarksSchema>>({ resolver: zodResolver(bulkMarksSchema) });

    const { fields: studentMarkFields } = useFieldArray({ control: marksForm.control, name: "marks" });
    const { fields: studentBulkMarkFields } = useFieldArray({ control: bulkMarksForm.control, name: "marks" });

    const handleBack = () => {
        switch(stage) {
            case 'o_level_class':
            case 'a_level_stream':
                setStage('initial');
                break;
            case 'a_level_series':
                setStage('a_level_stream');
                break;
            case 'entry_mode':
                if (level === 'O-Level') setStage('o_level_class');
                else setStage('a_level_stream');
                break;
            case 'individual_subject':
            case 'bulk_marks':
                setStage('entry_mode');
                break;
            case 'individual_marks':
                setStage('individual_subject');
                break;
            default:
                setStage('initial');
        }
    };
    
    const contextReady = year && mockType;

    const currentSeries = useMemo(() => {
        if (level !== 'A-Level' || !stream) return [];
        return stream === 'Science' ? alevelSeries.science : alevelSeries.arts;
    }, [level, stream]);
    
    const classSubjects = useMemo((): Subject[] => {
      if (!selectedClass) return [];
      
      if (selectedClass.id === 'U6ART') return allALevelArtsSubjects;
      if (selectedClass.id === 'U6SCI') return allALevelScienceSubjects;

      const oLevelClass = olevelClasses.find(c => c.id === selectedClass.id);
      if (oLevelClass) return oLevelClass.subjects;
      
      const aLevelSerie = [...alevelSeries.science, ...alevelSeries.arts].find(s => s.id === selectedClass.id);
      if (aLevelSerie) return aLevelSerie.subjects;

      return [];
    }, [selectedClass]);

    const handleSingleSubjectSubmit = (subjectCode: string) => {
        const subject = classSubjects.find(s => s.code === subjectCode);
        if (!subject) return;
        setSelectedSubject(subject);
        marksForm.reset({
            marks: dummyStudents.map(s => ({ studentId: s.id, studentName: s.name, score: undefined }))
        });
        setStage('individual_marks');
    };
    
    const handleMarksSubmit = (data: z.infer<typeof marksSchema>) => {
      console.log("Submitting individual marks:", year, mockType, selectedClass, selectedSubject, data.marks);
      toast({
        title: "Marks Submitted Successfully",
        description: `Marks for ${selectedSubject?.name} have been recorded.`,
      });
    };

    const handleBulkMarksSubmit = (data: z.infer<typeof bulkMarksSchema>) => {
      console.log("Submitting bulk marks:", year, mockType, selectedClass, data.marks);
      toast({
        title: "Bulk Marks Submitted Successfully",
        description: `All marks for ${selectedClass?.name} have been recorded.`,
      });
    };
    
    const handleBulkKeyDown = (e: React.KeyboardEvent, studentIndex: number, subjectCode: string) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();

        const totalStudents = studentBulkMarkFields.length;
        const nextStudentIndex = studentIndex + 1;
        
        // If we are not at the last student, focus the next student's input in the SAME column
        if (nextStudentIndex < totalStudents) {
            const nextInput = document.querySelector(`input[name="marks.${nextStudentIndex}.scores.${subjectCode}"]`) as HTMLInputElement;
            if (nextInput) {
                nextInput.focus();
                nextInput.select();
            }
        } else {
            // At the end of the column, move to the top of the NEXT column
            const currentSubjectIndex = classSubjects.findIndex(s => s.code === subjectCode);
            const nextSubjectIndex = currentSubjectIndex + 1;
            if (nextSubjectIndex < classSubjects.length) {
                const nextSubjectCode = classSubjects[nextSubjectIndex].code;
                const nextInput = document.querySelector(`input[name="marks.0.scores.${nextSubjectCode}"]`) as HTMLInputElement;
                if (nextInput) {
                    nextInput.focus();
                    nextInput.select();
                }
            } else {
                // At the end of the last column, focus the save button
                const saveButton = document.querySelector('button[type="submit"]') as HTMLButtonElement;
                saveButton?.focus();
            }
        }
    };


    const renderHeader = () => (
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">Record Marks</h1>
          <p className="text-muted-foreground">A guided wizard to help you enter student marks accurately.</p>
        </div>
        {stage !== 'initial' && <Button variant="outline" onClick={handleBack}><ArrowLeft className="h-4 w-4 mr-2"/> Back</Button>}
      </div>
    );
    
    const renderInitialStage = () => (
        <Card>
            <CardHeader>
                <CardTitle>Step 1: Set Examination Context</CardTitle>
                <CardDescription>First, select the year and mock type, then choose the academic level.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select onValueChange={setYear} value={year}>
                        <SelectTrigger className="w-full h-12 text-base"><SelectValue placeholder="YEAR" /></SelectTrigger>
                        <SelectContent>{academicYears.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                    </Select>
                    <Select onValueChange={setMockType} value={mockType}>
                        <SelectTrigger className="w-full h-12 text-base"><SelectValue placeholder="MOCK-TYPE" /></SelectTrigger>
                        <SelectContent>{mockTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                    <Button className="h-16 text-lg" disabled={!contextReady} onClick={() => { setLevel('A-Level'); setStage('a_level_stream'); }}>A-LEVEL</Button>
                    <Button className="h-16 text-lg" disabled={!contextReady} onClick={() => { setLevel('O-Level'); setStage('o_level_class'); }}>O-LEVEL</Button>
                </div>
            </CardContent>
        </Card>
    );

    const renderButtonGrid = (title: string, description: string, items: {id: string, name: string}[], onSelect: (item: {id: string, name: string}) => void) => (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {items.map(item => (
                    <Button key={item.id} variant="outline" className="h-20 text-base" onClick={() => onSelect(item)}>{item.name}</Button>
                ))}
            </CardContent>
        </Card>
    );
    
    const renderContent = () => {
        switch(stage) {
            case 'initial':
                return renderInitialStage();
            case 'o_level_class':
                return renderButtonGrid("Select O-Level Class", "Choose between Arts and Science streams for Form 5.", olevelClasses, (c) => {setSelectedClass(c); setStage('entry_mode');});
            case 'a_level_stream':
                 return renderButtonGrid("Select A-Level Stream", "Choose between Arts and Science streams for Upper Sixth.", [{id: 'U6ART', name: 'U6 Arts'}, {id: 'U6SCI', name: 'U6 Science'}], (s) => { setSelectedClass(s); setStage('entry_mode'); });
            
            case 'entry_mode':
                return (<Card>
                   <CardHeader>
                      <CardTitle>Step 3: Choose Mark Entry Mode</CardTitle>
                      <CardDescription>For {selectedClass?.name} - {mockType} {year}</CardDescription>
                   </CardHeader>
                   <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                      <Button variant="outline" className="h-auto p-6 flex flex-col items-start gap-2" onClick={() => { bulkMarksForm.reset({ marks: dummyStudents.map(s => ({ studentId: s.id, studentName: s.name, scores: {} })) }); setStage('bulk_marks');}}>
                          <ListChecks className="w-8 h-8 text-primary"/>
                          <h3 className="text-lg font-bold">Bulk Marks Entry</h3>
                          <p className="text-sm text-muted-foreground text-left">Enter marks for all subjects for the selected class in a single grid.</p>
                      </Button>
                      <Button variant="outline" className="h-auto p-6 flex flex-col items-start gap-2" onClick={() => setStage('individual_subject')}>
                          <Edit className="w-8 h-8 text-primary"/>
                          <h3 className="text-lg font-bold">Single Subject Entry</h3>
                          <p className="text-sm text-muted-foreground text-left">Select one subject and enter marks for all students in that subject.</p>
                      </Button>
                   </CardContent>
                </Card>);
            
             case 'individual_subject':
                return renderButtonGrid(`Select Subject for ${selectedClass?.name}`, "Choose the subject you want to enter marks for.", classSubjects.map(s => ({id: s.code, name: s.name})), (s) => handleSingleSubjectSubmit(s.id));
                
             case 'bulk_marks':
             return (
                <Card>
                    <CardHeader>
                        <div className='flex justify-between items-center'>
                            <div>
                                <CardTitle>Bulk Entry for {selectedClass?.name}</CardTitle>
                                <CardDescription>Enter scores for all subjects. Use 'Enter' to move down the column.</CardDescription>
                            </div>
                            <div className='flex gap-2'>
                                <Button variant="outline"><Download className='w-4 h-4 mr-2' /> Download Excel</Button>
                                <Button><Upload className='w-4 h-4 mr-2' /> Upload Excel</Button>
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
                                  <TableHead className="sticky left-0 bg-slate-50 z-10 font-mono">Student ID</TableHead>
                                  <TableHead className="sticky left-[150px] bg-slate-50 z-10 font-medium">Student Name</TableHead>
                                  {classSubjects.map(s => <TableHead key={s.code} className="text-center">{s.abbr}</TableHead>)}
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {studentBulkMarkFields.map((field, studentIndex) => (
                                  <TableRow key={field.id}>
                                    <TableCell className="sticky left-0 bg-white font-mono">{dummyStudents[studentIndex].studentIdentifier}</TableCell>
                                    <TableCell className="sticky left-[150px] bg-white font-medium">{field.studentName}</TableCell>
                                    {classSubjects.map((subject) => (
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
                                                    onKeyDown={(e) => handleBulkKeyDown(e, studentIndex, subject.code)}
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

             case 'individual_marks':
             return (
                <Card>
                    <CardHeader>
                      <CardTitle>Entering Marks for {selectedSubject?.name}</CardTitle>
                      <CardDescription>Use 'Enter' to quickly move to the next student.</CardDescription>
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
                                                    } else {
                                                        const saveButton = (e.target as HTMLElement).closest('form')?.querySelector('button[type="submit"]') as HTMLButtonElement;
                                                        saveButton?.focus();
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
                         <Button type="submit">Save Marks for {selectedSubject?.name}</Button>
                      </form>
                    </Form>
                   </CardContent>
                </Card>
            );


            default:
                return <div>Invalid stage</div>
        }
    }
    

    return (
        <div className="space-y-6">
            {renderHeader()}
            {renderContent()}
        </div>
    );
}
