'use server';

/**
 * @fileOverview Generates a complete quiz on a given technology.
 *
 * - generateQuiz - A function that generates a quiz.
 * - GenerateQuizInput - The input type for the generateQuiz function.
 * - GenerateQuizOutput - The return type for the generateQuiz function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { Quiz, QuizQuestion } from '@/lib/types';


const GenerateQuizInputSchema = z.object({
  technology: z.string().describe('The technology or topic for the quiz. For example: "React Hooks", "Laravel Basics", "Magento 2 Fundamentals".'),
  numQuestions: z.number().min(1).max(20).default(10).describe('The number of questions to generate for the quiz.'),
});
export type GenerateQuizInput = z.infer<typeof GenerateQuizInputSchema>;


// Define the Zod schema for the output, matching the Quiz structure but without the ID.
const GenerateQuizOutputSchema = z.object({
  title: z.string().describe("A creative and relevant title for the quiz."),
  technology: z.string().describe("The technology or topic the quiz is about."),
  questions: z.array(
    z.object({
      question: z.string().describe("The text of the multiple-choice question."),
      options: z
        .array(z.string())
        .min(4)
        .max(4)
        .describe("An array of exactly 4 possible answers."),
      correctAnswer: z
        .number()
        .min(0)
        .max(3)
        .describe("The index (0-3) of the correct answer in the options array."),
    })
  ).describe("An array of quiz questions."),
});
export type GenerateQuizOutput = z.infer<typeof GenerateQuizOutputSchema>;


export async function generateQuiz(
  input: GenerateQuizInput
): Promise<GenerateQuizOutput> {
  return generateQuizFlow(input);
}


const prompt = ai.definePrompt({
  name: 'generateQuizPrompt',
  input: {schema: GenerateQuizInputSchema},
  output: {schema: GenerateQuizOutputSchema},
  prompt: `You are an expert in creating educational content and technical quizzes for software developers and interns.

  Your task is to generate a complete, high-quality multiple-choice quiz based on the provided technology/topic.

  Technology/Topic: {{{technology}}}
  Number of Questions: {{{numQuestions}}}

  Instructions:
  1.  Generate a quiz with exactly {{{numQuestions}}} questions.
  2.  Each question must have exactly 4 options.
  3.  The 'correctAnswer' must be the zero-based index of the correct option.
  4.  The questions should be clear, concise, and relevant to the specified technology.
  5.  The options should be plausible, with one clear correct answer.
  6.  Create a suitable title for the quiz.
  
  Return the output in the requested JSON format.
  `,
});

const generateQuizFlow = ai.defineFlow(
  {
    name: 'generateQuizFlow',
    inputSchema: GenerateQuizInputSchema,
    outputSchema: GenerateQuizOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
