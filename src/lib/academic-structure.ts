import { olevelSubjects, alevelSubjects } from './subjects';
import type { Subject } from './types';

export const academicYears = [
    "2022-2023",
    "2023-2024",
    "2024-2025",
    "2025-2026",
];

export const mockTypes = ["PRE-MOCK", "MOCK"];

// O-Level Structure
const olevelScienceSubjects = olevelSubjects.filter(s => ['MATHEMATICS', 'BIOLOGY', 'CHEMISTRY', 'PHYSICS', 'ENGLISH LANGUAGE', 'FRENCH', 'ADDITIONAL MATHS', 'GEOGRAPHY', 'COMPUTER SCIENCES', 'RELIGIOUS STUDIES', 'ECONOMICS'].includes(s.name));
const olevelArtsSubjects = olevelSubjects.filter(s => ['LITERATURE IN ENGLISH', 'HISTORY', 'ECONOMICS', 'COMMERCE', 'CITIZENSHIP EDUCATION', 'ENGLISH LANGUAGE', 'FRENCH', 'MATHEMATICS', 'GEOGRAPHY', 'RELIGIOUS STUDIES', 'COMPUTER SCIENCES', 'ACCOUNTING'].includes(s.name));

export const olevelClasses = [
    { id: 'F5SCI', name: 'Form 5 Science', subjects: olevelScienceSubjects },
    { id: 'F5ART', name: 'Form 5 Arts', subjects: olevelArtsSubjects },
];

// A-Level Structure
const getSubjectsByAbbr = (abbrs: string[]): Subject[] => {
    return alevelSubjects.filter(s => abbrs.includes(s.abbr));
};

export const alevelSeries = {
    science: [
        { id: 'U6S1', name: 'U6 S1', subjects: getSubjectsByAbbr(['PMM', 'PHY', 'CHEM', 'F.MATH', 'C.SC']) },
        { id: 'U6S2', name: 'U6 S2', subjects: getSubjectsByAbbr(['BIO', 'CHEM', 'PMM', 'PHY', 'C.SC', 'ICT']) },
        { id: 'U6S3', name: 'U6 S3', subjects: getSubjectsByAbbr(['BIO', 'CHEM', 'PMS', 'GEO', 'C.SC', 'ICT']) },
        { id: 'U6S4', name: 'U6 S4', subjects: getSubjectsByAbbr(['BIO', 'CHEM', 'GGY', 'PMS', 'ICT']) },
        { id: 'U6S5', name: 'U6 S5', subjects: getSubjectsByAbbr(['BIO', 'CHEM', 'F.S.N', 'PMS', 'ICT']) },
    ],
    arts: [
        { id: 'U6A1', name: 'U6 A1', subjects: getSubjectsByAbbr(['LIT', 'HIST', 'FRE', 'ENGL', 'PHILO', 'ICT']) },
        { id: 'U6A2', name: 'U6 A2', subjects: getSubjectsByAbbr(['HIST', 'ECO', 'GEO', 'PMS', 'ICT', 'ENGL']) },
        { id: 'U6A3', name: 'U6 A3', subjects: getSubjectsByAbbr(['LIT', 'HIST', 'ECO', 'FRE', 'PHILO', 'ICT']) },
        { id: 'U6A4', name: 'U6 A4', subjects: getSubjectsByAbbr(['ECO', 'GEO', 'PMS', 'ICT', 'ENGL']) },
        { id: 'U6A5', name: 'U6 A5', subjects: getSubjectsByAbbr(['LIT', 'HIST', 'PHILO', 'REL.S', 'FRE', 'ICT']) },
    ]
};

const uniqueSubjects = (subjectArrays: Subject[][]): Subject[] => {
    const subjectMap = new Map<string, Subject>();
    for (const arr of subjectArrays) {
        for (const subject of arr) {
            if (!subjectMap.has(subject.code)) {
                subjectMap.set(subject.code, subject);
            }
        }
    }
    return Array.from(subjectMap.values());
};

export const allALevelScienceSubjects = uniqueSubjects(alevelSeries.science.map(s => s.subjects));
export const allALevelArtsSubjects = uniqueSubjects(alevelSeries.arts.map(s => s.subjects));
