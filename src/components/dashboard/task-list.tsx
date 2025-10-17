'use client';

import { useState, useEffect, useCallback } from 'react';
import { collection, query, onSnapshot, doc, orderBy } from 'firebase/firestore';
import { Trash2 } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useFirestore, useUser, errorEmitter, FirestorePermissionError } from '@/firebase';
import type { Task } from '@/lib/types';
import { AddTaskDialog } from './add-task-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useUser();
  const { toast } = useToast();
  const firestore = useFirestore();

  const fetchTasks = useCallback(() => {
    if (!user) return;

    setLoading(true);
    const tasksCollection = collection(firestore, `users/${user.uid}/tasks`);
    const q = query(
      tasksCollection,
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const tasksData: Task[] = [];
      querySnapshot.forEach((doc) => {
        tasksData.push({ id: doc.id, ...doc.data() } as Task);
      });
      setTasks(tasksData);
      setLoading(false);
    }, (error) => {
      const contextualError = new FirestorePermissionError({
        operation: 'list',
        path: tasksCollection.path,
      });
      errorEmitter.emit('permission-error', contextualError);
      setLoading(false);
    });

    return unsubscribe;
  }, [user, firestore]);

  useEffect(() => {
    const unsubscribe = fetchTasks();
    return () => unsubscribe?.();
  }, [fetchTasks]);

  const handleTaskStatusChange = async (task: Task) => {
    if (!user) return;
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    const taskRef = doc(firestore, `users/${user.uid}/tasks`, task.id);
    updateDocumentNonBlocking(taskRef, { status: newStatus });
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!user) return;
    const taskRef = doc(firestore, `users/${user.uid}/tasks`, taskId);
    deleteDocumentNonBlocking(taskRef);
    toast({
        title: 'Task Deleted',
        description: 'The task has been removed from your list.',
    });
  };

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>My Tasks</CardTitle>
          <CardDescription>
            {tasks.filter(t => t.status !== 'done').length} tasks remaining
          </CardDescription>
        </div>
        <AddTaskDialog onTaskAdded={fetchTasks} />
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-5 w-5 rounded-sm" />
                <Skeleton className="h-5 flex-1" />
              </div>
            ))
          ) : tasks.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <p>You have no tasks yet.</p>
              <p>Click "New Task" to add one!</p>
            </div>
          ) : (
            tasks.map((task) => (
              <div key={task.id} className="flex items-center group">
                 <Checkbox
                    id={`task-${task.id}`}
                    checked={task.status === 'done'}
                    onCheckedChange={() => handleTaskStatusChange(task)}
                    className="h-5 w-5"
                    aria-label={`Mark task "${task.title}" as ${task.status === 'done' ? 'incomplete' : 'complete'}`}
                />
                <div className="ml-4 flex-1">
                  <label 
                    htmlFor={`task-${task.id}`}
                    className={cn(
                      "font-medium leading-none cursor-pointer",
                      task.status === 'done' && 'line-through text-muted-foreground'
                    )}
                  >
                    {task.title}
                  </label>
                  <p className={cn(
                      "text-sm text-muted-foreground",
                      task.status === 'done' && 'line-through'
                    )}
                  >
                    {task.description}
                  </p>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDeleteTask(task.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                    <span className="sr-only">Delete task</span>
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
