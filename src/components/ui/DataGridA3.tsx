'use client';

import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import Image from 'next/image';
import { Subject, StudentWithMarks, AcademicLevel } from '@/lib/types';

// New types for props
export type GradeBoundaries = {
  olevel: Record<string, number>;
  alevel: Record<string, number>;
}

type DataGridA3Props = {
  mode: 'broadsheet' | 'monitoring';
  students: StudentWithMarks[];
  subjects: Subject[];
  schoolName: string;
  schoolAddress: string;
  schoolLogo: string;
  examTitle: string;
  academicLevel: AcademicLevel;
  onLockSubject?: (subjectCode: string, isLocked: boolean) => void;
  lockedSubjects?: Record<string, boolean>;
  gradeBoundaries?: GradeBoundaries;
};

// --- GRADE & POINT LOGIC ---
const gradeToPoints = (grade: string, level: AcademicLevel) => {
  if (level === 'O-Level') {
    switch (grade) {
      case 'A': return 1;
      case 'B': return 2;
      case 'C': return 3;
      default: return 4; // D, E, F, U
    }
  } else { // A-Level
    switch (grade) {
      case 'A': return 5;
      case 'B': return 4;
      case 'C': return 3;
      case 'D': return 2;
      case 'E': return 1;
      default: return 0; // F, O
    }
  }
};

const isGradePassing = (grade: string) => {
  return grade !== 'F' && grade !== 'U' && grade !== 'O';
};

const formatGradeKey = (boundaries: Record<string, number>) => {
    if (!boundaries) return '';
    const sortedBoundaries = Object.entries(boundaries)
        .sort(([, scoreA], [, scoreB]) => scoreB - scoreA); // Sort from highest score to lowest

    if (sortedBoundaries.length === 0) return '';
    
    return sortedBoundaries
        .map(([grade, score], index) => {
            // Last grade in the list
            if (index === sortedBoundaries.length - 1) {
                const gradeAbove = sortedBoundaries[index - 1];
                if (gradeAbove) {
                    const gradeAboveScore = gradeAbove[1];
                    // If the lowest grade starts at 0, show a range.
                    if (score === 0) {
                         return `${grade}: ${score}-${gradeAboveScore - 1}`;
                    }
                }
            }
             // For all other grades
            return `${grade}: ≥${score}`;
        })
        .join(', ');
};


