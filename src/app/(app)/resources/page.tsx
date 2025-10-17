'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

import { ResourceCard } from '@/components/resources/resource-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useFirestore } from '@/firebase';
import type { Resource } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { placeholderResources } from '@/lib/placeholder-data';
import { Button } from '@/components/ui/button';
import { addDoc, serverTimestamp } from 'firebase/firestore';


export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const firestore = useFirestore();

  useEffect(() => {
    const q = query(collection(firestore, 'resources'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const resourcesData: Resource[] = [];
      querySnapshot.forEach((doc) => {
        resourcesData.push({ id: doc.id, ...doc.data() } as Resource);
      });
      setResources(resourcesData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching resources: ", error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not fetch resources.',
      });
      setLoading(false);
    });

    return () => unsubscribe();
  }, [toast, firestore]);
  
  const seedData = async () => {
    try {
        const resourcesCollection = collection(firestore, 'resources');
        for (const resource of placeholderResources) {
            await addDoc(resourcesCollection, {
                ...resource,
                createdAt: serverTimestamp(),
            });
        }
        toast({
            title: 'Success',
            description: 'Placeholder resources have been added.',
        });
    } catch (error) {
        console.error('Error seeding data:', error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not add placeholder resources.',
        });
    }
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
            <Button onClick={seedData}>Seed Placeholder Data</Button>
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
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <h3 className="text-xl font-semibold">No Resources Found</h3>
            <p className="text-muted-foreground mt-2">Click the button above to add some placeholder data.</p>
        </div>
      )}
    </div>
  );
}
