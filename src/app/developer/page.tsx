'use client';

import { useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase, FirestorePermissionError, errorEmitter } from '@/firebase';
import { collection, query, where, doc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { SchoolRequest } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle, Clock } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function DeveloperDashboard() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isApproving, setIsApproving] = useState<string | null>(null);

  const pendingRequestsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "schoolRequests"), where("status", "==", "pending"));
  }, [firestore]);

  const { data: requests, isLoading } = useCollection<SchoolRequest>(pendingRequestsQuery);

  const handleApprove = async (request: SchoolRequest) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Firestore not available' });
      return;
    }
    setIsApproving(request.id);

    const batch = writeBatch(firestore);

    try {
      const schoolAlias = request.schoolAlias.toLowerCase();
      // 1. Create School document
      const schoolRef = doc(firestore, 'schools', schoolAlias);
      batch.set(schoolRef, {
        id: schoolAlias,
        name: request.schoolName,
        address: request.schoolAddress,
        logoUrl: request.schoolLogoUrl,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 2. Assign Admin Role
      const adminRoleRef = doc(firestore, 'roles_admin', request.adminUserId);
      batch.set(adminRoleRef, {
        id: request.adminUserId,
        schoolAlias: schoolAlias,
        roleName: 'admin',
        assignedAt: serverTimestamp(),
      });
      
      // 3. Create User Profile (in the correct subcollection)
      const userProfileRef = doc(firestore, 'schools', schoolAlias, 'users', request.adminUserId);
      batch.set(userProfileRef, {
        id: request.adminUserId,
        fullName: request.adminFullName,
        email: request.adminEmail,
        phoneNumber: request.adminPhoneNumber,
        isTeacher: false, // Admins are not teachers by default
        schoolAlias: schoolAlias,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 4. Delete the request document
      const requestRef = doc(firestore, 'schoolRequests', request.id);
      batch.delete(requestRef);
      
      await batch.commit();

      toast({
        title: 'School Approved!',
        description: `${request.schoolName} is now active.`,
      });

    } catch (error: any) {
      console.error("Approval failed:", error);
       const permissionError = new FirestorePermissionError({
            path: `schoolRequests/${request.id}`,
            operation: 'write',
        });
        errorEmitter.emit('permission-error', permissionError);
      toast({
        variant: "destructive",
        title: "Approval Failed",
        description: error.message || "An unexpected error occurred.",
      });
    } finally {
      setIsApproving(null);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Developer Dashboard</h1>
      <h2 className="text-xl font-semibold mb-4">Pending School Requests</h2>
      
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
                <Card key={i}>
                    <CardHeader>
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-10 w-full mt-4" />
                    </CardContent>
                </Card>
            ))}
        </div>
      )}
      
      {!isLoading && (!requests || requests.length === 0) && (
         <Alert className="bg-white">
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>All Clear!</AlertTitle>
            <AlertDescription>
              There are no pending school registration requests.
            </AlertDescription>
          </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {requests?.map((req) => (
          <Card key={req.id} className="bg-white">
            <CardHeader>
              <CardTitle>{req.schoolName}</CardTitle>
              <CardDescription>Alias: {req.schoolAlias}</CardDescription>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <p><strong>Admin:</strong> {req.adminFullName}</p>
              <p><strong>Email:</strong> {req.adminEmail}</p>
              <p><strong>Phone:</strong> {req.adminPhoneNumber}</p>
              {req.requestedAt && (
                <p className="flex items-center gap-2 pt-2 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3"/> 
                    Requested on: {new Date(req.requestedAt.toDate()).toLocaleDateString()}
                </p>
              )}
              <Button 
                onClick={() => handleApprove(req)} 
                className="w-full mt-4"
                disabled={isApproving === req.id}
              >
                {isApproving === req.id ? 'Approving...' : 'Approve'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

    