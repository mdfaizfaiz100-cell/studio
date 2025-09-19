'use server';

/**
 * @fileOverview An AI agent for providing information about symptoms of possible conditions.
 *
 * - symptomChecker - A function that takes a list of symptoms and returns symptoms of possible conditions.
 * - SymptomCheckerInput - The input type for the symptomChecker function.
 * - SymptomCheckerOutput - The return type for the symptomChecker function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { googleAI } from '@genkit-ai/googleai';

const SymptomCheckerInputSchema = z.object({
  symptoms: z
    .string()
    .describe('A comma-separated list of symptoms experienced by the user.'),
});
export type SymptomCheckerInput = z.infer<typeof SymptomCheckerInputSchema>;

const SymptomCheckerOutputSchema = z.object({
  symptomsOfDiseases: z
    .string()
    .describe(
      'A list of symptoms for possible medical conditions that could be causing the initial symptoms.'
    ),
  disclaimer: z
    .string()
    .describe(
      'A disclaimer that the information provided is not a diagnosis and should not replace professional medical advice.'
    ),
});
export type SymptomCheckerOutput = z.infer<typeof SymptomCheckerOutputSchema>;

export async function symptomChecker(
  input: SymptomCheckerInput
): Promise<SymptomCheckerOutput> {
  return symptomCheckerFlow(input);
}

const symptomCheckerPrompt = ai.definePrompt({
  name: 'symptomCheckerPrompt',
  input: {schema: SymptomCheckerInputSchema},
  output: {schema: SymptomCheckerOutputSchema},
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are a medical assistant that suggests possible conditions a user might have based on their symptoms and lists the typical symptoms for those conditions.

  User's Symptoms: {{{symptoms}}}

  Based on the user's symptoms, identify a few possible conditions. For each of those possible conditions, list their common symptoms. Do not provide a diagnosis. Include a disclaimer that this information is not a diagnosis and should not replace professional medical advice.
  Make sure that symptomsOfDiseases and disclaimer are set.`,
});

const symptomCheckerFlow = ai.defineFlow(
  {
    name: 'symptomCheckerFlow',
    inputSchema: SymptomCheckerInputSchema,
    outputSchema: SymptomCheckerOutputSchema,
  },
  async input => {
    const {output} = await symptomCheckerPrompt(input);
    return output!;
  }
);
