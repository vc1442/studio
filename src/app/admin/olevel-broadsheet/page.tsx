'use client'

import { DataGridA3 } from "@/components/ui/DataGridA3";
import { olevelSubjects } from "@/lib/subjects";
import { StudentWithMarks } from "@/lib/types";
import { Button } from "@/components/ui/button";

const dummyStudents: StudentWithMarks[] = [
  {
    id: '1',
    fullName: 'Abanda Herman',
    studentIdentifier: 'GHSB/S/23/001',
    gender: 'Male',
    marks: {
      '0570': { score: 85, grade: 'A' },
      '0580': { score: 92, grade: 'A' },
      '0515': { score: 78, grade: 'B' },
      '0530': { score: 65, grade: 'C' },
      '0550': { score: 71, grade: 'B' },
      '0510': { score: 55, grade: 'D' },
      '0545': { score: 48, grade: 'E' },
      '0560': { score: 88, grade: 'A' },
    }
  },
  {
    id: '2',
    fullName: 'Bongwong Faith',
    studentIdentifier: 'GHSB/S/23/002',
    gender: 'Female',
    marks: {
      '0570': { score: 95, grade: 'A' },
      '0580': { score: 88, grade: 'A' },
      '0515': { score: 81, grade: 'A' },
      '0530': { score: 72, grade: 'B' },
      '0550': { score: 68, grade: 'C' },
      '0510': { score: 75, grade: 'B' },
      '0545': { score: 82, grade: 'A' },
      '0560': { score: 90, grade: 'A' },
    }
  },
  {
    id: '3',
    fullName: 'Chenwi Gilbert',
    studentIdentifier: 'GHSB/S/23/003',
    gender: 'Male',
    marks: {
      '0570': { score: 45, grade: 'E' },
      '0580': { score: 38, grade: 'F' },
      '0515': { score: 51, grade: 'D' },
      '0530': { score: 60, grade: 'C' },
      '0550': { score: 62, grade: 'C' },
      '0510': { score: 49, grade: 'E' },
      '0545': { score: 55, grade: 'D' },
      '0560': { score: 70, grade: 'B' },
    }
  },
];

export default function OLevelBroadsheetPage() {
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
        students={dummyStudents}
        subjects={olevelSubjects.slice(0, 8)} // Using first 8 subjects for demo
        schoolName="Government High School, Buea"
        examTitle="O-Level Mock Examination 2024"
        schoolAddress="Buea, SWR"
        schoolLogo="/logo.png" // Replace with dynamic logo from context
      />
    </div>
  );
}
