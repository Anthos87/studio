'use client';

import { useState, useEffect, useCallback } from 'react';
import { collection, onSnapshot, query, doc } from 'firebase/firestore';
import { PlusCircle, Trash2, BookCopy } from 'lucide-react';
import Link from 'next/link';

import { useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Resource } from '@/lib/types';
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


export default function AdminResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();
  const { toast } = useToast();

  const fetchResources = useCallback(() => {
    setLoading(true);
    const resourcesCollection = collection(firestore, 'resources');
    const q = query(resourcesCollection);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const resourcesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Resource));
      setResources(resourcesData);
      setLoading(false);
    }, (error) => {
      const contextualError = new FirestorePermissionError({
        operation: 'list',
        path: resourcesCollection.path,
      });
      errorEmitter.emit('permission-error', contextualError);
      setLoading(false);
    });
    return unsubscribe;
  }, [firestore]);

  useEffect(() => {
    const unsubscribe = fetchResources();
    return () => unsubscribe?.();
  }, [fetchResources]);
  
  const handleDelete = async (resourceId: string) => {
    const resourceDoc = doc(firestore, 'resources', resourceId);
    deleteDocumentNonBlocking(resourceDoc)
    toast({
        title: 'Resource Deleted',
        description: 'The resource has been successfully deleted.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">
            Manage Resources
          </h2>
          <p className="text-muted-foreground">
            Create, edit, and delete learning resources.
          </p>
        </div>
        <Button asChild>
            <Link href="/admin/resources/new">
                <PlusCircle className="h-4 w-4 mr-2" />
                New Resource
            </Link>
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-52 w-full" />
          ))}
        </div>
      ) : resources.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resources.map((resource) => (
            <Card key={resource.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <BookCopy className="h-6 w-6 text-primary" />
                  {resource.title}
                </CardTitle>
                <CardDescription>
                  Type: <Badge variant="secondary" className="capitalize">{resource.type}</Badge>
                </CardDescription>
              </CardHeader>
               <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground break-all">{resource.url}</p>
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
                        This action cannot be undone. This will permanently delete the resource.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(resource.id)}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Button asChild size="sm" variant="outline" >
                  <a href={resource.url} target="_blank" rel="noopener noreferrer">Visit</a>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <h3 className="text-xl font-semibold">No Resources Found</h3>
          <p className="text-muted-foreground mt-2">Click the "New Resource" button to create your first one.</p>
        </div>
      )}
    </div>
  );
}
