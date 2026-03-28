'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Lock, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useFirebase } from '@/firebase';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const params = useParams();
  const schoolAlias = params.schoolAlias as string;
  const { toast } = useToast();
  const { auth, firestore } = useFirebase();

  const [resetEmail, setResetEmail] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Step 1: Authenticate the user with email and password
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Step 2: Verify the user is an admin for THIS school
      const adminRoleRef = doc(firestore, 'roles_admin', user.uid);
      const adminRoleDoc = await getDoc(adminRoleRef);

      if (adminRoleDoc.exists() && adminRoleDoc.data().schoolAlias === schoolAlias) {
        // Step 3: Success! Redirect to the admin dashboard for this school.
        toast({
          title: "Login Successful",
          description: "Redirecting to your dashboard...",
        });
        window.location.href = `/admin?school=${schoolAlias}`;
      } else {
        // Step 4: Role mismatch. Sign out and show an error.
        await signOut(auth);
        throw new Error("This account is not authorized for this school's admin portal.");
      }

    } catch (error: any) {
      console.error("Login failed:", error);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message || "Invalid credentials or not authorized for this school.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!resetEmail) {
      toast({ variant: 'destructive', title: 'Email is required.' });
      return;
    }
    setIsResetting(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      toast({
        title: 'Password Reset Email Sent',
        description: 'Check your email inbox for instructions to reset your password.',
      });
      setIsResetDialogOpen(false);
    } catch (error: any) {
      console.error("Password reset failed:", error);
      toast({
        variant: 'destructive',
        title: 'Password Reset Failed',
        description: error.message,
      });
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <h1 className="text-3xl font-black text-slate-800 mb-2">Admin Portal</h1>
            <p className="text-slate-500 mb-8">Sign in to manage <span className="font-bold text-brand-600">{schoolAlias.toUpperCase()}</span></p>

            <form onSubmit={handleLogin} className="space-y-6 text-left">
              <div className="space-y-2">
                <Label htmlFor="email">Admin Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input id="email" type="email" placeholder="admin@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="pl-9" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                   <DialogTrigger asChild>
                    <Button variant="link" type="button" className="px-0 h-auto text-xs text-brand-600">Forgot Password?</Button>
                  </DialogTrigger>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required className="pl-9" />
                </div>
              </div>

              <Button type="submit" className="w-full text-lg py-5 font-bold" disabled={isLoading}>
                {isLoading ? 'Signing In...' : 'Sign In'}
              </Button>
              <Button type="button" variant="ghost" className="w-full mt-2" onClick={() => router.push('/')}>
                  <Home className="mr-2 h-4 w-4" />
                  Back to Home
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reset Password</DialogTitle>
          <DialogDescription>Enter your login email address to receive a password reset link.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
           <div className="space-y-2">
            <Label htmlFor="reset-email-admin">Login Email</Label>
            <Input
              id="reset-email-admin"
              type="email"
              placeholder="your-login-email@example.com"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsResetDialogOpen(false)}>Cancel</Button>
          <Button onClick={handlePasswordReset} disabled={isResetting}>
            {isResetting ? 'Sending...' : 'Send Reset Link'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
