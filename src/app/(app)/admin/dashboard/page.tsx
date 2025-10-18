'use client';
import { useEffect, useMemo, useState } from 'react';
import { collectionGroup, getDocs, query } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { type QuizResult } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { FirestorePermissionError, errorEmitter } from '@/firebase';

export default function AdminDashboardPage() {
  const [results, setResults] = useState<QuizResult[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      if (!firestore) return;
      
      try {
        // Fetch all quiz results from the collection group
        const resultsQuery = query(collectionGroup(firestore, 'quizResults'));
        const resultsSnapshot = await getDocs(resultsQuery);
        const resultsData = resultsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as QuizResult));
        
        setResults(resultsData);

      } catch (error: any) {
        // This will catch the permission error for the collection group query
        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path: 'quizResults collection group',
        });
        errorEmitter.emit('permission-error', contextualError);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [firestore]);

  const stats = useMemo(() => {
    if (results.length === 0)
      return { average: 0, highest: 0, lowest: 0 };
    const scores = results.map(r => r.score);
    const average = scores.reduce((a, b) => a + b, 0) / scores.length;
    const highest = Math.max(...scores);
    const lowest = Math.min(...scores);
    return {
      average: parseFloat(average.toFixed(1)),
      highest: highest,
      lowest: lowest,
    };
  }, [results]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold font-headline tracking-tight">
          Admin Dashboard
        </h2>
        <p className="text-muted-foreground">
          View quiz results across all users.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Average Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{loading ? <Skeleton className="h-10 w-24" /> : `${stats.average}%`}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Highest Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{loading ? <Skeleton className="h-10 w-24" /> : `${stats.highest}%`}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Lowest Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{loading ? <Skeleton className="h-10 w-24" /> : `${stats.lowest}%`}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Quiz Results</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="text-center py-16 border-2 border-dashed rounded-lg">
                <h3 className="text-xl font-semibold">Funzionalità Disabilitata</h3>
                <p className="text-muted-foreground mt-2">La visualizzazione dei risultati dei singoli utenti è stata disabilitata.</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
