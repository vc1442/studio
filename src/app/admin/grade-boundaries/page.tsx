'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAdmin } from '@/context/AdminContext';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';

const gradeSchema = z.object({
    grade: z.string(),
    minScore: z.coerce.number().min(0).max(100),
});

const formSchema = z.object({
  olevel: z.array(gradeSchema).length(6),
  alevel: z.array(gradeSchema).length(7),
});

type FormValues = z.infer<typeof formSchema>;

const OLEVEL_GRADES = ['A', 'B', 'C', 'D', 'E', 'U'];
const ALEVEL_GRADES = ['A', 'B', 'C', 'D', 'E', 'O', 'F'];

const defaultOLevelValues = OLEVEL_GRADES.map(grade => ({ grade, minScore: 0 }));
const defaultALevelValues = ALEVEL_GRADES.map(grade => ({ grade, minScore: 0 }));

export default function GradeBoundariesPage() {
  const { toast } = useToast();
  const { school } = useAdmin();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      olevel: defaultOLevelValues,
      alevel: defaultALevelValues,
    },
  });

  const olevelRef = useMemoFirebase(() => school ? doc(firestore, 'schools', school.id, 'gradeBoundaries', 'O-Level') : null, [firestore, school]);
  const alevelRef = useMemoFirebase(() => school ? doc(firestore, 'schools', school.id, 'gradeBoundaries', 'A-Level') : null, [firestore, school]);
  
  useEffect(() => {
    const fetchData = async () => {
      if (!olevelRef || !alevelRef) return;
      
      try {
        const [olevelSnap, alevelSnap] = await Promise.all([getDoc(olevelRef), getDoc(alevelRef)]);
        
        if (olevelSnap.exists()) {
            const data = olevelSnap.data().gradeRanges;
            form.setValue('olevel', OLEVEL_GRADES.map(g => ({ grade: g, minScore: data[g] || 0 })));
        } else {
             form.setValue('olevel', [
                { grade: 'A', minScore: 75 },
                { grade: 'B', minScore: 65 },
                { grade: 'C', minScore: 50 },
                { grade: 'D', minScore: 40 },
                { grade: 'E', minScore: 30 },
                { grade: 'U', minScore: 0 },
            ]);
        }

        if (alevelSnap.exists()) {
            const data = alevelSnap.data().gradeRanges;
            form.setValue('alevel', ALEVEL_GRADES.map(g => ({ grade: g, minScore: data[g] || 0 })));
        } else {
            form.setValue('alevel', [
                { grade: 'A', minScore: 85 },
                { grade: 'B', minScore: 75 },
                { grade: 'C', minScore: 65 },
                { grade: 'D', minScore: 55 },
                { grade: 'E', minScore: 45 },
                { grade: 'O', minScore: 35 },
                { grade: 'F', minScore: 0 },
            ]);
        }
        
      } catch (error) {
        console.error("Error fetching grade boundaries:", error);
        toast({ variant: 'destructive', title: "Error", description: "Could not fetch existing grade boundaries." });
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [olevelRef, alevelRef, form, toast]);


  const onSubmit = async (values: FormValues) => {
    if (!olevelRef || !alevelRef || !school) return;
    setIsSubmitting(true);
    
    const olevelData = values.olevel.reduce((acc, { grade, minScore }) => ({ ...acc, [grade]: minScore }), {});
    const alevelData = values.alevel.reduce((acc, { grade, minScore }) => ({ ...acc, [grade]: minScore }), {});

    try {
        await setDoc(olevelRef, { id: 'O-Level', schoolAlias: school.id, academicLevelId: 'O-Level', gradeRanges: olevelData }, { merge: true });
        await setDoc(alevelRef, { id: 'A-Level', schoolAlias: school.id, academicLevelId: 'A-Level', gradeRanges: alevelData }, { merge: true });

        toast({
            title: 'Grade Boundaries Updated',
            description: 'The grading scheme has been saved successfully.',
        });
    } catch (error) {
        console.error("Error saving grade boundaries:", error);
        toast({ variant: 'destructive', title: "Save Failed", description: "Could not save grade boundaries." });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  if (isLoading) {
    return (
        <div>
            <h1 className="text-2xl font-bold">Grade Boundaries</h1>
            <p className="text-muted-foreground">Define the score ranges for each grade per academic level.</p>
            <Skeleton className="mt-6 w-full h-96" />
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Grade Boundaries</h1>
        <p className="text-muted-foreground">Define the minimum score required to achieve each letter grade.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Ordinary Level</CardTitle>
                        <CardDescription>Set the grade boundaries for O-Level examinations.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {form.watch('olevel').map((field, index) => (
                            <FormField
                                key={field.grade}
                                control={form.control}
                                name={`olevel.${index}.minScore`}
                                render={({ field: formField }) => (
                                    <FormItem className="flex items-center justify-between">
                                        <FormLabel className="font-bold text-lg">Grade {field.grade}</FormLabel>
                                        <div className="flex items-center gap-2 w-48">
                                            <span>≥</span>
                                            <FormControl>
                                                <Input type="number" {...formField} className="text-right" />
                                            </FormControl>
                                        </div>
                                    </FormItem>
                                )}
                            />
                        ))}
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Advanced Level</CardTitle>
                        <CardDescription>Set the grade boundaries for A-Level examinations.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {form.watch('alevel').map((field, index) => (
                           <FormField
                                key={field.grade}
                                control={form.control}
                                name={`alevel.${index}.minScore`}
                                render={({ field: formField }) => (
                                    <FormItem className="flex items-center justify-between">
                                        <FormLabel className="font-bold text-lg">Grade {field.grade}</FormLabel>
                                        <div className="flex items-center gap-2 w-48">
                                            <span>≥</span>
                                            <FormControl>
                                                <Input type="number" {...formField} className="text-right" />
                                            </FormControl>
                                        </div>
                                    </FormItem>
                                )}
                            />
                        ))}
                    </CardContent>
                </Card>
            </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save All Boundaries
          </Button>
        </form>
      </Form>
    </div>
  );
}
