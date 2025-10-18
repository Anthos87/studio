'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, getDocs } from 'firebase/firestore';

import { ResourceCard } from '@/components/resources/resource-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import type { Resource, Category } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { placeholderResources } from '@/lib/placeholder-data';
import { Button } from '@/components/ui/button';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';


export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [categories, setCategories] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const firestore = useFirestore();

  useEffect(() => {
    // Fetch categories first
    const categoriesCollection = collection(firestore, 'categories');
    const categoriesQuery = query(categoriesCollection);
    const catUnsubscribe = onSnapshot(categoriesQuery, (snapshot) => {
        const cats = new Map<string, string>();
        snapshot.forEach(doc => {
            const data = doc.data() as Category;
            cats.set(doc.id, data.name);
        });
        setCategories(cats);

        // Then fetch resources
        const resourcesCollection = collection(firestore, 'resources');
        const q = query(resourcesCollection, orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
          const resourcesData: Resource[] = [];
          querySnapshot.forEach((doc) => {
            resourcesData.push({ id: doc.id, ...doc.data() } as Resource);
          });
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
        
        return () => unsubscribe();
    }, (error) => {
        const contextualError = new FirestorePermissionError({
            operation: 'list',
            path: categoriesCollection.path,
        });
        errorEmitter.emit('permission-error', contextualError);
    });

    return () => catUnsubscribe();
  }, [firestore]);
  
  const seedData = async () => {
    // This function will fail now because `categoryId` is required.
    // It should be updated or used carefully.
    toast({
        variant: 'destructive',
        title: 'Seeding Disabled',
        description: 'Please add resources manually through the admin panel.',
    });
  };


  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-bold font-headline tracking-tight">
              Resource Library
            </h2>
            <p className="text-muted-foreground">
              Curated articles, videos, and courses to help you grow.
            </p>
          </div>
          {resources.length === 0 && !loading && (
            <Button onClick={seedData} disabled>Seed Placeholder Data</Button>
          )}
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-4 rounded-lg border p-6">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <div className="flex-grow" />
              <Skeleton className="h-10 w-full mt-4" />
            </div>
          ))}
        </div>
      ) : resources.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resources.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} categoryName={categories.get(resource.categoryId)} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <h3 className="text-xl font-semibold">No Resources Found</h3>
            <p className="text-muted-foreground mt-2">Admins can add new resources in the admin panel.</p>
        </div>
      )}
    </div>
  );
}
