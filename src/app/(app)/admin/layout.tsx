'use client';

import { useEffect, useState } from 'react';
import { useRouter }from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { LoadingScreen } from '@/components/shared/loading-screen';
import { AdminShell } from '@/components/layout/admin-shell';
import { doc, getDoc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (isUserLoading) return;

      if (user) {
        try {
          const userDocRef = doc(firestore, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);
           if (userDocSnap.exists()) {
            const userProfile = userDocSnap.data() as UserProfile;
            const isAdminClaim = userProfile.role === 'admin';
            setIsAdmin(isAdminClaim);
            if (!isAdminClaim) {
                router.replace('/dashboard');
            }
          } else {
            setIsAdmin(false);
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
  }, [user, isUserLoading, router, firestore]);

  if (isUserLoading || isAdmin === null) {
    return <LoadingScreen />;
  }
  
  if (!isAdmin) {
     return <LoadingScreen />;
  }

  return <AdminShell>{children}</AdminShell>;
}
