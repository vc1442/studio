'use client'
import { useState, useMemo } from "react";
import { DataGridA3, GradeBoundaries } from "@/components/ui/DataGridA3";
import { orderedOLevelSubjects, orderedALevelSubjects } from "@/lib/subjects";
import { StudentWithMarks, AcademicLevel, Subject } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/context/AdminContext";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { academicYears, mockTypes } from '@/lib/academic-structure';
import { ArrowLeft } from "lucide-react";

const dummyStudents: StudentWithMarks[] = [
  {
    id: 'doc1',
    studentId: 'GHSB-F5S-01',
    fullName: 'Abanda Herman',
    sex: 'M',
    marks: {
      '0570': { score: 85, grade: 'A', teacherId: 't1', submittedAt: new Date('2024-05-20') },
      '0580': { score: 92, grade: 'A', teacherId: 't2', submittedAt: new Date('2024-05-21') },
      '0515': { score: 78, grade: 'B', teacherId: 't3', submittedAt: new Date('2024-05-22') },
      '0530': { score: 65, grade: 'C', teacherId: 't4' },
      '0550': { score: 71, grade: 'B', teacherId: 't5' },
    }
  },
  {
    id: 'doc2',
    studentId: 'GHSB-F5S-02',
    fullName: 'Bongwong Faith',
    sex: 'F',
    marks: {
      '0570': { score: 95, grade: 'A', teacherId: 't1', submittedAt: new Date('2024-05-20') },
      '0580': { score: 88, grade: 'A', teacherId: 't2', submittedAt: new Date('2024-05-21') },
      '0515': { score: 81, grade: 'A', teacherId: 't3' },
      '0530': { score: 72, grade: 'B', teacherId: 't4', submittedAt: new Date() },
      '0550': { score: 68, grade: 'C', teacherId: 't5' },
    }
  },
];

const teachers = {
  't1': { name: 'Mr. John Doe', phone: '677112233'},
  't2': { name: 'Ms. Jane Smith', phone: '655998877'},
  't3': { name: 'Mr. Peter Jones', phone: '699887766'},
  't4': { name: 'Ms. Mary Ann', phone: '675443322'},
  't5': { name: 'Mr. Paul Simon', phone: '688776655'},
  't6': { name: 'Ms. Alice Wonderland', phone: '688776655'},
};

const dummyGradeBoundaries: GradeBoundaries = {
    olevel: { 'A': 75, 'B': 65, 'C': 50, 'D': 45, 'E': 40, 'U': 0 },
    alevel: { 'A': 70, 'B': 60, 'C': 50, 'D': 45, 'E': 40, 'O': 35 },
};


export default function MonitorMarksPage() {
  const { school } = useAdmin();
  const [lockedSubjects, setLockedSubjects] = useState<Record<string, boolean>>({});

  // New state for selection
  const [year, setYear] = useState('');
  const [mockType, setMockType] = useState('');
  const [level, setLevel] = useState<AcademicLevel | null>(null);
  const [showSheet, setShowSheet] = useState(false);

  const subjectsForMonitoring = useMemo(() => {
    let subjectList: Subject[] = [];
    if (level === 'O-Level') {
      subjectList = orderedOLevelSubjects;
    } else if (level === 'A-Level') {
      subjectList = orderedALevelSubjects;
    }

    // Augment with dummy teacher info
    return subjectList.map((sub, index) => {
      const teacherKey = `t${(index % 6) + 1}`;
      return {
        ...sub,
        // @ts-ignore
        teacher: teachers[teacherKey]
      }
    });
  }, [level]);


  const handleLockSubject = (subjectCode: string, isLocked: boolean) => {
    // In a real app, this would trigger a Firestore write to the `examLocks` collection.
    setLockedSubjects(prev => ({...prev, [subjectCode]: isLocked}));
    console.log(`Subject ${subjectCode} is now ${isLocked ? 'locked' : 'unlocked'}`);
  }

  const selectionReady = year && mockType && level;

  if (!school) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="w-full h-[500px]" />
      </div>
    );
  }

  if (!showSheet) {
    return (
        <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold">Monitor Marks Submissions</h1>
              <p className="text-muted-foreground">Select the examination context to view the monitoring sheet.</p>
            </div>
            <Card className="max-w-2xl">
                <CardHeader>
                    <CardTitle>Select Context</CardTitle>
                    <CardDescription>Choose the year, mock type, and academic level.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <label className="text-sm font-medium">Academic Year</label>
                        <Select onValueChange={setYear} value={year}>
                            <SelectTrigger><SelectValue placeholder="Select a year..." /></SelectTrigger>
                            <SelectContent>{academicYears.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <label className="text-sm font-medium">Mock Type</label>
                        <Select onValueChange={setMockType} value={mockType}>
                            <SelectTrigger><SelectValue placeholder="Select a mock type..." /></SelectTrigger>
                            <SelectContent>{mockTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <label className="text-sm font-medium">Academic Level</label>
                        <Select onValueChange={(v) => setLevel(v as AcademicLevel)} value={level || ''}>
                            <SelectTrigger><SelectValue placeholder="Select a level..." /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="O-Level">O-Level</SelectItem>
                                <SelectItem value="A-Level">A-Level</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button onClick={() => setShowSheet(true)} disabled={!selectionReady} className="mt-4 w-full">
                        Load Monitoring Sheet
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print">
        <div>
          <h1 className="text-2xl font-bold">Monitor Marks Submissions</h1>
          <p className="text-muted-foreground">
            Tracking submissions for: {year} / {mockType} / {level}
          </p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowSheet(false)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Change Selection
            </Button>
            <Button onClick={() => window.print()}>Print Monitoring Sheet</Button>
        </div>
      </div>
      <DataGridA3
        mode="monitoring"
        academicLevel={level!}
        students={dummyStudents}
        subjects={subjectsForMonitoring}
        onLockSubject={handleLockSubject}
        lockedSubjects={lockedSubjects}
        schoolName={school.name}
        examTitle={`${level} ${mockType} Examination ${year}`}
        schoolAddress={school.address}
        schoolLogo={school.logoUrl}
        gradeBoundaries={dummyGradeBoundaries}
      />
    </div>
  );
}
