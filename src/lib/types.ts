import type { Timestamp } from 'firebase/firestore';
import { type User as FirebaseUser } from 'firebase/auth';

export type UserProfile = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'intern' | 'admin';
};

export type Task = {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'inprogress' | 'done';
  createdAt: Timestamp;
  userId: string;
  topic?: string;
};

export type Resource = {
  id: string;
  title: string;
  url: string;
  type: 'video' | 'article' | 'document' | 'course';
  topic: string;
  createdAt: Timestamp;
};

export type Note = {
  id: string;
  content: string;
  mood: 'great' | 'good' | 'neutral' | 'bad';
  createdAt: Timestamp;
  userId: string;
};

export type User = FirebaseUser;

export type QuizQuestion = {
  question: string;
  options: string[];
  correctAnswer: number;
};

export type Quiz = {
  id: string;
  title: string;
  technology: string;
  questions: QuizQuestion[];
};

export type QuizResult = {
  id: string;
  userId: string;
  quizId: string;
  score: number;
  completedAt: Timestamp;
  answers: (number | null)[];
  totalQuestions: number;
  correctAnswers: number;
};

    