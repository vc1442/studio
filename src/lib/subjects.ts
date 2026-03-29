import { Subject } from './types';

export const olevelSubjects: Subject[] = [
  { code: '0505', name: 'ACCOUNTING', abbr: 'ACCT' },
  { code: '0510', name: 'BIOLOGY', abbr: 'BIO' },
  { code: '0515', name: 'CHEMISTRY', abbr: 'CHEM' },
  { code: '0520', name: 'COMMERCE', abbr: 'COMM' },
  { code: '0525', name: 'ECONOMICS', abbr: 'ECO' },
  { code: '0530', name: 'ENGLISH LANGUAGE', abbr: 'ENGL' },
  { code: '0535', name: 'LITERATURE IN ENGLISH', abbr: 'LIT' },
  { code: '0540', name: 'FOOD AND NUTRITION', abbr: 'F.NUT' },
  { code: '0545', name: 'FRENCH', abbr: 'FRE' },
  { code: '0550', name: 'GEOGRAPHY', abbr: 'GEO' },
  { code: '0555', name: 'GEOLOGY', abbr: 'GGY' },
  { code: '0560', name: 'HISTORY', abbr: 'HIST' },
  { code: '0562', name: 'CITIZENSHIP EDUCATION', abbr: 'CZE' },
  { code: '0565', name: 'HUMAN BIOLOGY', abbr: 'H.BIO' },
  { code: '0570', name: 'MATHEMATICS', abbr: 'MATH' },
  { code: '0575', name: 'ADDITIONAL MATHS', abbr: 'A.MATH' },
  { code: '0580', name: 'PHYSICS', abbr: 'PHY' },
  { code: '0585', name: 'RELIGIOUS STUDIES', abbr: 'REL.S' },
  { code: '0590', name: 'LOGIC', abbr: 'LOGIC' },
  { code: '0595', name: 'COMPUTER SCIENCES', abbr: 'C.SC' },
];

export const alevelSubjects: Subject[] = [
  { code: '0705', name: 'ACCOUNTING', abbr: 'ACCT' },
  { code: '0710', name: 'BIOLOGY', abbr: 'BIO' },
  { code: '0715', name: 'CHEMISTRY', abbr: 'CHEM' },
  { code: '0725', name: 'ECONOMICS', abbr: 'ECO' },
  { code: '0730', name: 'ENGLISH LANGUAGE', abbr: 'ENGL' },
  { code: '0735', name: 'LITERATURE IN ENGLISH', abbr: 'LIT' },
  { code: '0740', name: 'FOOD SCIENCE AND NUTRITION', abbr: 'F.S.N' },
  { code: '0745', name: 'FRENCH', abbr: 'FRE' },
  { code: '0750', name: 'GEOGRAPHY', abbr: 'GEO' },
  { code: '0755', name: 'GEOLOGY', abbr: 'GGY' },
  { code: '0760', name: 'HISTORY', abbr: 'HIST' },
  { code: '0765', name: 'PURE MATHS WITH MECHANICS', abbr: 'PMM' },
  { code: '0770', name: 'PURE MATHS WITH STATISTICS', abbr: 'PMS' },
  { code: '0775', name: 'FURTHER MATHS', abbr: 'F.MATH' },
  { code: '0780', name: 'PHYSICS', abbr: 'PHY' },
  { code: '0785', name: 'RELIGIOUS STUDIES', abbr: 'REL.S' },
  { code: '0790', name: 'PHILOSOPHY', abbr: 'PHILO' },
  { code: '0795', name: 'COMPUTER SCIENCES', abbr: 'C.SC' },
  { code: '0796', name: 'INFO AND COMM. TECH', abbr: 'ICT' },
];

// User-defined order with corrected abbreviations
const olevelOrder = ['ENGL', 'MATH', 'FRE', 'ECO', 'GEO', 'C.SC', 'CHEM', 'PHY', 'HIST', 'LIT', 'BIO', 'COMM', 'CZE', 'A.MATH'];
const alevelOrder = ['CHEM', 'BIO', 'HIST', 'ECO', 'GEO', 'PMS', 'PMM', 'ICT', 'GGY', 'ENGL', 'LIT', 'PHILO', 'REL.S', 'F.MATH', 'F.S.N'];


// Helper function to sort subjects based on a given order, keeping unsorted ones at the end
const sortSubjects = (subjects: Subject[], order: string[]): Subject[] => {
    const orderedPart = order
        .map(abbr => subjects.find(s => s.abbr === abbr))
        .filter((s): s is Subject => s !== undefined);
    
    const remainingPart = subjects.filter(s => !order.includes(s.abbr));
    
    return [...orderedPart, ...remainingPart];
};

export const orderedOLevelSubjects = sortSubjects(olevelSubjects, olevelOrder);
export const orderedALevelSubjects = sortSubjects(alevelSubjects, alevelOrder);
