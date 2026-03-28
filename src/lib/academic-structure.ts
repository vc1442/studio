import { olevelSubjects, alevelSubjects } from './subjects';
import type { Subject } from './types';

export const academicYears = [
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
        { id: 'S1', name: 'Series: S1', subjects: getSubjectsByAbbr(['PMM', 'PHY', 'CHEM', 'F.MATH', 'C.SC']) },
        { id: 'S2', name: 'Series: S2', subjects: getSubjectsByAbbr(['BIO', 'CHEM', 'PMM', 'PHY', 'C.SC', 'ICT']) },
        { id: 'S3', name: 'Series: S3', subjects: getSubjectsByAbbr(['BIO', 'CHEM', 'PMS', 'GEO', 'C.SC', 'ICT']) },
        { id: 'S4', name: 'Series: S4', subjects: getSubjectsByAbbr(['BIO', 'CHEM', 'GGY', 'PMS', 'ICT']) },
        { id: 'S5', name: 'Series: S5', subjects: getSubjectsByAbbr(['BIO', 'CHEM', 'F.S.N', 'PMS', 'ICT']) },
    ],
    arts: [
        { id: 'A1', name: 'Series: A1', subjects: getSubjectsByAbbr(['LIT', 'HIST', 'FRE', 'ENGL', 'PHILO', 'ICT']) },
        { id: 'A2', name: 'Series: A2', subjects: getSubjectsByAbbr(['HIST', 'ECO', 'GEO', 'PMS', 'ICT', 'ENGL']) },
        { id: 'A3', name: 'Series: A3', subjects: getSubjectsByAbbr(['LIT', 'HIST', 'ECO', 'FRE', 'PHILO', 'ICT']) },
        { id: 'A4', name: 'Series: A4', subjects: getSubjectsByAbbr(['ECO', 'GEO', 'PMS', 'ICT', 'ENGL']) },
        { id: 'A5', name: 'Series: A5', subjects: getSubjectsByAbbr(['LIT', 'HIST', 'PHILO', 'REL.S', 'FRE', 'ICT']) },
    ]
};
