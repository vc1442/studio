/**
 * Global constants for the application.
 * Developers can update the LOGO_URL here to change the application logo.
 */

export const LOGO_URL = "https://picsum.photos/seed/blingsmock-logo/200/200";

export const LEVELS = {
    ORDINARY: 'Ordinary Level',
    ADVANCED: 'Advanced Level',
};

export const ORDINARY_LEVEL_CLASSES = [
    'FORM FIVE ARTS',
    'FORM FIVE SCIENCE',
];

export const ADVANCED_LEVEL_CLASSES = [
    'UPPER SIXTH ARTS',
    'UPPER SIXTH SCIENCE',
];

export const ADVANCED_LEVEL_SERIES: Record<string, string[]> = {
    'UPPER SIXTH ARTS': ['A1', 'A2', 'A3', 'A4', 'A5'],
    'UPPER SIXTH SCIENCE': ['S1', 'S2', 'S3', 'S4', 'S5'],
};
