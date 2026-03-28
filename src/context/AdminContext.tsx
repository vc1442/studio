'use client';
import { createContext, useContext, ReactNode } from 'react';
import type { School } from '@/lib/types';

interface AdminContextType {
  school: School | null;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider = ({ children, school }: { children: ReactNode; school: School | null }) => {
  return (
    <AdminContext.Provider value={{ school }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = (): AdminContextType => {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
