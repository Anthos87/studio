'use client';

import { useState, useEffect, useCallback } from 'react';
import { collection, onSnapshot, query, doc } from 'firebase/firestore';
import { BrainCircuit, LoaderCircle, PlusCircle, Trash2 } from 'lucide-react';
import Link from 'next/link';

import { useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Quiz } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';


export default function AdminQuizzesPage() {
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
  
  const handleDelete = async (quizId: string) => {
    const quizDoc = doc(firestore, 'quizzes', quizId);
    deleteDocumentNonBlocking(quizDoc)
    toast({
        title: 'Quiz Deleted',
        description: 'The quiz has been successfully deleted.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">
            Manage Quizzes
          </h2>
          <p className="text-muted-foreground">
            Create, edit, and delete knowledge quizzes.
          </p>
        </div>
        <Button asChild>
            <Link href="/admin/quizzes/new">
                <PlusCircle className="h-4 w-4 mr-2" />
                New Quiz
            </Link>
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-52 w-full" />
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
               <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground">{quiz.questions.length} questions</p>
              </CardContent>
              <CardFooter className="gap-2 justify-end">
                 <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the quiz
                        and all associated results.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(quiz.id)}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/quizzes/${quiz.id}`}>View Quiz</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <h3 className="text-xl font-semibold">No Quizzes Found</h3>
          <p className="text-muted-foreground mt-2">Click the "New Quiz" button to create your first quiz.</p>
        </div>
      )}
    </div>
  );
}
