
'use server';

/**
 * @fileOverview An AI agent for providing information about symptoms of possible conditions.
 *
 * - symptomChecker - A function that takes a list of symptoms and returns symptoms of possible conditions.
 * - SymptomCheckerInput - The input type for the symptomChecker function.
 * - SymptomCheckerOutput - The return type for the symptomChecker function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { googleAI } from '@genkit-ai/googleai';
import wav from 'wav';

const SymptomCheckerInputSchema = z.object({
  symptoms: z
    .string()
    .describe('A comma-separated list of symptoms experienced by the user.'),
  age: z.number().describe('The age of the user in years.'),
  bloodGroup: z.string().describe('The blood group of the user.'),
  language: z.enum(['hi-IN', 'pa-IN']).describe('The language for the response.'),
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
  spokenResponse: z.string().describe('A concise, spoken summary of the most likely condition and key advice.'),
  possibleConditions: z.array(PossibleConditionSchema).describe('A list of possible medical conditions with details.'),
  disclaimer: z
    .string()
    .describe(
      'A disclaimer that the information provided is not a diagnosis and should not replace professional medical advice.'
    ),
   audioDataUri: z.string().describe('The spoken response as a data URI.'),
});
export type SymptomCheckerOutput = z.infer<typeof SymptomCheckerOutputSchema>;

export async function symptomChecker(
  input: SymptomCheckerInput
): Promise<SymptomCheckerOutput> {
  return symptomCheckerFlow(input);
}

const symptomCheckerPrompt = ai.definePrompt({
  name: 'symptomCheckerPrompt',
  input: {schema: SymptomCheckerInputSchema.omit({ language: true })},
  output: {schema: SymptomCheckerOutputSchema.omit({ audioDataUri: true })},
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are an expert medical assistant AI. Your role is to analyze user-described symptoms and provide a list of possible medical conditions.

  User's Symptoms: {{{symptoms}}}
  User's Age: {{{age}}}
  User's Blood Group: {{{bloodGroup}}}

  Based on the user's symptoms, identify 2-3 possible conditions. For each condition, provide the following:
  1.  'condition': The name of the condition.
  2.  'confidence': Your confidence level ('low', 'medium', or 'high') that this condition matches the symptoms.
  3.  'explanation': A short (1-2 sentence) explanation for why the user's symptoms might suggest this condition.
  4.  'symptoms': A list of common symptoms associated with the condition.
  5.  'medicationSuggestions': A list of 2-3 common over-the-counter medications that may help alleviate the symptoms. IMPORTANT: Consider the user's age and blood group when making suggestions. Note if a medication is not suitable for certain age groups (e.g., children under 12, elderly) or may interact with certain conditions associated with blood groups.
  6.  'isEmergency': A boolean value indicating if the described symptoms could represent a medical emergency that requires immediate attention.
  7.  'doctorRecommendation': A concise recommendation on when a user with these symptoms should consult a doctor (e.g., "If symptoms persist for more than 3 days," or "Seek immediate medical attention.").

  Also, provide a 'spokenResponse'. This should be a very brief (2-3 sentences) summary of the most probable condition in English. Start by mentioning the most likely condition based on your analysis, suggest one key action (like taking a specific type of OTC medicine), and reiterate the doctor recommendation. For example: "Based on your symptoms, the most likely condition is the common cold. I suggest trying a decongestant. Please see a doctor if your symptoms don't improve in a week."

  Finally, include a 'disclaimer' that this is not a medical diagnosis and the user should consult a healthcare professional.
  Make sure that all fields in the output schema are populated.`,
});

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: Buffer[] = [];
    writer.on('error', reject);
    writer.on('data', (d) => {
      bufs.push(d);
    });
    writer.on('end', () => {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}


const translationPrompt = ai.definePrompt({
    name: 'translationPrompt',
    input: { schema: z.object({ text: z.string(), languageName: z.string() }) },
    output: { schema: z.string() },
    prompt: `Translate the following text to {{{languageName}}}: {{{text}}}`,
});


const symptomCheckerFlow = ai.defineFlow(
  {
    name: 'symptomCheckerFlow',
    inputSchema: SymptomCheckerInputSchema,
    outputSchema: SymptomCheckerOutputSchema,
  },
  async (input) => {
    const {output} = await symptomCheckerPrompt({symptoms: input.symptoms, age: input.age, bloodGroup: input.bloodGroup});

    if (!output) {
      throw new Error("Failed to get a response from the AI.");
    }
    
    let translatedSpokenResponse = input.language === 'hi-IN' ? "विश्लेषण पूरा हो गया है।" : "ਵਿਸ਼ਲੇਸ਼ਣ ਪੂਰਾ ਹੋ ਗਿਆ ਹੈ।";
    if (output.spokenResponse) {
       translatedSpokenResponse = await translationPrompt({ text: output.spokenResponse, languageName: input.language === 'hi-IN' ? 'Hindi' : 'Punjabi'});
    }

    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: input.language === 'hi-IN' ? 'hi-IN-Standard-A' : 'pa-IN-Standard-A' },
          },
        },
      },
      prompt: translatedSpokenResponse,
    });
    
    if (!media) {
      throw new Error('No audio was generated.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    
    const wavBase64 = await toWav(audioBuffer);

    return {
      ...output,
      spokenResponse: output.spokenResponse ?? "Analysis complete.",
      audioDataUri: `data:audio/wav;base64,${wavBase64}`,
    };
  }
);

    