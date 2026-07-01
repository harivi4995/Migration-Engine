
'use client';

import { useEffect, useState } from 'react';

export function useUser() {
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleAuthChange = () => {
      const email = typeof window !== 'undefined' ? sessionStorage.getItem('mock_user_email') : null;
      if (email) {
        setUser({ email } as any);
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    handleAuthChange();

    if (typeof window !== 'undefined') {
      window.addEventListener('mock-auth-changed', handleAuthChange);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('mock-auth-changed', handleAuthChange);
      }
    };
  }, []);

  return { user, loading };
}

