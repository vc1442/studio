'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Lock, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useFirebase } from '@/firebase';

export default function DeveloperLoginPage() {
  const [email, setEmail] = useState('mallevalerym@gmail.com');
  const [password, setPassword] = useState('12340000ai');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { auth } = useFirebase();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      
      toast({
        title: "Developer Login Successful",
        description: "Redirecting to the developer dashboard...",
      });

      router.push(`/developer`);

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

  return (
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
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required className="pl-9" />
              </div>
            </div>

            <Button type="submit" className="w-full text-lg py-5 font-bold bg-slate-800 hover:bg-slate-900" disabled={isLoading}>
              {isLoading ? 'Authenticating...' : 'Access Dashboard'}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
