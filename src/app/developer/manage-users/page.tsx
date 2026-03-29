'use client';

import { useState, useEffect } from 'react';
import { useCollection, useFirestore, useMemoFirebase, useAuth } from '@/firebase';
import type { School, UserProfile } from '@/lib/types';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { sendPasswordResetEmail } from 'firebase/auth';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { School as SchoolIcon, Mail, User, ShieldAlert, KeyRound } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ManageSchoolsPage() {
  const firestore = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();
  
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  const [selectedAdmin, setSelectedAdmin] = useState<UserProfile | null>(null);
  const [isAdminLoading, setIsAdminLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const schoolsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'schools');
  }, [firestore]);

  const { data: schools, isLoading } = useCollection<School>(schoolsQuery);

  useEffect(() => {
    if (!isDialogOpen || !selectedSchool || !firestore) {
      setSelectedAdmin(null);
      return;
    };

    const fetchAdmin = async () => {
      setIsAdminLoading(true);
      setSelectedAdmin(null);
      try {
        const rolesQuery = query(collection(firestore, 'roles_admin'), where('schoolAlias', '==', selectedSchool.id));
        const rolesSnapshot = await getDocs(rolesQuery);

        if (rolesSnapshot.empty) {
          throw new Error(`No admin role found for school: ${selectedSchool.id}`);
        }
        
        const adminId = rolesSnapshot.docs[0].id;
        
        const userDocRef = doc(firestore, 'schools', selectedSchool.id, 'users', adminId);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          setSelectedAdmin(userDoc.data() as UserProfile);
        } else {
          throw new Error(`No user profile found for admin ID: ${adminId}`);
        }
      } catch (error: any) {
        console.error("Error fetching admin details:", error);
        toast({ variant: 'destructive', title: 'Error', description: "Could not fetch administrator details for this school." });
      } finally {
        setIsAdminLoading(false);
      }
    };

    fetchAdmin();
  }, [isDialogOpen, selectedSchool, firestore, toast]);

  const handleSchoolClick = (school: School) => {
    setSelectedSchool(school);
    setIsDialogOpen(true);
  };
  
  const handlePasswordReset = async () => {
    if (!selectedAdmin?.email || !auth) {
        toast({ variant: 'destructive', title: 'Cannot Reset Password', description: 'Administrator recovery email is not available.' });
        return;
    }

    setIsResetting(true);
    try {
        await sendPasswordResetEmail(auth, selectedAdmin.email);
        toast({
            title: 'Password Reset Email Sent',
            description: `An email has been sent to ${selectedAdmin.email} with instructions to reset the password.`,
        });
        setIsDialogOpen(false);
    } catch (error: any) {
        console.error("Password reset failed:", error);
        toast({
            variant: 'destructive',
            title: 'Password Reset Failed',
            description: error.message || "An unexpected error occurred.",
        });
    } finally {
        setIsResetting(false);
    }
  }

  const renderDialogContent = () => {
    if (isAdminLoading) {
      return (
        <div className="space-y-4 py-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
        </div>
      );
    }

    if (!selectedAdmin) {
       return (
        <div className="py-4">
            <Alert variant="destructive">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>Administrator Not Found</AlertTitle>
                <AlertDescription>
                Could not find an administrator profile linked to this school. The link may be broken or the user was deleted.
                </AlertDescription>
            </Alert>
        </div>
       );
    }

    return (
        <div className="space-y-4 py-4">
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-base">Administrator Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm pt-4">
                    <p className="flex items-center gap-2"><User className="w-4 h-4 text-muted-foreground" /> <strong>Name:</strong> {selectedAdmin.fullName}</p>
                    <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-muted-foreground" /> <strong>Recovery Email:</strong> {selectedAdmin.email}</p>
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <>
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage Schools</h1>
        <p className="text-muted-foreground">
          View all approved schools and manage administrator credentials.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Approved Schools</CardTitle>
          <CardDescription>A list of all schools that have been approved. Click a row to manage.</CardDescription>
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
            <div className="border rounded-lg">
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
                    <TableRow key={school.id} className="cursor-pointer" onClick={() => handleSchoolClick(school)}>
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
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage: {selectedSchool?.name}</DialogTitle>
            <DialogDescription>
              View administrator details and perform actions for this school.
            </DialogDescription>
          </DialogHeader>
          {renderDialogContent()}
          <DialogFooter className="sm:justify-between flex-col-reverse sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Close</Button>
            <Button onClick={handlePasswordReset} disabled={isResetting || !selectedAdmin || isAdminLoading}>
              <KeyRound className="w-4 h-4 mr-2"/>
              {isResetting ? 'Sending Reset...' : 'Send Password Reset'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

    