'use client'
import { useState } from "react";
import { DataGridA3 } from "@/components/ui/DataGridA3";
import { olevelSubjects } from "@/lib/subjects";
import { StudentWithMarks } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/context/AdminContext";
import { Skeleton } from "@/components/ui/skeleton";

const dummyStudents: StudentWithMarks[] = [
  {
    id: '1',
    fullName: 'Abanda Herman',
    studentIdentifier: 'GHSB/S/23/001',
    gender: 'Male',
    marks: {
      '0570': { score: 85, grade: 'A', teacherId: 't1', submittedAt: new Date('2024-05-20') },
      '0580': { score: 92, grade: 'A', teacherId: 't2', submittedAt: new Date('2024-05-21') },
      '0515': { score: 78, grade: 'B', teacherId: 't3', submittedAt: new Date('2024-05-22') },
      '0530': { score: 65, grade: 'C', teacherId: 't4' },
      '0550': { score: 71, grade: 'B', teacherId: 't5' },
    }
  },
  {
    id: '2',
    fullName: 'Bongwong Faith',
    studentIdentifier: 'GHSB/S/23/002',
    gender: 'Female',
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

// Augment subjects with teacher info
const subjectsForMonitoring = olevelSubjects.slice(0, 12).map((sub, index) => {
  const teacherKey = `t${(index % 6) + 1}`;
  return {
    ...sub,
    // @ts-ignore
    teacher: teachers[teacherKey]
  }
});


export default function MonitorMarksPage() {
  const { school } = useAdmin();
  const [lockedSubjects, setLockedSubjects] = useState<Record<string, boolean>>({});

  const handleLockSubject = (subjectCode: string, isLocked: boolean) => {
    // In a real app, this would trigger a Firestore write to the `examLocks` collection.
    setLockedSubjects(prev => ({...prev, [subjectCode]: isLocked}));
    console.log(`Subject ${subjectCode} is now ${isLocked ? 'locked' : 'unlocked'}`);
  }

  if (!school) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="w-full h-[500px]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Monitor Marks Submissions</h1>
          <p className="text-muted-foreground">Track teacher submissions and lock subjects for tabulation.</p>
        </div>
        <Button onClick={() => window.print()}>Print Monitoring Sheet</Button>
      </div>
      <DataGridA3
        mode="monitoring"
        academicLevel="O-Level"
        students={dummyStudents}
        subjects={subjectsForMonitoring}
        onLockSubject={handleLockSubject}
        lockedSubjects={lockedSubjects}
        schoolName={school.name}
        examTitle="GCE Mock Examination 2024"
        schoolAddress={school.address}
        schoolLogo={school.logoUrl}
      />
    </div>
  );
}
