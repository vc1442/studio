'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAdmin } from '@/context/AdminContext';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Upload } from 'lucide-react';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';

// Schema based on SchoolSettings entity, plus some from School entity
const settingsFormSchema = z.object({
  schoolName: z.string().min(3, 'School name must be at least 3 characters'),
  schoolAddress: z.string().min(5, 'School address seems too short'),
  schoolSlogan: z.string().optional(),
  principalName: z.string().min(3, 'Principal name is required'),
  deanOfStudiesName: z.string().min(3, 'Dean of studies name is required'),
  schoolLogoUrl: z.string().url('Must be a valid URL or data URL'),
});

type SettingsFormValues = z.infer<typeof settingsFormSchema>;

export default function SettingsPage() {
  const { toast } = useToast();
  const { school } = useAdmin(); // Contains initial school name, address, logo
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(school?.logoUrl || null);

  const settingsRef = useMemoFirebase(() => {
    if (!firestore || !school?.id) return null;
    // Path for the singleton settings document for this school
    return doc(firestore, 'schools', school.id, 'settings', 'settings');
  }, [firestore, school?.id]);

  const { data: settingsData, isLoading: isLoadingSettings } = useDoc<SettingsFormValues>(settingsRef);

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      schoolName: '',
      schoolAddress: '',
      schoolSlogan: '',
      principalName: '',
      deanOfStudiesName: '',
      schoolLogoUrl: '',
    },
  });

  useEffect(() => {
    if (settingsData) {
      form.reset(settingsData);
      if (settingsData.schoolLogoUrl) {
        setLogoPreview(settingsData.schoolLogoUrl);
      }
    } else if (school) {
      // If no settings doc exists, pre-fill with school registration data
      form.setValue('schoolName', school.name);
      form.setValue('schoolAddress', school.address);
      form.setValue('schoolLogoUrl', school.logoUrl);
      if(school.logoUrl) {
        setLogoPreview(school.logoUrl);
      }
    }
  }, [settingsData, school, form]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { // 2MB limit
      toast({ variant: "destructive", title: "File Too Large", description: "Please upload a logo smaller than 2MB." });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setLogoPreview(result);
      form.setValue('schoolLogoUrl', result, { shouldValidate: true });
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (values: SettingsFormValues) => {
    if (!settingsRef) {
        toast({ variant: "destructive", title: "Error", description: "Cannot save settings. School context not found."});
        return;
    };
    setIsSubmitting(true);
    
    try {
      await setDoc(settingsRef, {
        ...values,
        id: school?.id, // Ensure the ID is set as the school alias
        updatedAt: serverTimestamp(),
      }, { merge: true });

      toast({
        title: 'Settings Updated',
        description: 'Your school\'s settings have been saved successfully.',
      });
    } catch (error: any) {
        console.error("Failed to save settings:", error);
        toast({
            variant: "destructive",
            title: "Update Failed",
            description: "Could not save settings. Please check your connection and permissions.",
        });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  if (isLoadingSettings || !school) {
    return (
        <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-8">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                     </div>
                     <Skeleton className="h-10 w-32" />
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">School Settings</h1>
        <p className="text-muted-foreground">Manage your school's branding and document details.</p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Branding & Document Configuration</CardTitle>
          <CardDescription>
            This information will appear on official documents like broadsheets and individual reports.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <FormField
                  control={form.control}
                  name="schoolName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Official School Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Government High School Buea" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="schoolAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>School Address</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Molyko, Buea" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="schoolSlogan"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>School Slogan (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Knowledge, Discipline, Success" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-2">
                    <Label>School Logo</Label>
                    <div className="flex items-center gap-4">
                        <label htmlFor="schoolLogoUpload" className="flex-1 cursor-pointer">
                            <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:bg-slate-50">
                            <Upload className="mx-auto w-8 h-8 text-slate-400 mb-2" />
                            <span className="text-sm text-slate-500">{logoPreview ? 'Click to change logo' : 'Click to upload a logo (<2MB)'}</span>
                            </div>
                            <Input id="schoolLogoUpload" type="file" onChange={handleLogoChange} className="hidden" accept="image/*" />
                        </label>
                        {logoPreview && (
                            <div className="w-24 h-24 rounded-lg object-cover border p-1 flex items-center justify-center bg-slate-50">
                                <Image src={logoPreview} alt="Logo preview" width={96} height={96} className="rounded-md object-contain" />
                            </div>
                        )}
                    </div>
                     <FormField
                        control={form.control}
                        name="schoolLogoUrl"
                        render={({ field }) => (
                            <FormItem className="hidden">
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>
                
                 <FormField
                  control={form.control}
                  name="principalName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Principal's Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Name for document signatures" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                 <FormField
                  control={form.control}
                  name="deanOfStudiesName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dean of Studies' Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Name for document signatures" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

              </div>

              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Settings'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
