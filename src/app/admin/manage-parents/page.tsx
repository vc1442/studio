'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'lucide-react';

const dummyStudents = [
  { id: '1', name: 'Abanda Herman', studentId: 'GHSB/S/23/001', parent: null },
  { id: '2', name: 'Bongwong Faith', studentId: 'GHSB/S/23/002', parent: { id: 'p1', name: 'Mr. Bongwong', email: 'parent1@example.com' } },
  { id: '3', name: 'Chenwi Gilbert', studentId: 'GHSB/S/23/003', parent: null },
  { id: '4', name: 'Ngufor Peter', studentId: 'GHSB/A/23/001', parent: { id: 'p2', name: 'Mrs. Ngufor', email: 'parent2@example.com' } },
];

type Student = typeof dummyStudents[0];

export default function ManageParentsPage() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [parentEmail, setParentEmail] = useState('');

  const handleOpenDialog = (student: Student) => {
    setSelectedStudent(student);
    setParentEmail(student.parent?.email || '');
    setIsDialogOpen(true);
  };

  const handleLinkParent = () => {
    if (!selectedStudent || !parentEmail) return;
    
    console.log(`Linking parent ${parentEmail} to student ${selectedStudent.name}`);
    
    toast({
      title: 'Parent Linked Successfully',
      description: `${parentEmail} is now linked to ${selectedStudent.name}.`,
    });
    // In a real app, this would involve:
    // 1. Finding the parent's user account by email.
    // 2. If it doesn't exist, create an invitation or temporary account.
    // 3. Updating the student's document in Firestore with the parent's UID.
    
    setIsDialogOpen(false);
    setParentEmail('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage Parents</h1>
        <p className="text-muted-foreground">View and link parent accounts to students.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Student Roster</CardTitle>
          <CardDescription>A list of registered students and their linked parent accounts.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Student ID</TableHead>
                <TableHead>Linked Parent</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dummyStudents.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.studentId}</TableCell>
                  <TableCell>
                    {student.parent ? (
                      <Badge variant="secondary">{student.parent.email}</Badge>
                    ) : (
                      <Badge variant="destructive">Not Linked</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => handleOpenDialog(student)}>
                      <Link className="h-4 w-4 mr-2" />
                      {student.parent ? 'Update Link' : 'Link Parent'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Link Parent to {selectedStudent?.name}</DialogTitle>
            <DialogDescription>
              Enter the parent's email address. If the parent doesn't have an account, an invitation will be sent.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="parent-email">Parent's Email</Label>
              <Input
                id="parent-email"
                type="email"
                placeholder="parent@example.com"
                value={parentEmail}
                onChange={(e) => setParentEmail(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleLinkParent}>Save Link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
