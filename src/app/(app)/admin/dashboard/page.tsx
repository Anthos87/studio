'use client';
import { useEffect, useMemo, useState } from 'react';
import { collectionGroup, getDocs, query } from 'firebase/firestore';
import { useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { type QuizResult, type UserProfile } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

type EnrichedQuizResult = QuizResult & { user?: UserProfile };

export default function AdminDashboardPage() {
  const [results, setResults] = useState<EnrichedQuizResult[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      const resultsQuery = query(collectionGroup(firestore, 'quizResults'));
      const usersQuery = query(collectionGroup(firestore, 'users'));

      try {
        const [resultsSnapshot, usersSnapshot] = await Promise.all([
          getDocs(resultsQuery),
          getDocs(usersQuery),
        ]);

        const usersMap = new Map<string, UserProfile>();
        usersSnapshot.forEach(doc => {
          usersMap.set(doc.id, { uid: doc.id, ...doc.data() } as UserProfile);
        });

        const enrichedResults = resultsSnapshot.docs.map(doc => {
          const result = { id: doc.id, ...doc.data() } as QuizResult;
          return {
            ...result,
            user: usersMap.get(result.userId),
          };
        });

        setResults(enrichedResults);
      } catch (error: any) {
        // We don't know which query failed, so we create a generic error for the collection group.
        // A more sophisticated implementation might try/catch them individually.
        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path: 'quizResults or users collection group', // General path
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Quiz ID</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={5}>
                      <Skeleton className="h-6 w-full" />
                    </TableCell>
                  </TableRow>
                ))
              ) : results.length > 0 ? (
                results.map(result => (
                  <TableRow key={result.id}>
                    <TableCell>{result.user?.displayName || 'N/A'}</TableCell>
                    <TableCell>{result.user?.email || 'N/A'}</TableCell>
                    <TableCell>{result.quizId}</TableCell>
                    <TableCell>{result.score.toFixed(0)}%</TableCell>
                    <TableCell>
                      {result.completedAt.toDate().toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    No quiz results found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
