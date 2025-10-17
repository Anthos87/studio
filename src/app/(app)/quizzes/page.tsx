'use client';

import { useState, useEffect, useCallback } from 'react';
import { collection, onSnapshot, query, addDoc, serverTimestamp } from 'firebase/firestore';
import { BrainCircuit, LoaderCircle } from 'lucide-react';
import Link from 'next/link';

import { useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Quiz } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { placeholderQuizzes } from '@/lib/placeholder-data';
import { useToast } from '@/hooks/use-toast';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';


export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();
  const { toast } = useToast();

  const fetchQuizzes = useCallback(() => {
    setLoading(true);
    const quizzesCollection = collection(firestore, 'quizzes');
    const q = query(quizzesCollection);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const quizzesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Quiz));
      setQuizzes(quizzesData);
      setLoading(false);
    }, (error) => {
      const contextualError = new FirestorePermissionError({
        operation: 'list',
        path: quizzesCollection.path,
      });
      errorEmitter.emit('permission-error', contextualError);
      setLoading(false);
    });
    return unsubscribe;
  }, [firestore]);

  useEffect(() => {
    const unsubscribe = fetchQuizzes();
    return () => unsubscribe?.();
  }, [fetchQuizzes]);
  
  const seedData = async () => {
    const quizzesCollection = collection(firestore, 'quizzes');
    for (const quiz of placeholderQuizzes) {
      addDocumentNonBlocking(quizzesCollection, quiz);
    }
    toast({
        title: 'Success',
        description: 'Placeholder quizzes are being added.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">
            Knowledge Quizzes
          </h2>
          <p className="text-muted-foreground">
            Test your skills and solidify your learning.
          </p>
        </div>
         {quizzes.length === 0 && !loading && (
            <Button onClick={seedData}>Seed Placeholder Quizzes</Button>
          )}
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : quizzes.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <Card key={quiz.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <BrainCircuit className="h-6 w-6 text-primary" />
                  {quiz.title}
                </CardTitle>
                <CardDescription>
                  A quiz about <Badge variant="secondary">{quiz.technology}</Badge>
                </CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto">
                <Button asChild className="w-full">
                  <Link href={`/quizzes/${quiz.id}`}>Start Quiz</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <h3 className="text-xl font-semibold">No Quizzes Found</h3>
          <p className="text-muted-foreground mt-2">Click the button above to add some placeholder quizzes.</p>
        </div>
      )}
    </div>
  );
}
