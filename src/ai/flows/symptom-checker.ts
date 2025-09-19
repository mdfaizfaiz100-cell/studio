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
  age: z.number().describe('The age of the user in years.'),
});
export type SymptomCheckerInput = z.infer<typeof SymptomCheckerInputSchema>;

const PossibleConditionSchema = z.object({
  condition: z.string().describe('The name of the possible medical condition.'),
  confidence: z.enum(['low', 'medium', 'high']).describe('The confidence level of this being the correct condition.'),
  explanation: z.string().describe('A brief explanation of why this condition is a possibility based on the symptoms provided.'),
  symptoms: z.array(z.string()).describe('A list of common symptoms associated with this condition.'),
  medicationSuggestions: z.array(z.string()).describe('A list of over-the-counter medication suggestions, considering the user\'s age.'),
  isEmergency: z.boolean().describe('Whether the condition is a medical emergency.'),
  doctorRecommendation: z.string().describe('Recommendation on when to see a doctor.'),
});

const SymptomCheckerOutputSchema = z.object({
  possibleConditions: z.array(PossibleConditionSchema).describe('A list of possible medical conditions with details.'),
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
  prompt: `You are an expert medical assistant AI. Your role is to analyze user-described symptoms and provide a list of possible medical conditions.

  User's Symptoms: {{{symptoms}}}
  User's Age: {{{age}}}

  Based on the user's symptoms, identify 2-3 possible conditions. For each condition, provide the following:
  1.  'condition': The name of the condition.
  2.  'confidence': Your confidence level ('low', 'medium', or 'high') that this condition matches the symptoms.
  3.  'explanation': A short (1-2 sentence) explanation for why the user's symptoms might suggest this condition.
  4.  'symptoms': A list of common symptoms associated with the condition.
  5.  'medicationSuggestions': A list of 2-3 common over-the-counter medications that may help alleviate the symptoms. IMPORTANT: Consider the user's age when making suggestions. Note if a medication is not suitable for certain age groups (e.g., children under 12, elderly).
  6.  'isEmergency': A boolean value indicating if the described symptoms could represent a medical emergency that requires immediate attention.
  7.  'doctorRecommendation': A concise recommendation on when a user with these symptoms should consult a doctor (e.g., "If symptoms persist for more than 3 days," or "Seek immediate medical attention.").

  Finally, include a 'disclaimer' that this is not a medical diagnosis and the user should consult a healthcare professional.
  Make sure that all fields in the output schema are populated.`,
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
