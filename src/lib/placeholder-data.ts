import type { Resource, Task } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';

export const placeholderResources: Omit<Resource, 'id'>[] = [
  {
    title: 'A Guide to Time Management',
    url: '#',
    type: 'article',
    topic: 'Productivity',
    createdAt: Timestamp.now(),
  },
  {
    title: 'Free Course on Git and GitHub',
    url: '#',
    type: 'course',
    topic: 'Development',
    createdAt: Timestamp.now(),
  },
  {
    title: 'How to Communicate Effectively in a Team',
    url: '#',
    type: 'video',
    topic: 'Soft Skills',
    createdAt: Timestamp.now(),
  },
  {
    title: 'React Best Practices',
    url: '#',
    type: 'document',
    topic: 'Development',
    createdAt: Timestamp.now(),
  },
];

export const placeholderTasks: Omit<Task, 'id' | 'userId'>[] = [
  {
    title: 'Update the weekly report',
    description: 'Compile the latest data and update the weekly performance report for the team.',
    status: 'todo',
    topic: 'Reporting',
    createdAt: Timestamp.now(),
  },
  {
    title: 'Ask for feedback from mentor',
    description: 'Schedule a 15-minute meeting with your mentor to discuss progress and ask for feedback.',
    status: 'todo',
    topic: 'Personal Development',
    createdAt: Timestamp.now(),
  },
  {
    title: 'Read internal documentation',
    description: 'Familiarize yourself with the project\'s internal documentation on the new feature.',
    status: 'inprogress',
    topic: 'Learning',
    createdAt: Timestamp.now(),
  },
];
