'use client'

import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Sparkles, Users, Target, CheckCircle, XCircle } from 'lucide-react';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { generateAdminDataInsightReport, AdminDataInsightReportInput, AdminDataInsightReportOutput } from '@/ai/flows/admin-data-insight-report-flow';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';

// --- DUMMY DATA ---
const overallStats = {
    totalStudents: 320,
    averageScore: 68.5,
    totalPasses: 250,
    totalFails: 70,
    passRate: 78.1,
    failRate: 21.9,
};

const gradeDistributionData = [
    { grade: 'A', count: 45 },
    { grade: 'B', count: 95 },
    { grade: 'C', count: 110 },
    { grade: 'D', count: 50 },
    { grade: 'E', count: 15 },
    { grade: 'F', count: 5 },
];

const gradeDistributionChartConfig = {
  count: { label: 'Students' },
  A: { label: 'Grade A', color: 'hsl(var(--chart-1))' },
  B: { label: 'Grade B', color: 'hsl(var(--chart-2))' },
  C: { label: 'Grade C', color: 'hsl(var(--chart-3))' },
  D: { label: 'Grade D', color: 'hsl(var(--chart-4))' },
  E: { label: 'Grade E', color: 'hsl(var(--chart-5))' },
  F: { label: 'Grade F', color: 'hsl(var(--destructive))' },
} satisfies ChartConfig;


const passFailData = [
    { status: 'Passed', value: 250, fill: 'hsl(var(--chart-2))' },
    { status: 'Failed', value: 70, fill: 'hsl(var(--destructive))' },
];

const subjectPerformanceData = {
    top5: [
        { subject: 'Mathematics', averageScore: 82.1 },
        { subject: 'Physics', averageScore: 79.5 },
        { subject: 'Chemistry', averageScore: 77.8 },
        { subject: 'Literature', averageScore: 75.4 },
        { subject: 'History', averageScore: 74.9 },
    ],
    bottom5: [
        { subject: 'French', averageScore: 55.2 },
        { subject: 'Geography', averageScore: 58.1 },
        { subject: 'Economics', averageScore: 60.3 },
        { subject: 'Biology', averageScore: 61.9 },
        { subject: 'Computer Science', averageScore: 64.0 },
    ],
};

const streamGenderAnalysisData = {
    streams: {
        'Science': { averageScore: 75.3, passRate: 85.2 },
        'Arts': { averageScore: 69.8, passRate: 79.5 },
    },
    genders: {
        'Male': { averageScore: 67.2, passRate: 76.8 },
        'Female': { averageScore: 70.1, passRate: 80.5 },
    },
};

