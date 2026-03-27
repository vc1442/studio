'use client';

import { useSearchParams } from 'next/navigation';

export default function AdminDashboard() {
  const searchParams = useSearchParams();
  const schoolAlias = searchParams.get('school');

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      <p>Welcome, administrator of {schoolAlias?.toUpperCase()}.</p>
    </div>
  );
}
