'use server';

/**
 * @fileOverview A flow that suggests relevant learning resources based on the user's recent activity and current tasks.
 *
 * - suggestRelevantResources - A function that returns an array of relevant resources.
 * - SuggestRelevantResourcesInput - The input type for the suggestRelevantResources function.
 * - SuggestRelevantResourcesOutput - The return type for the suggestRelevantResources function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRelevantResourcesInputSchema = z.object({
  recentActivity: z
    .string()
    .describe("A description of the user's recent activities within the application, including completed tasks, resources viewed, and notes taken."),
  currentTasks: z
    .string()
    .describe('A description of the tasks the user is currently working on.'),
});
export type SuggestRelevantResourcesInput = z.infer<typeof SuggestRelevantResourcesInputSchema>;

const SuggestRelevantResourcesOutputSchema = z.array(z.string()).describe('A list of suggested learning resources.');
export type SuggestRelevantResourcesOutput = z.infer<typeof SuggestRelevantResourcesOutputSchema>;

export async function suggestRelevantResources(
  input: SuggestRelevantResourcesInput
): Promise<SuggestRelevantResourcesOutput> {
  return suggestRelevantResourcesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRelevantResourcesPrompt',
  input: {schema: SuggestRelevantResourcesInputSchema},
  output: {schema: SuggestRelevantResourcesOutputSchema},
  prompt: `You are an AI assistant designed to suggest relevant learning resources to interns based on their recent activity and current tasks.

  Recent Activity: {{{recentActivity}}}
  Current Tasks: {{{currentTasks}}}

  Based on the above information, suggest a list of learning resources that would be most helpful to the intern. Resources should be concise titles.
  Return the suggestions as a JSON array of strings.
  `,
});

const suggestRelevantResourcesFlow = ai.defineFlow(
  {
    name: 'suggestRelevantResourcesFlow',
    inputSchema: SuggestRelevantResourcesInputSchema,
    outputSchema: SuggestRelevantResourcesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
