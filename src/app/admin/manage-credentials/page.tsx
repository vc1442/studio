'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { RefreshCw } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

const formSchema = z.object({
  fullName: z.string().min(2, { message: "Full name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  phoneNumber: z.string().min(9, { message: "Phone number seems too short." }),
  password: z.string().min(8, { message: "Password must be at least 8 characters." }),
});

export default function ManageCredentialsPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const searchParams = useSearchParams();
  const schoolAlias = searchParams.get('school');
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      password: '',
    },
  });

  const generatePassword = () => {
    const fullName = form.getValues('fullName');
    const phoneNumber = form.getValues('phoneNumber');
    if (schoolAlias && fullName && phoneNumber && phoneNumber.length >= 2) {
      const aliasPart = schoolAlias.substring(0, 3);
      const phonePart = phoneNumber.slice(-2);
      const namePart = fullName.substring(0, 2);
      const generatedPass = `${aliasPart}${phonePart}${namePart}`.toLowerCase();
      form.setValue('password', generatedPass);
    } else {
      toast({
        variant: 'destructive',
        title: 'Cannot Generate Password',
        description: 'Please provide school alias, full name, and phone number first.',
      });
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    // TODO: Implement Firebase createUserWithEmailAndPassword and Firestore doc creation
    console.log(values);

    toast({
      title: 'Teacher Account Created',
      description: `An account for ${values.fullName} has been successfully created.`,
    });

    // In a real implementation:
    // try {
    //   const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
    //   const user = userCredential.user;
    //   // Then create UserProfile and TeacherSubjectAssignment docs in Firestore
    //   form.reset();
    // } catch (error) {
    //   // Handle error
    // }

    setIsLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage Credentials</h1>
        <p className="text-muted-foreground">Create and manage teacher and parent accounts.</p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Create New Teacher Account</CardTitle>
          <CardDescription>
            Use this form to create a new teacher account. An initial password can be generated based on their details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Jane Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input placeholder="teacher@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="+237 6XX XXX XXX" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Initial Password</FormLabel>
                      <div className="flex items-center gap-2">
                         <FormControl>
                          <Input type="text" placeholder="8+ characters" {...field} />
                        </FormControl>
                        <Button type="button" variant="outline" size="icon" onClick={generatePassword} aria-label="Generate Password">
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator />
              
              {/* TODO: Add subject assignment UI here */}
              <div>
                <h3 className="text-md font-medium mb-2">Subject Assignment</h3>
                <p className="text-sm text-muted-foreground">Subject assignment UI will be implemented here.</p>
              </div>

              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Creating Account...' : 'Create Teacher Account'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
