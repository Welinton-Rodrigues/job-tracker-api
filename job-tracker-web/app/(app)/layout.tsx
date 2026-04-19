'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/auth';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <Link href="/dashboard" className="text-xl font-bold text-blue-400">
          Job Tracker
        </Link>
        <div className="flex items-center gap-6">
          <Link href="/jobs/new" className="text-sm text-gray-400 hover:text-white transition-colors">
            + Nova Vaga
          </Link>
          <Link href="/resumes/new" className="text-sm text-gray-400 hover:text-white transition-colors">
            + Currículo
          </Link>
          <span className="text-sm text-gray-500">{user.email}</span>
          <button onClick={logout} className="text-sm text-gray-400 hover:text-red-400 transition-colors">
            Sair
          </button>
        </div>
      </nav>
      <main className="flex-1 px-6 py-8 max-w-5xl mx-auto w-full">{children}</main>
    </div>
  );
}
