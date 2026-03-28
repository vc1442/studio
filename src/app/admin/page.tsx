'use client'

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Sparkles, Users, Target, CheckCircle, XCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAdmin } from '@/context/AdminContext';


export default function AdminDashboard() {
  const { school } = useAdmin();
  const [isLoadingAiReport, setIsLoadingAiReport] = useState(false);
  // Real data would be fetched and passed to the AI flow.
  // For now, the button is disabled as there's no data to analyze.

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              An overview of academic performance for {school?.name || 'your school'}.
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
            <Skeleton className="h-8 w-24" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-24" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pass Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-24" />
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fail Rate</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-24" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Grade Distribution</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
             <Skeleton className="h-[250px] w-full" />
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Pass / Fail Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[250px] w-full" />
          </CardContent>
        </Card>
      </div>

       <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Subjects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Bottom 5 Subjects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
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
                <Button disabled>
                    Generate Report
                </Button>
            </div>
        </CardHeader>
        <CardContent>
            <Alert variant="default" className="bg-slate-50">
                <Sparkles className="h-4 w-4" />
                <AlertTitle>Awaiting Data</AlertTitle>
                <AlertDescription>
                 Once student data and marks are available, you can generate AI-powered insights here.
                </AlertDescription>
            </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
