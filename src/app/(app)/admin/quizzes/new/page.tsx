'use client';

import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  collection,
  onSnapshot,
  query
} from 'firebase/firestore';
import { LoaderCircle, PlusCircle, Sparkles, Trash2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { generateQuiz } from '@/ai/flows/generate-quiz-flow';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Category } from '@/lib/types';

const questionSchema = z.object({
  question: z.string().min(1, "Question cannot be empty."),
  options: z.array(z.string().min(1, "Option cannot be empty.")).length(4, "There must be 4 options."),
  correctAnswer: z.coerce.number().min(0).max(3),
});

const quizSchema = z.object({
  title: z.string().min(1, { message: 'Title is required.' }),
  technology: z.string().min(1, { message: 'Technology is required.' }),
  categoryId: z.string().min(1, { message: 'Category is required.'}),
  questions: z.array(questionSchema).min(1, "At least one question is required."),
});

type QuizFormData = z.infer<typeof quizSchema>;

export default function NewQuizPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const { toast } = useToast();
  const firestore = useFirestore();
  const router = useRouter();

  const form = useForm<QuizFormData>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: '',
      technology: '',
      questions: [],
    },
  });
  
  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: 'questions',
  });

  useEffect(() => {
    const categoriesCollection = collection(firestore, 'categories');
    const q = query(categoriesCollection);
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const categoriesData = snapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() } as Category))
            .filter(cat => cat.type === 'quiz');
        setCategories(categoriesData);
    });
    return () => unsubscribe();
  }, [firestore]);

  const handleGenerateQuiz = async () => {
    const technology = form.getValues('technology');
    if (!technology) {
      form.setError('technology', { message: 'Please enter a technology to generate a quiz.' });
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateQuiz({ technology, numQuestions: 10 });
      if (result) {
        form.setValue('title', result.title);
        form.setValue('technology', result.technology);
        replace(result.questions);
        form.clearErrors();
        toast({ title: 'Quiz Generated!', description: 'Review the quiz and save it.' });
      }
    } catch (error) {
      console.error('Failed to generate quiz:', error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: 'Could not generate a quiz at this time.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const onSubmit = async (values: QuizFormData) => {
    setIsSaving(true);
    try {
        const quizzesCollection = collection(firestore, 'quizzes');
        await addDocumentNonBlocking(quizzesCollection, values);
        toast({ title: 'Quiz Created!', description: 'The new quiz has been saved.' });
        router.push('/admin/quizzes');
    } catch(e) {
        toast({
            variant: 'destructive',
            title: 'Error creating quiz',
            description: 'There was a problem saving the quiz.'
        });
    } finally {
        setIsSaving(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="flex items-center justify-between">
            <div>
                 <h2 className="text-3xl font-bold font-headline tracking-tight">Create a New Quiz</h2>
                 <p className="text-muted-foreground">Fill out the form below or use AI to generate a quiz.</p>
            </div>
            <Button type="submit" disabled={isSaving || isGenerating}>
                {isSaving && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                Save Quiz
            </Button>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Quiz Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Quiz Title</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., React Fundamentals" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="technology"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Technology / Topic</FormLabel>
                             <div className="flex gap-2">
                                 <FormControl>
                                    <Input placeholder="e.g., React" {...field} />
                                </FormControl>
                                 <Button type="button" variant="outline" onClick={handleGenerateQuiz} disabled={isGenerating}>
                                    {isGenerating ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                                    <span className="ml-2 hidden sm:inline">Generate with AI</span>
                                </Button>
                             </div>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                 </div>
                 <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {categories.map(category => (
                                        <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Questions</CardTitle>
                <CardDescription>Add or generate questions for your quiz.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {fields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg relative space-y-4">
                         <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute top-2 right-2 h-6 w-6"
                            onClick={() => remove(index)}
                        >
                            <X className="h-4 w-4 text-destructive" />
                        </Button>

                        <FormField
                            control={form.control}
                            name={`questions.${index}.question`}
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Question {index + 1}</FormLabel>
                                <FormControl>
                                    <Input placeholder="What is React?" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        
                        <div className="space-y-2">
                            <Label>Options</Label>
                            <FormField
                                control={form.control}
                                name={`questions.${index}.correctAnswer`}
                                render={({ field: radioField }) => (
                                    <RadioGroup
                                        onValueChange={radioField.onChange}
                                        value={radioField.value?.toString()}
                                        className="space-y-2"
                                    >
                                        {Array.from({ length: 4 }).map((_, optionIndex) => (
                                             <FormField
                                                key={`${field.id}-option-${optionIndex}`}
                                                control={form.control}
                                                name={`questions.${index}.options.${optionIndex}`}
                                                render={({ field: inputField }) => (
                                                    <FormItem className="flex items-center gap-3 space-y-0">
                                                         <FormControl>
                                                             <RadioGroupItem value={optionIndex.toString()} />
                                                        </FormControl>
                                                        <FormControl>
                                                             <Input placeholder={`Option ${optionIndex + 1}`} {...inputField} className={cn(form.getValues(`questions.${index}.correctAnswer`) === optionIndex && "border-green-500")}/>
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        ))}
                                    </RadioGroup>
                                )}
                             />
                              <FormMessage>{form.formState.errors.questions?.[index]?.correctAnswer?.message}</FormMessage>
                              <FormMessage>{form.formState.errors.questions?.[index]?.options?.message}</FormMessage>
                        </div>
                    </div>
                ))}
                 <Button
                    type="button"
                    variant="outline"
                    onClick={() => append({ question: '', options: ['', '', '', ''], correctAnswer: 0 })}
                >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Question
                </Button>
                {form.formState.errors.questions?.root && (
                     <p className="text-sm font-medium text-destructive">{form.formState.errors.questions.root.message}</p>
                )}
            </CardContent>
        </Card>
      </form>
    </Form>
  );
}
