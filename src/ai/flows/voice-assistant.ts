
'use server';

/**
 * @fileOverview A voice assistant flow that processes user commands and returns a spoken response.
 *
 * - voiceAssistant - A function that takes a user's command as text and returns an audio response.
 * - VoiceAssistantInput - The input type for the voiceAssistant function.
 * - VoiceAssistantOutput - The return type for the voiceAssistant function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import wav from 'wav';
import { googleAI } from '@genkit-ai/googleai';

const VoiceAssistantInputSchema = z.object({
  command: z.string().describe('The user command as text.'),
  language: z.enum(['hi-IN', 'pa-IN']).describe('The language for the response.'),
});
export type VoiceAssistantInput = z.infer<typeof VoiceAssistantInputSchema>;

const VoiceAssistantOutputSchema = z.object({
  responseText: z.string().describe('The text response to the user command in the selected language.'),
  responseTextEnglish: z.string().describe('The text response to the user command in English.'),
  audioDataUri: z
    .string()
    .describe('The spoken response as a data URI.'),
});
export type VoiceAssistantOutput = z.infer<typeof VoiceAssistantOutputSchema>;

const assistantPrompt = ai.definePrompt({
  name: 'voiceAssistantPrompt',
  input: { schema: z.object({ command: z.string(), language: z.string() }) },
  output: { schema: z.object({ response: z.string(), translation: z.string() }) },
  model: googleAI.model('gemini-1.5-flash-latest'),
  prompt: `You are a helpful voice assistant for a telehealth application. Your primary purpose is to help users navigate and use the app's features.

The available features are:
- Symptom Checker
- Finding a Provider
- Booking an Appointment
- Viewing Health Records
- Managing Reminders

When a user gives a command, first determine if it relates to one of these features.
- If it does, provide a concise and helpful response to guide them. For example, if they ask to book an appointment, tell them you can help with that and suggest they navigate to the appointments page.
- If the command is a general health question (e.g., "What are the symptoms of the flu?"), respond that you are a navigation assistant and cannot provide medical advice, but they can use the Symptom Checker feature for insights.
- If the command is unrelated to the application (e.g., "What's the weather like?"), politely inform the user that you can only assist with features of the TeleMedicine application.

Provide the response in English, and also provide a translation for the English response in the language with code: {{{language}}}.

User command: {{{command}}}`,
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

const voiceAssistantFlow = ai.defineFlow(
  {
    name: 'voiceAssistantFlow',
    inputSchema: VoiceAssistantInputSchema,
    outputSchema: VoiceAssistantOutputSchema,
  },
  async (input) => {
    const { output } = await assistantPrompt(input);
    const responseText = output?.translation || "माफ़ कीजिये, मैं समझ नहीं पाया।";
    const responseTextEnglish = output?.response || "Sorry, I couldn't understand.";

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
      prompt: responseText,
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
      responseText,
      responseTextEnglish,
      audioDataUri: `data:audio/wav;base64,${wavBase64}`,
    };
  }
);

export async function voiceAssistant(
  input: VoiceAssistantInput
): Promise<VoiceAssistantOutput> {
  return voiceAssistantFlow(input);
}

    