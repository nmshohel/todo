'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { FullScreenLoader } from '@/components/ui/full-screen-loader';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return <FullScreenLoader message="Checking authentication…" />;
  }

  // Prevent flash of login screen while redirecting
  if (isAuthenticated) {
    return <FullScreenLoader message="Redirecting to dashboard…" />;
  }

  return <>{children}</>;
}