// --- COMPONENT ---
export default function AdminDashboard() {
    const { toast } = useToast();
    const [isLoadingAiReport, setIsLoadingAiReport] = useState(false);
    const [aiReport, setAiReport] = useState<AdminDataInsightReportOutput | null>(null);

    const handleGenerateReport = async () => {
        setIsLoadingAiReport(true);
        setAiReport(null);

        const input: AdminDataInsightReportInput = {
            academicYear: '2023-2024',
            mockType: 'MOCK',
            academicLevel: 'O-Level',
            overallStatistics: overallStats,
            gradeDistribution: gradeDistributionData.reduce((acc, item) => ({ ...acc, [item.grade]: item.count }), {}),
            subjectPerformance: subjectPerformanceData,
            streamGenderAnalysis: streamGenderAnalysisData,
        };

        try {
            const report = await generateAdminDataInsightReport(input);
            setAiReport(report);
            toast({
                title: "AI Report Generated",
                description: "The analysis is complete.",
            });
        } catch (error) {
            console.error("AI Report Generation Failed:", error);
            toast({
                variant: 'destructive',
                title: "AI Report Failed",
                description: "Could not generate the insights report. Please try again.",
            });
        } finally {
            setIsLoadingAiReport(false);
        }
    };


  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              An overview of academic performance and insights.
            </p>
        </div>
        <div className="flex items-center gap-2">
            <Select defaultValue="2023-2024">
                <SelectTrigger className="w-auto">
                    <SelectValue placeholder="Academic Year" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="2023-2024">2023-2024</SelectItem>
                    <SelectItem value="2022-2023">2022-2023</SelectItem>
                </SelectContent>
            </Select>
            <Select defaultValue="MOCK">
                <SelectTrigger className="w-auto">
                    <SelectValue placeholder="Mock Type" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="PRE-MOCK">PRE-MOCK</SelectItem>
                    <SelectItem value="MOCK">MOCK</SelectItem>
                </SelectContent>
            </Select>
            <Select defaultValue="O-Level">
                <SelectTrigger className="w-auto">
                    <SelectValue placeholder="Academic Level" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="O-Level">O-Level</SelectItem>
                    <SelectItem value="A-Level">A-Level</SelectItem>
                </SelectContent>
            </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.totalStudents}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.averageScore}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pass Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.passRate}%</div>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fail Rate</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.failRate}%</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Grade Distribution</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
             <ChartContainer config={gradeDistributionChartConfig} className="h-[250px] w-full">
                <BarChart data={gradeDistributionData} accessibilityLayer>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="grade"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                  />
                  <YAxis />
                  <Tooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Bar dataKey="count" radius={8}>
                     {gradeDistributionData.map((entry) => (
                        <Cell key={`cell-${entry.grade}`} fill={gradeDistributionChartConfig[entry.grade as keyof typeof gradeDistributionChartConfig]?.color} />
                    ))}
                  </Bar>
                </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Pass / Fail Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[250px] w-full">
              <PieChart>
                <Tooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Pie data={passFailData} dataKey="value" nameKey="status" innerRadius={50} outerRadius={80} strokeWidth={5}>
                   {passFailData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                </Pie>
                 <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

       <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Subjects</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {subjectPerformanceData.top5.map(s => (
                <li key={s.subject} className="flex justify-between">
                  <span>{s.subject}</span>
                  <span className="font-bold">{s.averageScore.toFixed(1)}%</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Bottom 5 Subjects</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
               {subjectPerformanceData.bottom5.map(s => (
                <li key={s.subject} className="flex justify-between">
                  <span>{s.subject}</span>
                  <span className="font-bold text-destructive">{s.averageScore.toFixed(1)}%</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
       </div>

      <Card>
        <CardHeader>
            <div className="flex justify-between items-center">
                <div>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="text-primary" />
                        AI-Powered Insights
                    </CardTitle>
                    <CardDescription>
                        Generate a detailed analysis of the current data view.
                    </CardDescription>
                </div>
                <Button onClick={handleGenerateReport} disabled={isLoadingAiReport}>
                    {isLoadingAiReport ? 'Analyzing...' : 'Generate Report'}
                </Button>
            </div>
        </CardHeader>
        <CardContent>
            {isLoadingAiReport && (
                 <div className="space-y-4">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                     <Skeleton className="h-6 w-1/3 mt-4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                 </div>
            )}
            {aiReport && (
                <div className="prose prose-slate max-w-none">
                    <h4>Summary</h4>
                    <p>{aiReport.summary}</p>
                    <h4>Key Trends</h4>
                    <ul>
                        {aiReport.keyTrends.map((trend, i) => <li key={i}>{trend}</li>)}
                    </ul>
                    <h4>Actionable Recommendations</h4>
                     <ul>
                        {aiReport.actionableRecommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                    </ul>
                </div>
            )}
            {!aiReport && !isLoadingAiReport && (
                 <Alert variant="default" className="bg-slate-50">
                    <Sparkles className="h-4 w-4" />
                    <AlertTitle>Ready for Analysis</AlertTitle>
                    <AlertDescription>
                     Click the "Generate Report" button to get AI-powered trends and recommendations based on the selected filters.
                    </AlertDescription>
                </Alert>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
