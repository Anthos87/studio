'use client';

import { useEffect } from 'react';
import { useRouter }from 'next/navigation';
import { useUser, useDoc, useMemoFirebase } from '@/firebase';
import { LoadingScreen } from '@/components/shared/loading-screen';
import { AppShell } from '@/components/layout/app-shell';
import { doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import type { UserProfile } from '@/lib/types';
import { AdminShell } from '@/components/layout/admin-shell';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const userProfileRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc<UserProfile>(userProfileRef);

  useEffect(() => {
    if (!isUserLoading && !isProfileLoading) {
      if (!user) {
        router.replace('/login');
      } else if (userProfile?.role !== 'admin') {
        router.replace('/dashboard');
      }
    }
  }, [user, userProfile, isUserLoading, isProfileLoading, router]);

  if (isUserLoading || isProfileLoading || userProfile?.role !== 'admin') {
    return <LoadingScreen />;
  }

  return <AdminShell>{children}</AdminShell>;
}
