import type { Timestamp } from 'firebase/firestore';
import { type User as FirebaseUser } from 'firebase/auth';

export type UserProfile = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role?: 'admin' | 'intern';
};

export type Category = {
  id: string;
  name: string;
  description?: string;
  type: 'resource' | 'quiz';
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
  id:string;
  title: string;
  url: string;
  type: 'video' | 'article' | 'document' | 'course';
  categoryId: string;
  createdAt: Timestamp;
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
  categoryId: string;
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
