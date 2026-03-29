'use client'

import { DataGridA3, GradeBoundaries } from "@/components/ui/DataGridA3";
import { orderedOLevelSubjects } from "@/lib/subjects";
import { StudentWithMarks } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/context/AdminContext";
import { Skeleton } from "@/components/ui/skeleton";

// Extended dummy data for a more realistic broadsheet
const dummyStudents: StudentWithMarks[] = [
  {
    id: 'doc1',
    studentId: 'GHSB-F5A-01',
    fullName: 'Abanda Herman',
    sex: 'M',
    marks: {
      '0570': { score: 85, grade: 'A' }, '0580': { score: 92, grade: 'A' }, '0515': { score: 78, grade: 'B' },
      '0530': { score: 65, grade: 'C' }, '0550': { score: 71, grade: 'B' }, '0510': { score: 55, grade: 'C' },
      '0545': { score: 48, grade: 'D' }, '0560': { score: 88, grade: 'A' }, '0525': { score: 76, grade: 'B' },
      '0595': { score: 81, grade: 'A' }, '0505': { score: 68, grade: 'C' },
    }
  },
  {
    id: 'doc2',
    studentId: 'GHSB-F5A-02',
    fullName: 'Bongwong Faith',
    sex: 'F',
    marks: {
      '0570': { score: 95, grade: 'A' }, '0580': { score: 88, grade: 'A' }, '0515': { score: 81, grade: 'A' },
      '0530': { score: 72, grade: 'B' }, '0550': { score: 68, grade: 'C' }, '0510': { score: 75, grade: 'B' },
      '0545': { score: 82, grade: 'A' }, '0560': { score: 90, grade: 'A' },
    }
  },
  {
    id: 'doc3',
    studentId: 'GHSB-F5A-03',
    fullName: 'Chenwi Gilbert',
    sex: 'M',
    marks: {
      '0570': { score: 45, grade: 'E' }, '0580': { score: 38, grade: 'F' }, '0515': { score: 51, grade: 'D' },
      '0530': { score: 60, grade: 'C' }, '0550': { score: 62, grade: 'C' }, '0510': { score: 49, grade: 'D' },
      '0545': { score: 55, grade: 'D' }, '0560': { score: 70, grade: 'B' }, '0520': { score: 58, grade: 'D' },
    }
  },
    {
    id: 'doc4',
    studentId: 'GHSB-F5A-04',
    fullName: 'Djomo Erika',
    sex: 'F',
    marks: {
      '0570': { score: 25, grade: 'F' }, '0580': { score: 31, grade: 'F' }, '0515': { score: 40, grade: 'E' },
    }
  },
];

const dummyGradeBoundaries: GradeBoundaries = {
    olevel: { 'A': 75, 'B': 65, 'C': 50, 'D': 45, 'E': 40, 'U': 0 },
    alevel: { 'A': 70, 'B': 60, 'C': 50, 'D': 45, 'E': 40, 'O': 35 },
};

export default function OLevelBroadsheetPage() {
  const { school } = useAdmin();

  if (!school) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-10 w-24" />
        </div>
        <Skeleton className="w-full h-[500px]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print">
        <div>
          <h1 className="text-2xl font-bold">O-Level Broadsheet</h1>
          <p className="text-muted-foreground">Master report of all student results for O-Level.</p>
        </div>
        <Button onClick={() => window.print()}>Print Broadsheet</Button>
      </div>
      <DataGridA3
        mode="broadsheet"
        academicLevel="O-Level"
        students={dummyStudents}
        subjects={orderedOLevelSubjects}
        schoolName={school.name}
        examTitle="O-Level Mock Examination 2024"
        schoolAddress={school.address}
        schoolLogo={school.logoUrl}
        gradeBoundaries={dummyGradeBoundaries}
      />
    </div>
  );
}
