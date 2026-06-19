'use server';
/**
 * @fileOverview An AI agent for troubleshooting failed migration jobs.
 *
 * - aiErrorTroubleshooting - A function that handles the AI error troubleshooting process.
 * - AIErrorTroubleshootingInput - The input type for the aiErrorTroubleshooting function.
 * - AIErrorTroubleshootingOutput - The return type for the aiErrorTroubleshooting function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIErrorTroubleshootingInputSchema = z.object({
  migrationLog: z
    .string()
    .describe('The detailed log output of a failed migration job.'),
  migrationStatus: z
    .string()
    .describe("The status of the migration job (expected to be 'Failed')."),
});
export type AIErrorTroubleshootingInput = z.infer<
  typeof AIErrorTroubleshootingInputSchema
>;

const AIErrorTroubleshootingOutputSchema = z.object({
  rootCause: z
    .string()
    .describe('A concise explanation of the root cause of the migration failure.'),
  resolutionSteps: z
    .array(z.string())
    .describe('A list of actionable steps to resolve the migration issue.'),
});
export type AIErrorTroubleshootingOutput = z.infer<
  typeof AIErrorTroubleshootingOutputSchema
>;

export async function aiErrorTroubleshooting(
  input: AIErrorTroubleshootingInput
): Promise<AIErrorTroubleshootingOutput> {
  return aiErrorTroubleshootingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiErrorTroubleshootingPrompt',
  input: {schema: AIErrorTroubleshootingInputSchema},
  output: {schema: AIErrorTroubleshootingOutputSchema},
  prompt: `You are an expert in data migration and troubleshooting.

Your task is to analyze a failed migration job's log and status, identify the root cause of the failure, and provide clear, actionable resolution steps.

Migration Status: {{{migrationStatus}}}
Migration Log:
---
{{{migrationLog}}}
---

Based on the above information, determine the root cause and provide specific, practical steps to fix the issue. The resolution steps should be a list of distinct actions.
`,
});

const aiErrorTroubleshootingFlow = ai.defineFlow(
  {
    name: 'aiErrorTroubleshootingFlow',
    inputSchema: AIErrorTroubleshootingInputSchema,
    outputSchema: AIErrorTroubleshootingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
