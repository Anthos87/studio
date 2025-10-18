'use client';

import { useEffect, useState } from 'react';
import { useRouter }from 'next/navigation';
import { useUser } from '@/firebase';
import { LoadingScreen } from '@/components/shared/loading-screen';
import { AdminShell } from '@/components/layout/admin-shell';
import { getIdTokenResult } from 'firebase/auth';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (isUserLoading) return; // Wait until user state is resolved

      if (user) {
        try {
          const idTokenResult = await getIdTokenResult(user, true); // Force refresh
          const isAdminClaim = !!idTokenResult.claims.admin;
          setIsAdmin(isAdminClaim);
          if (!isAdminClaim) {
            router.replace('/dashboard');
          }
        } catch (error) {
          console.error("Error fetching user claims:", error);
          setIsAdmin(false);
          router.replace('/dashboard');
        }
      } else {
        router.replace('/login');
      }
    };
    checkAdminStatus();
  }, [user, isUserLoading, router]);

  if (isUserLoading || isAdmin === null) {
    return <LoadingScreen />;
  }
  
  if (!isAdmin) {
     // Still show loading while redirecting to avoid flashing content
     return <LoadingScreen />;
  }

  return <AdminShell>{children}</AdminShell>;
}
