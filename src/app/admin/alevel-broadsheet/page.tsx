'use client'

import { DataGridA3, GradeBoundaries } from "@/components/ui/DataGridA3";
import { orderedALevelSubjects } from "@/lib/subjects";
import { StudentWithMarks } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/context/AdminContext";
import { Skeleton } from "@/components/ui/skeleton";

// Using A-Level specific data
const dummyStudents: StudentWithMarks[] = [
  {
    id: 'doc1',
    studentId: 'GHSB-U6S1-01',
    fullName: 'Ngufor Peter',
    sex: 'M',
    marks: {
      '0780': { score: 88, grade: 'A' }, // PHY
      '0715': { score: 92, grade: 'A' }, // CHEM
      '0765': { score: 78, grade: 'B' }, // PMM
      '0775': { score: 85, grade: 'A' }, // F.MATH
      '0795': { score: 70, grade: 'B' }, // C.SC
    }
  },
  {
    id: 'doc2',
    studentId: 'GHSB-U6A2-01',
    fullName: 'Fonguh Ashley',
    sex: 'F',
    marks: {
      '0735': { score: 95, grade: 'A' }, // LIT
      '0760': { score: 88, grade: 'A' }, // HIST
      '0745': { score: 81, grade: 'A' }, // FRE
      '0790': { score: 72, grade: 'B' }, // PHILO
      '0725': { score: 68, grade: 'C' }, // ECO
    }
  },
  {
    id: 'doc3',
    studentId: 'GHSB-U6S1-02',
    fullName: 'Zidane Zong',
    sex: 'M',
    marks: {
      '0780': { score: 35, grade: 'F' }, // PHY
      '0715': { score: 45, grade: 'E' }, // CHEM
      '0765': { score: 55, grade: 'D' }, // PMM
    }
  },
];

const dummyGradeBoundaries: GradeBoundaries = {
    olevel: { 'A': 75, 'B': 65, 'C': 50, 'D': 45, 'E': 40, 'U': 0 },
    alevel: { 'A': 70, 'B': 60, 'C': 50, 'D': 45, 'E': 40, 'O': 35 },
};

export default function ALevelBroadsheetPage() {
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
          <h1 className="text-2xl font-bold">A-Level Broadsheet</h1>
          <p className="text-muted-foreground">Master report of all student results for A-Level.</p>
        </div>
        <Button onClick={() => window.print()}>Print Broadsheet</Button>
      </div>
      <DataGridA3
        mode="broadsheet"
        academicLevel="A-Level"
        students={dummyStudents}
        subjects={orderedALevelSubjects}
        schoolName={school.name}
        examTitle="A-Level Mock Examination 2024"
        schoolAddress={school.address}
        schoolLogo={school.logoUrl}
        gradeBoundaries={dummyGradeBoundaries}
      />
    </div>
  );
}