export const DataGridA3: React.FC<DataGridA3Props> = ({
  mode,
  students,
  subjects,
  schoolName,
  schoolAddress,
  schoolLogo,
  examTitle,
  academicLevel,
  onLockSubject,
  lockedSubjects,
  gradeBoundaries
}) => {

  const processedStudents = useMemo(() => {
    if (mode !== 'broadsheet') return students;

    const studentsWithCalcs = students.map(student => {
      let totalScore = 0;
      let totalPoints = 0;
      let papersSat = 0;
      let papersPassed = 0;
      const gradeCounts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, U: 0, O: 0 };
      
      for (const subjectCode in student.marks) {
        const mark = student.marks[subjectCode];
        if (mark && mark.grade) {
          papersSat++;
          totalScore += mark.score;
          totalPoints += gradeToPoints(mark.grade, academicLevel);
          if (gradeCounts[mark.grade] !== undefined) {
            gradeCounts[mark.grade]++;
          }
          if (isGradePassing(mark.grade)) {
            papersPassed++;
          }
        }
      }

      let status: 'PASS' | 'FAIL' = 'FAIL';
      if (academicLevel === 'O-Level') {
        if (papersPassed >= 4) status = 'PASS';
      } else { // A-Level
        if (papersPassed >= 2) status = 'PASS';
      }
      
      return {
        ...student,
        totalScore,
        averageScore: papersSat > 0 ? totalScore / papersSat : 0,
        papersSat,
        papersPassed,
        totalPoints,
        gradeCounts,
        status,
      };
    });

    // --- MERIT-BASED RANKING LOGIC ---
    studentsWithCalcs.sort((a, b) => {
      // 1. Primary sort by Pass/Fail Status
      if (a.status === 'PASS' && b.status === 'FAIL') return -1;
      if (a.status === 'FAIL' && b.status === 'PASS') return 1;

      // 2. Secondary sort by Total Points (different for O-Level vs A-Level)
      if (academicLevel === 'O-Level') {
        if (a.totalPoints !== b.totalPoints) return a.totalPoints - b.totalPoints; // Lower points are better
      } else {
        if (a.totalPoints !== b.totalPoints) return b.totalPoints - a.totalPoints; // Higher points are better
      }
      
      // 3. Tie-breaker by number of 'A's, then 'B's, etc.
      if (b.gradeCounts.A !== a.gradeCounts.A) return b.gradeCounts.A - a.gradeCounts.A;
      if (b.gradeCounts.B !== a.gradeCounts.B) return b.gradeCounts.B - a.gradeCounts.B;
      if (b.gradeCounts.C !== a.gradeCounts.C) return b.gradeCounts.C - a.gradeCounts.C;
      
      // Final tie-breaker
      return a.fullName.localeCompare(b.fullName);
    });

    return studentsWithCalcs.map((s, index) => ({ ...s, rank: index + 1 }));

  }, [students, mode, academicLevel]);


  return (
    <div className="bg-white p-4 print:p-0">
      <style jsx>{`
        @media print {
          @page {
            size: A3 landscape;
            margin: 1cm;
          }
          .printable-area {
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
          }
           .data-box {
            flex-grow: 1;
          }
        }
      `}</style>
      <div className="printable-area">
        {/* Header Box */}
        <div className="mb-4 border border-black p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {schoolLogo && <Image src={schoolLogo} alt="School Logo" width={80} height={80} className="object-contain" />}
            <div>
              <h1 className="text-3xl font-bold uppercase">{schoolName}</h1>
              <p className="text-sm">{schoolAddress}</p>
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-semibold">{examTitle}</h2>
            <p className="text-sm">Date: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {/* Data Box */}
        <div className="data-box border border-black overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead className="bg-slate-100">
              <tr className="border-b-2 border-black">
                <th className="sticky left-0 bg-slate-100 p-2 border-r border-slate-300">S/N</th>
                <th className="sticky left-8 bg-slate-100 p-2 border-r-2 border-black min-w-[200px] text-left">Full Name</th>
                {subjects.map(subject => (
                  <th key={subject.code} className="p-1 border-r border-slate-300 min-w-[70px]">
                    {mode === 'broadsheet' ? (
                      <div className="font-bold">{subject.abbr}</div>
                    ) : (
                      <div className="text-center font-semibold">
                        <div>{subject.abbr}</div>
                        <div className="text-[10px] text-slate-500">{subject.teacher?.name}</div>
                        <div className="font-mono text-[9px] text-blue-600">{subject.teacher?.phone}</div>
                        <div className="text-[9px] font-bold text-green-700">
                          {students.some(s => s.marks[subject.code]?.submittedAt) ? new Date(students.find(s => s.marks[subject.code]?.submittedAt)!.marks[subject.code]!.submittedAt!).toLocaleDateString() : <span className="text-orange-500">PENDING</span>}
                        </div>
                      </div>
                    )}
                  </th>
                ))}
                {mode === 'broadsheet' && (
                  <>
                    <th className="p-2 border-l-2 border-black">Papers Sat</th>
                    <th className="p-2 border-l border-slate-300">Papers Passed</th>
                    <th className="p-2 border-l border-slate-300">Total Points</th>
                    <th className="p-2 border-l border-slate-300 font-bold text-amber-500">A's</th>
                    <th className="p-2 border-l border-slate-300 font-bold text-slate-600">B's</th>
                    <th className="p-2 border-l border-slate-300">Status</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {processedStudents.map((student, index) => (
                <tr key={student.studentId || student.id} className="border-b border-slate-200 even:bg-slate-50">
                  <td className="sticky left-0 bg-inherit p-2 border-r border-slate-300 text-center font-medium">{'rank' in student ? student.rank : index + 1}</td>
                  <td className="sticky left-8 bg-inherit p-2 border-r-2 border-black font-semibold whitespace-nowrap">{student.fullName}</td>
                  {subjects.map(subject => (
                    <td key={subject.code} className={cn(
                      "p-2 border-r border-slate-300 text-center",
                       student.marks[subject.code]?.grade === 'A' && mode === 'broadsheet' && 'grade-cell-a'
                    )}>
                      {student.marks[subject.code] ? (
                        mode === 'broadsheet' ? (
                           <span className="font-medium">
                            {student.marks[subject.code].score}
                            {student.marks[subject.code].grade === 'A' ? (
                                <span className='grade-circle ml-1'>{student.marks[subject.code].grade}</span>
                            ) : (
                                <span className='font-bold ml-1'>({student.marks[subject.code].grade})</span>
                            )}
                          </span>
                        ) : (
                          <span className={cn(
                            "font-bold",
                             student.marks[subject.code].submittedAt ? 'text-green-600' : 'text-orange-500'
                          )}>
                            {student.marks[subject.code].score}
                          </span>
                        )
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                  ))}
                   {mode === 'broadsheet' && 'papersSat' in student && (
                  <>
                    <td className="p-2 border-l-2 border-black text-center font-bold">{student.papersSat}</td>
                    <td className="p-2 border-l border-slate-300 text-center font-bold">{student.papersPassed}</td>
                    <td className="p-2 border-l border-slate-300 text-center font-bold">{student.totalPoints}</td>
                    <td className="p-2 border-l border-slate-300 text-center font-bold text-amber-600">{student.gradeCounts?.A || 0}</td>
                    <td className="p-2 border-l border-slate-300 text-center font-bold text-slate-700">{student.gradeCounts?.B || 0}</td>
                    <td className={cn("p-2 border-l border-slate-300 text-center font-black", student.status === 'PASS' ? 'text-green-600' : 'text-red-600')}>{student.status}</td>
                  </>
                )}
                </tr>
              ))}
            </tbody>
            {mode === 'monitoring' && onLockSubject && (
              <tfoot className="bg-slate-200">
                <tr className="border-t-2 border-black">
                  <td colSpan={2} className="p-2 font-bold text-right">Admin Verification (Lock):</td>
                  {subjects.map(subject => (
                    <td key={subject.code} className="p-2 text-center border-r border-slate-300">
                      <Checkbox 
                        checked={lockedSubjects?.[subject.code] || false}
                        onCheckedChange={(checked) => onLockSubject(subject.code, !!checked)}
                        aria-label={`Lock ${subject.name}`}
                      />
                    </td>
                  ))}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        
        {/* GRADING KEY & SIGNATURES */}
        <div className="mt-8 pt-4 border-t-2 border-dashed border-slate-300">
          {gradeBoundaries && (
            <div className="mb-8 p-2 border border-black text-xs font-mono">
              <p className="font-bold text-center mb-2 underline">GRADING KEY</p>
              {gradeBoundaries.olevel && (
                <p><strong>Ordinary Level:</strong> {formatGradeKey(gradeBoundaries.olevel)}</p>
              )}
              {gradeBoundaries.alevel && (
                 <p><strong>Advanced Level:</strong> {formatGradeKey(gradeBoundaries.alevel)}</p>
              )}
            </div>
          )}

          <div className="flex justify-between items-end text-sm">
            <div className="text-center">
              <p className="font-bold border-t-2 border-black pt-2 px-8">PRINCIPAL'S SIGNATURE</p>
            </div>
            <div className="text-center">
              <p className="font-bold border-t-2 border-black pt-2 px-8">DEAN OF STUDIES' SIGNATURE</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
