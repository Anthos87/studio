'use client';

import { useState, useEffect, useCallback } from 'react';
import { collection, onSnapshot, query, doc } from 'firebase/firestore';
import { PlusCircle, Trash2, Tags } from 'lucide-react';
import Link from 'next/link';

import { useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Category } from '@/lib/types';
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


export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();
  const { toast } = useToast();

  const fetchCategories = useCallback(() => {
    setLoading(true);
    const categoriesCollection = collection(firestore, 'categories');
    const q = query(categoriesCollection);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const categoriesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
      setCategories(categoriesData);
      setLoading(false);
    }, (error) => {
      const contextualError = new FirestorePermissionError({
        operation: 'list',
        path: categoriesCollection.path,
      });
      errorEmitter.emit('permission-error', contextualError);
      setLoading(false);
    });
    return unsubscribe;
  }, [firestore]);

  useEffect(() => {
    const unsubscribe = fetchCategories();
    return () => unsubscribe?.();
  }, [fetchCategories]);
  
  const handleDelete = async (categoryId: string) => {
    const categoryDoc = doc(firestore, 'categories', categoryId);
    deleteDocumentNonBlocking(categoryDoc)
    toast({
        title: 'Category Deleted',
        description: 'The category has been successfully deleted.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">
            Manage Categories
          </h2>
          <p className="text-muted-foreground">
            Create and delete categories for quizzes and resources.
          </p>
        </div>
        <Button asChild>
            <Link href="/admin/categories/new">
                <PlusCircle className="h-4 w-4 mr-2" />
                New Category
            </Link>
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      ) : categories.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Card key={category.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <Tags className="h-5 w-5 text-primary" />
                  {category.name}
                </CardTitle>
                 <CardDescription>{category.description}</CardDescription>
              </CardHeader>
               <CardContent className="flex-grow">
                <Badge variant={category.type === 'quiz' ? 'default' : 'secondary'} className="capitalize">{category.type}</Badge>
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
                        This action cannot be undone. This will permanently delete the category. Make sure no quizzes or resources are using it.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(category.id)}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <h3 className="text-xl font-semibold">No Categories Found</h3>
          <p className="text-muted-foreground mt-2">Click the "New Category" button to create your first one.</p>
        </div>
      )}
    </div>
  );
}
