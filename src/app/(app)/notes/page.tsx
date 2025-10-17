'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc
} from 'firebase/firestore';
import { LoaderCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, errorEmitter, FirestorePermissionError } from '@/firebase';
import type { Note } from '@/lib/types';
import { NoteCard } from '@/components/notes/note-card';
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';

const noteSchema = z.object({
  content: z.string().min(1, { message: 'Note cannot be empty.' }),
  mood: z.enum(['great', 'good', 'neutral', 'bad']),
});

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { user } = useUser();
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof noteSchema>>({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      content: '',
      mood: 'neutral',
    },
  });

  const fetchNotes = useCallback(() => {
    if (!user) return;
    setLoading(true);
    const notesCollection = collection(firestore, `users/${user.uid}/notes`);
    const q = query(
      notesCollection,
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Note));
      setNotes(notesData);
      setLoading(false);
    }, (error) => {
       const contextualError = new FirestorePermissionError({
        operation: 'list',
        path: notesCollection.path,
      });
      errorEmitter.emit('permission-error', contextualError);
      setLoading(false);
    });
    return unsubscribe;
  }, [user, firestore]);

  useEffect(() => {
    const unsubscribe = fetchNotes();
    return () => unsubscribe?.();
  }, [fetchNotes]);

  const handleDelete = async (id: string) => {
     if (!user) return;
    const noteRef = doc(firestore, `users/${user.uid}/notes`, id);
    deleteDocumentNonBlocking(noteRef);
    toast({ title: 'Note deleted' });
  };

  const onSubmit = async (values: z.infer<typeof noteSchema>) => {
    if (!user) return;
    setIsSaving(true);
    
    const newNote = {
      ...values,
      userId: user.uid,
      createdAt: serverTimestamp(),
    };
    
    const notesCollection = collection(firestore, `users/${user.uid}/notes`);
    
    addDocumentNonBlocking(notesCollection, newNote);
    
    toast({ title: 'Note saved successfully!' });
    form.reset();
    setIsSaving(false);
  };

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">New Journal Entry</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="mood"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>How are you feeling today?</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your mood" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="great">Great</SelectItem>
                          <SelectItem value="good">Good</SelectItem>
                          <SelectItem value="neutral">Neutral</SelectItem>
                          <SelectItem value="bad">Bad</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your thoughts</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What's on your mind?"
                          className="min-h-[150px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={isSaving}>
                  {isSaving && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                  Save Entry
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
      <div className="md:col-span-2">
         <h2 className="text-2xl font-bold font-headline tracking-tight mb-4">Past Entries</h2>
         <div className="space-y-4">
            {loading ? (
                Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-32 w-full" />)
            ) : notes.length > 0 ? (
                notes.map(note => <NoteCard key={note.id} note={note} onDelete={handleDelete} />)
            ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <h3 className="text-xl font-semibold">No entries yet</h3>
                    <p className="text-muted-foreground mt-2">Add your first journal entry to see it here.</p>
                </div>
            )}
         </div>
      </div>
    </div>
  );
}
