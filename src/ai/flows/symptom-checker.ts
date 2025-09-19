'use server';

/**
 * @fileOverview An AI agent for suggesting possible conditions based on user-provided symptoms.
 *
 * - symptomChecker - A function that takes a list of symptoms and returns possible conditions.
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
  possibleConditions: z
    .string()
    .describe(
      'A list of possible medical conditions that could be causing the symptoms.'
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
  prompt: `You are a medical assistant that suggests possible conditions a user might have based on their symptoms.

  Symptoms: {{{symptoms}}}

  List possible conditions that could be causing these symptoms. Do not provide a diagnosis.  Include a disclaimer that this information is not a diagnosis and should not replace professional medical advice.
  Make sure that possibleConditions and disclaimer are set.`,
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
