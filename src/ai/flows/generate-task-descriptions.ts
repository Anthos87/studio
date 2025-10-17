'use server';

/**
 * @fileOverview Generates suggested task descriptions for interns.
 *
 * - generateTaskDescriptions - A function that generates task descriptions.
 * - GenerateTaskDescriptionsInput - The input type for the generateTaskDescriptions function.
 * - GenerateTaskDescriptionsOutput - The return type for the generateTaskDescriptions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const GenerateTaskDescriptionsInputSchema = z.object({
  taskTitle: z.string().describe('The title of the task.'),
  internLevel: z
    .enum(['beginner', 'intermediate', 'advanced'])
    .describe('The level of the intern.'),
  topic: z.string().describe('The topic of the task.'),
});
export type GenerateTaskDescriptionsInput = z.infer<typeof GenerateTaskDescriptionsInputSchema>;

const GenerateTaskDescriptionsOutputSchema = z.object({
  description: z.string().describe('A suggested description for the task.'),
});
export type GenerateTaskDescriptionsOutput = z.infer<typeof GenerateTaskDescriptionsOutputSchema>;

export async function generateTaskDescriptions(
  input: GenerateTaskDescriptionsInput
): Promise<GenerateTaskDescriptionsOutput> {
  return generateTaskDescriptionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTaskDescriptionsPrompt',
  input: {schema: GenerateTaskDescriptionsInputSchema},
  output: {schema: GenerateTaskDescriptionsOutputSchema},
  prompt: `You are an expert in creating engaging and informative task descriptions for interns.

  Based on the task title, intern level, and topic, generate a task description that is clear, concise, and motivating for the intern.

  Task Title: {{{taskTitle}}}
  Intern Level: {{{internLevel}}}
  Topic: {{{topic}}}

  Description:`, 
});

const generateTaskDescriptionsFlow = ai.defineFlow(
  {
    name: 'generateTaskDescriptionsFlow',
    inputSchema: GenerateTaskDescriptionsInputSchema,
    outputSchema: GenerateTaskDescriptionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
