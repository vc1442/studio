'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Lock, Bot, KeyRound, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { signInWithEmailAndPassword, sendPasswordResetEmail, User } from 'firebase/auth';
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

export default function DeveloperLoginPage() {
  const [email, setEmail] = useState('mallevalerym@gmail.com');
  const [password, setPassword] = useState('12340000ai');
  const [isLoading, setIsLoading] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [isPasscodeDialogOpen, setIsPasscodeDialogOpen] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [isVerifyingPasscode, setIsVerifyingPasscode] = useState(false);

  const router = useRouter();
  const { toast } = useToast();
  const { auth } = useFirebase();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      
      toast({
        title: "Authentication Successful",
        description: "Please enter the master passcode to proceed.",
      });

      setIsPasscodeDialogOpen(true);

    } catch (error: any) {
      console.error("Developer login failed:", error);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "Invalid developer credentials.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handlePasscodeSubmit = async () => {
    setIsVerifyingPasscode(true);
    if (passcode === '@1414') {
        toast({
            title: "Access Granted",
            description: "Redirecting to the developer dashboard...",
        });
        setIsPasscodeDialogOpen(false);
        router.push(`/developer`);
    } else {
         toast({
            variant: "destructive",
            title: "Passcode Invalid",
            description: "The master passcode is incorrect.",
        });
    }
    setIsVerifyingPasscode(false);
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
        description: 'Check your inbox for instructions to reset your password.',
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
    <>
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="mx-auto w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-black text-slate-800 mb-2">Developer Portal</h1>
            <p className="text-slate-500 mb-8">Platform administration & oversight.</p>

            <form onSubmit={handleLogin} className="space-y-6 text-left">
              <div className="space-y-2">
                <Label htmlFor="email">Developer Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input id="email" type="email" placeholder="dev@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="pl-9" />
                </div>
              </div>

              <div className="space-y-2">
                 <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="link" type="button" className="px-0 h-auto text-xs text-brand-600">Forgot Password?</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Reset Password</DialogTitle>
                        <DialogDescription>Enter your email address to receive a password reset link.</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="reset-email">Email</Label>
                          <Input
                            id="reset-email"
                            type="email"
                            placeholder="dev@example.com"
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
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required className="pl-9" />
                </div>
              </div>

              <Button type="submit" className="w-full text-lg py-5 font-bold bg-slate-800 hover:bg-slate-900" disabled={isLoading}>
                {isLoading ? 'Authenticating...' : 'Access Dashboard'}
              </Button>
              <Button type="button" variant="ghost" className="w-full text-slate-600" onClick={() => router.push('/')}>
                  <Home className="mr-2 h-4 w-4" />
                  Back to Home
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
      
      <Dialog open={isPasscodeDialogOpen} onOpenChange={setIsPasscodeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Master Passcode Required</DialogTitle>
            <DialogDescription>Enter the authority code to access global administrative controls.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4">
             <Label htmlFor="passcode">Authority Code</Label>
             <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                    id="passcode"
                    type="password"
                    placeholder="@1414"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="pl-9"
                />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPasscodeDialogOpen(false)}>Cancel</Button>
            <Button onClick={handlePasscodeSubmit} disabled={isVerifyingPasscode}>
              {isVerifyingPasscode ? 'Verifying...' : 'Grant Access'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
