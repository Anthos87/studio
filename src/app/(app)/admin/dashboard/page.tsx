'use client';
import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { FirestorePermissionError, errorEmitter } from '@/firebase';
import { BrainCircuit, BookCopy } from 'lucide-react';

export default function AdminDashboardPage() {
  const [quizCount, setQuizCount] = useState(0);
  const [resourceCount, setResourceCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      if (!firestore) return;
      
      try {
        const quizzesCollection = collection(firestore, 'quizzes');
        const resourcesCollection = collection(firestore, 'resources');

        const [quizzesSnapshot, resourcesSnapshot] = await Promise.all([
            getDocs(quizzesCollection),
            getDocs(resourcesCollection)
        ]);
        
        setQuizCount(quizzesSnapshot.size);
        setResourceCount(resourcesSnapshot.size);

      } catch (error: any) {
        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path: 'quizzes or resources',
        });
        errorEmitter.emit('permission-error', contextualError);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [firestore]);


  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold font-headline tracking-tight">
          Admin Dashboard
        </h2>
        <p className="text-muted-foreground">
          Overview of the application content.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Quizzes</CardTitle>
            <BrainCircuit className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{loading ? <Skeleton className="h-10 w-24" /> : quizCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Resources</CardTitle>
            <BookCopy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{loading ? <Skeleton className="h-10 w-24" /> : resourceCount}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
