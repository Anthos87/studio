'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, onSnapshot } from 'firebase/firestore';
import { LoaderCircle, CheckCircle, XCircle, Award, Target, MessageSquareQuote } from 'lucide-react';
import Link from 'next/link';

import { useFirestore, useUser, errorEmitter, FirestorePermissionError } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { type Quiz, type QuizResult, type QuizQuestion } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

type EnrichedQuizResult = QuizResult & {
  quizTitle: string;
  technology: string;
  questions: QuizQuestion[];
};

export default function ResultPage() {
  const { resultId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [result, setResult] = useState<EnrichedQuizResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!resultId || !user) return;

    setLoading(true);
    const resultDocRef = doc(firestore, `users/${user.uid}/quizResults`, resultId as string);

    const unsubscribe = onSnapshot(resultDocRef, async (resultSnap) => {
      if (resultSnap.exists()) {
        const resultData = { id: resultSnap.id, ...resultSnap.data() } as QuizResult;
        
        // Now fetch the related quiz data
        const quizDocRef = doc(firestore, 'quizzes', resultData.quizId);
        const quizSnap = await onSnapshot(quizDocRef, (quizDoc) => {
            if (quizDoc.exists()) {
                const quizData = quizDoc.data() as Quiz;
                setResult({ 
                    ...resultData, 
                    quizTitle: quizData.title,
                    technology: quizData.technology,
                    questions: quizData.questions 
                });
            } else {
                 toast({ variant: 'destructive', title: 'Error fetching quiz details.' });
            }
             setLoading(false);
        }, (error) => {
             const contextualError = new FirestorePermissionError({
                operation: 'get',
                path: quizDocRef.path,
            });
            errorEmitter.emit('permission-error', contextualError);
            setLoading(false);
        });

      } else {
        toast({ variant: 'destructive', title: 'Result not found.' });
        router.push('/quizzes');
        setLoading(false);
      }
    }, (error) => {
        const contextualError = new FirestorePermissionError({
            operation: 'get',
            path: resultDocRef.path,
        });
        errorEmitter.emit('permission-error', contextualError);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [resultId, user, firestore, router, toast]);

  if (loading || !result) {
    return <ResultSkeleton />;
  }
  
  const getMotivationalMessage = (score: number) => {
    if (score >= 90) return "Excellent work! You've mastered this topic.";
    if (score >= 70) return "Great job! You have a solid understanding.";
    if (score >= 50) return "Good effort! A little more practice will make perfect.";
    return "Keep practicing! Every attempt is a step forward.";
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="text-center">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">Quiz Results: {result.quizTitle}</CardTitle>
          <CardDescription>{getMotivationalMessage(result.score)}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-3">
            <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-muted/50">
                <Award className="h-10 w-10 text-primary mb-2" />
                <p className="text-3xl font-bold">{result.score.toFixed(0)}%</p>
                <p className="text-sm text-muted-foreground">Your Score</p>
            </div>
             <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-muted/50">
                <CheckCircle className="h-10 w-10 text-green-500 mb-2" />
                <p className="text-3xl font-bold">{result.correctAnswers}</p>
                <p className="text-sm text-muted-foreground">Correct</p>
            </div>
             <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-muted/50">
                <Target className="h-10 w-10 text-slate-500 mb-2" />
                <p className="text-3xl font-bold">{result.totalQuestions}</p>
                <p className="text-sm text-muted-foreground">Total Questions</p>
            </div>
        </CardContent>
        <CardFooter className="justify-center">
            <Button asChild>
                <Link href="/quizzes">Take Another Quiz</Link>
            </Button>
        </CardFooter>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle className="font-headline">Review Your Answers</CardTitle>
        </CardHeader>
        <CardContent>
            <Accordion type="single" collapsible className="w-full">
                {result.questions.map((question, index) => {
                    const userAnswer = result.answers[index];
                    const isCorrect = userAnswer === question.correctAnswer;
                    return (
                        <AccordionItem key={index} value={`item-${index}`}>
                            <AccordionTrigger className={cn("hover:no-underline", isCorrect ? 'text-green-600' : 'text-red-600')}>
                                <div className="flex items-center gap-3">
                                    {isCorrect ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                                    <span className="text-left flex-1">Question {index + 1}</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="space-y-4 pt-4">
                                <p className="font-semibold">{question.question}</p>
                                <div className="space-y-2">
                                    {question.options.map((option, optionIndex) => {
                                        const isUserAnswer = userAnswer === optionIndex;
                                        const isCorrectAnswer = question.correctAnswer === optionIndex;

                                        return (
                                            <div key={optionIndex} className={cn(
                                                "p-3 rounded-md border text-sm",
                                                isCorrectAnswer && "bg-green-100 border-green-300 dark:bg-green-900/50 dark:border-green-700",
                                                isUserAnswer && !isCorrectAnswer && "bg-red-100 border-red-300 dark:bg-red-900/50 dark:border-red-700"
                                            )}>
                                                {option}
                                            </div>
                                        )
                                    })}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    )
                })}
            </Accordion>
        </CardContent>
      </Card>

    </div>
  );
}


function ResultSkeleton() {
    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader className="items-center">
                    <Skeleton className="h-8 w-1/2 mb-2" />
                    <Skeleton className="h-5 w-3/4" />
                </CardHeader>
                <CardContent className="grid gap-6 sm:grid-cols-3">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                </CardContent>
                 <CardFooter className="justify-center">
                    <Skeleton className="h-10 w-40" />
                </CardFooter>
            </Card>
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-1/3" />
                </CardHeader>
                <CardContent className="space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </CardContent>
            </Card>
        </div>
    )
}
