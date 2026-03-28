'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { useUser } from "@/firebase";

export default function TeacherDashboardPage() {
    const { user } = useUser();

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Welcome, {user?.displayName || 'Teacher'}!</CardTitle>
                    <CardDescription>This is your dashboard. More features are coming soon.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p>You have successfully logged into the teacher portal.</p>
                </CardContent>
            </Card>
        </div>
    )
}
