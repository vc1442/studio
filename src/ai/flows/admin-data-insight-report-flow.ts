'use server';
/**
 * @fileOverview A Genkit flow for generating AI-powered academic data insight reports.
 *
 * - generateAdminDataInsightReport - A function that triggers the AI report generation.
 * - AdminDataInsightReportInput - The input type for the generateAdminDataInsightReport function.
 * - AdminDataInsightReportOutput - The return type for the generateAdminDataInsightReport function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Define the input schema for academic data
const AdminDataInsightReportInputSchema = z.object({
  academicYear: z.string().describe('The academic year for which data is filtered (e.g., "2023-2024").'),
  mockType: z.enum(['PRE-MOCK', 'MOCK']).describe('The type of mock exam (PRE-MOCK or MOCK).'),
  academicLevel: z.enum(['O-Level', 'A-Level']).describe('The academic level (O-Level or A-Level).'),
  overallStatistics: z.object({
    totalStudents: z.number().describe('Total number of students in the filtered data.'),
    averageScore: z.number().describe('Overall average score across all subjects and students.'),
    totalPasses: z.number().describe('Total number of students who passed.'),
    totalFails: z.number().describe('Total number of students who failed.'),
    passRate: z.number().describe('Overall pass rate as a percentage.'),
    failRate: z.number().describe('Overall fail rate as a percentage.'),
  }).describe('Overall statistical summary of the filtered data.'),
  gradeDistribution: z.record(z.string(), z.number()).describe('Distribution of grades (e.g., {"A": 50, "B": 120, "C": 80}).'),
  subjectPerformance: z.object({
    top5: z.array(z.object({
      subject: z.string().describe('Subject name.'),
      averageScore: z.number().describe('Average score for the subject.'),
    })).describe('Top 5 performing subjects by average score.'),
    bottom5: z.array(z.object({
      subject: z.string().describe('Subject name.'),
      averageScore: z.number().describe('Average score for the subject.'),
    })).describe('Bottom 5 performing subjects by average score.'),
  }).describe('Performance of subjects.'),
  streamGenderAnalysis: z.object({
    streams: z.record(z.string(), z.object({
      averageScore: z.number().describe('Average score for the stream.'),
      passRate: z.number().describe('Pass rate for the stream.'),
    })).describe('Performance comparison between different academic streams (e.g., Arts vs. Science).'),
    genders: z.record(z.string(), z.object({
      averageScore: z.number().describe('Average score for the gender.'),
      passRate: z.number().describe('Pass rate for the gender.'),
    })).describe('Performance comparison between genders.'),
  }).describe('Analysis of performance by stream and gender.'),
});
export type AdminDataInsightReportInput = z.infer<typeof AdminDataInsightReportInputSchema>;

// Define the output schema for the AI report
const AdminDataInsightReportOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the academic performance based on the provided data.'),
  keyTrends: z.array(z.string()).describe('A list of significant trends and patterns identified in the data.'),
  actionableRecommendations: z.array(z.string()).describe('A list of actionable recommendations for school administration to improve academic outcomes.'),
});
export type AdminDataInsightReportOutput = z.infer<typeof AdminDataInsightReportOutputSchema>;

// Exported wrapper function
export async function generateAdminDataInsightReport(input: AdminDataInsightReportInput): Promise<AdminDataInsightReportOutput> {
  return adminDataInsightReportFlow(input);
}

// Define the prompt for the AI model
const adminDataInsightPrompt = ai.definePrompt({
  name: 'adminDataInsightPrompt',
  input: { schema: AdminDataInsightReportInputSchema },
  output: { schema: AdminDataInsightReportOutputSchema },
  prompt: `You are an expert educational data analyst. Your task is to analyze the provided academic data and generate a detailed report.
The report should include a summary, key trends, and actionable recommendations for school administration.

Here is the academic data for analysis:

Academic Year: {{{academicYear}}}
Mock Type: {{{mockType}}}
Academic Level: {{{academicLevel}}}

Overall Statistics:
- Total Students: {{{overallStatistics.totalStudents}}}
- Overall Average Score: {{{overallStatistics.averageScore}}}%
- Total Passes: {{{overallStatistics.totalPasses}}}
- Total Fails: {{{overallStatistics.totalFails}}}
- Pass Rate: {{{overallStatistics.passRate}}}%
- Fail Rate: {{{overallStatistics.failRate}}}%

Grade Distribution:
{{#each gradeDistribution}}
- {{ @key }}: {{this}} students
{{/each}}

Subject Performance:
Top 5 Subjects:
{{#each subjectPerformance.top5}}
- {{subject}} (Average Score: {{averageScore}}%)
{{/each}}
Bottom 5 Subjects:
{{#each subjectPerformance.bottom5}}
- {{subject}} (Average Score: {{averageScore}}%)
{{/each}}

Stream and Gender Analysis:
Streams:
{{#each streamGenderAnalysis.streams}}
- {{ @key }}: Average Score = {{averageScore}}%, Pass Rate = {{passRate}}%
{{/each}}
Genders:
{{#each streamGenderAnalysis.genders}}
- {{ @key }}: Average Score = {{averageScore}}%, Pass Rate = {{passRate}}%
{{/each}}

Based on the above data, provide a comprehensive report structured as follows:

1.  **Summary**: Provide a concise, high-level overview of the academic performance shown in the data. Highlight the most important aspects.
2.  **Key Trends**: Identify and describe significant patterns, strengths, weaknesses, and notable observations from the data. This might include:
    -   Overall performance level.
    -   Significant disparities in performance across academic levels, mock types, subjects, streams, or genders.
    -   Specific subjects that are consistently high or low performing.
    -   Any surprising or expected outcomes.
3.  **Actionable Recommendations**: Based on your analysis, provide specific, practical recommendations for the school administration to improve academic outcomes. These recommendations should be directly derived from the identified trends. Examples could include:
    -   Suggesting interventions for low-performing subjects.
    -   Proposing strategies to address gender or stream disparities.
    -   Recommending programs to maintain high performance in strong areas.
    -   Suggesting further areas of investigation.

Ensure the recommendations are concrete and feasible within a school administration context.
`
});

// Define the Genkit flow
const adminDataInsightReportFlow = ai.defineFlow(
  {
    name: 'adminDataInsightReportFlow',
    inputSchema: AdminDataInsightReportInputSchema,
    outputSchema: AdminDataInsightReportOutputSchema,
  },
  async (input) => {
    const { output } = await adminDataInsightPrompt(input);
    return output!;
  }
);
