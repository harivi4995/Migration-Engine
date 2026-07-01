'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useUser } from '@/firebase';

export function ClientAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    const isLoginPage = pathname === '/login';

    if (!user && !isLoginPage) {
      router.push('/login');
    } else if (user && isLoginPage) {
      router.push('/');
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Authenticating...</p>
        </div>
      </div>
    );
  }

  const isLoginPage = pathname === '/login';
  if (!user && !isLoginPage) {
    return <div className="min-h-screen bg-slate-950" />;
  }
  if (user && isLoginPage) {
    return <div className="min-h-screen bg-slate-950" />;
  }

  return <>{children}</>;
}
