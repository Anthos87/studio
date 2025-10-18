'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  collection,
  serverTimestamp,
  query,
  onSnapshot,
} from 'firebase/firestore';
import { LoaderCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { Category } from '@/lib/types';

const resourceSchema = z.object({
  title: z.string().min(1, { message: 'Title is required.' }),
  url: z.string().url({ message: 'Please enter a valid URL.' }),
  categoryId: z.string().min(1, { message: 'Category is required.' }),
  type: z.enum(['video', 'article', 'document', 'link'], { required_error: 'Type is required.'}),
});

type ResourceFormData = z.infer<typeof resourceSchema>;

export default function NewResourcePage() {
  const [isSaving, setIsSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const { toast } = useToast();
  const firestore = useFirestore();
  const router = useRouter();

  const form = useForm<ResourceFormData>({
    resolver: zodResolver(resourceSchema),
    defaultValues: {
      title: '',
      url: '',
      categoryId: '',
      type: 'link',
    },
  });

  useEffect(() => {
    const categoriesCollection = collection(firestore, 'categories');
    const q = query(categoriesCollection);
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const categoriesData = snapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() } as Category))
            .filter(cat => cat.type === 'resource');
        setCategories(categoriesData);
    });
    return () => unsubscribe();
  }, [firestore]);

  const onSubmit = async (values: ResourceFormData) => {
    setIsSaving(true);
    const newResource = {
        ...values,
        createdAt: serverTimestamp()
    }

    try {
        const resourcesCollection = collection(firestore, 'resources');
        await addDocumentNonBlocking(resourcesCollection, newResource);
        toast({ title: 'Resource Created!', description: 'The new resource has been saved.' });
        router.push('/admin/resources');
    } catch(e) {
        toast({
            variant: 'destructive',
            title: 'Error creating resource',
            description: 'There was a problem saving the resource.'
        });
    } finally {
        setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
        <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold font-headline tracking-tight">Create New Resource</h2>
                    <p className="text-muted-foreground">Fill out the form to add a new learning resource.</p>
                </div>
                <Button type="submit" disabled={isSaving}>
                    {isSaving && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                    Save Resource
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Resource Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Ultimate Guide to React" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="url"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>URL</FormLabel>
                            <FormControl>
                                <Input placeholder="https://example.com/guide" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="grid grid-cols-2 gap-6">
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
                         <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Type</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a type" />
                                        </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="article">Article</SelectItem>
                                            <SelectItem value="video">Video</SelectItem>
                                            <SelectItem value="document">Document</SelectItem>
                                            <SelectItem value="link">Link</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </CardContent>
            </Card>
        </form>
        </Form>
    </div>
  );
}
