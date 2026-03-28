'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { School } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { School as SchoolIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ManageSchoolsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const schoolsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'schools');
  }, [firestore]);

  const { data: schools, isLoading } = useCollection<School>(schoolsQuery);

  const handleSchoolClick = (schoolId: string) => {
    toast({
      title: 'School Selected',
      description: `You clicked on ${schoolId}. Credential management coming soon.`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage Schools</h1>
        <p className="text-muted-foreground">
          View and manage all approved schools on the platform.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Approved Schools</CardTitle>
          <CardDescription>A list of all schools that have been approved. Click a row to manage credentials.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          )}
          {!isLoading && (!schools || schools.length === 0) && (
            <Alert>
                <SchoolIcon className="h-4 w-4" />
                <AlertTitle>No Schools Found</AlertTitle>
                <AlertDescription>
                 There are no approved schools in the database yet. Approved school requests will appear here.
                </AlertDescription>
            </Alert>
          )}
          {!isLoading && schools && schools.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>School Name</TableHead>
                  <TableHead>Alias</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Date Approved</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schools.map((school) => (
                  <TableRow key={school.id} className="cursor-pointer" onClick={() => handleSchoolClick(school.id)}>
                    <TableCell className="font-medium">{school.name}</TableCell>
                    <TableCell>
                        <Badge variant="secondary">{school.id}</Badge>
                    </TableCell>
                    <TableCell>{school.address}</TableCell>
                    <TableCell>{school.createdAt ? new Date(school.createdAt.toDate()).toLocaleDateString() : 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
