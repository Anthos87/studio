'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, onSnapshot, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { LoaderCircle, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

import { useFirestore, useUser, errorEmitter, FirestorePermissionError } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import type { Quiz, QuizQuestion } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';


export default function QuizPage() {
  const { quizId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!quizId) return;
    setLoading(true);
    const quizDocRef = doc(firestore, 'quizzes', quizId as string);

    const unsubscribe = onSnapshot(quizDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const quizData = { id: docSnap.id, ...docSnap.data() } as Quiz;
        setQuiz(quizData);
        setSelectedAnswers(Array(quizData.questions.length).fill(null));
      } else {
        toast({
          variant: 'destructive',
          title: 'Quiz not found',
        });
        router.push('/quizzes');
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

    return () => unsubscribe();
  }, [quizId, firestore, router, toast]);

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNext = () => {
    if (quiz && currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };
  
  const handleSubmit = async () => {
    if (!quiz || !user) return;

    const unansweredQuestions = selectedAnswers.filter(a => a === null).length;
    if (unansweredQuestions > 0) {
        toast({
            variant: 'destructive',
            title: 'Incomplete Quiz',
            description: `Please answer all ${quiz.questions.length} questions before submitting.`,
        });
        return;
    }

    setIsSubmitting(true);
    let score = 0;
    quiz.questions.forEach((q, i) => {
      if (q.correctAnswer === selectedAnswers[i]) {
        score++;
      }
    });
    
    const scorePercentage = (score / quiz.questions.length) * 100;

    const result = {
      userId: user.uid,
      quizId: quiz.id,
      score: scorePercentage,
      completedAt: serverTimestamp(),
      answers: selectedAnswers,
      totalQuestions: quiz.questions.length,
      correctAnswers: score,
    };
    
    const resultsCollection = collection(firestore, `users/${user.uid}/quizResults`);
    const docRef = await addDocumentNonBlocking(resultsCollection, result);

    toast({
      title: 'Quiz Submitted!',
      description: 'Calculating your results...',
    });
    router.push(`/quizzes/results/${docRef?.id}`);
    setIsSubmitting(false);
  };


  if (loading || !quiz) {
    return <QuizSkeleton />;
  }

  const currentQuestion: QuizQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto">
        <Link href="/quizzes" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Quizzes
        </Link>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">{quiz.title}</CardTitle>
          <CardDescription>Question {currentQuestionIndex + 1} of {quiz.questions.length}</CardDescription>
          <Progress value={progress} className="w-full mt-2" />
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="font-semibold text-lg">{currentQuestion.question}</p>
          <RadioGroup
            value={selectedAnswers[currentQuestionIndex]?.toString()}
            onValueChange={(value) => handleAnswerSelect(parseInt(value))}
            className="space-y-3"
          >
            {currentQuestion.options.map((option, index) => (
              <Label
                key={index}
                className={cn(
                  "flex items-center gap-4 rounded-md border p-4 cursor-pointer hover:bg-accent/50",
                  selectedAnswers[currentQuestionIndex] === index && "bg-accent border-primary"
                )}
              >
                <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                <span>{option}</span>
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={handlePrev} disabled={currentQuestionIndex === 0}>
            Previous
          </Button>
          {currentQuestionIndex < quiz.questions.length - 1 ? (
            <Button onClick={handleNext}>
              Next
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting && <LoaderCircle className="animate-spin mr-2"/>}
              Submit Quiz
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}


function QuizSkeleton() {
    return (
        <div className="max-w-2xl mx-auto">
            <Skeleton className="h-6 w-32 mb-4" />
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/4 mb-2" />
                    <Skeleton className="h-4 w-full" />
                </CardHeader>
                <CardContent className="space-y-6">
                    <Skeleton className="h-6 w-full" />
                    <div className="space-y-3">
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                    </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                    <Skeleton className="h-10 w-24" />
                    <Skeleton className="h-10 w-24" />
                </CardFooter>
            </Card>
        </div>
    )
}
