'use server';

/**
 * @fileOverview A voice assistant flow that processes user commands and returns a spoken response.
 *
 * - voiceAssistant - A function that takes a user's command as text and returns an audio response.
 * - VoiceAssistantInput - The input type for the voiceAssistant function.
 * - VoiceAssistantOutput - The return type for the voiceAssistant function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import wav from 'wav';
import { googleAI } from '@genkit-ai/googleai';

const VoiceAssistantInputSchema = z.object({
  command: z.string().describe('The user command as text.'),
});
export type VoiceAssistantInput = z.infer<typeof VoiceAssistantInputSchema>;

const VoiceAssistantOutputSchema = z.object({
  responseText: z.string().describe('The text response to the user command in Punjabi.'),
  responseTextEnglish: z.string().describe('The text response to the user command in English.'),
  audioDataUri: z
    .string()
    .describe('The spoken response as a data URI.'),
});
export type VoiceAssistantOutput = z.infer<typeof VoiceAssistantOutputSchema>;

const assistantPrompt = ai.definePrompt({
  name: 'voiceAssistantPrompt',
  input: { schema: VoiceAssistantInputSchema },
  output: { schema: z.object({ response: z.string(), translation: z.string() }) },
  prompt: `You are a helpful voice assistant for a telehealth application. Respond to the user's command concisely. Provide the response in English, and also provide a Punjabi translation for the English response.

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
    const responseText = output?.translation || "ਮਾਫ ਕਰਨਾ, ਮੈਂ ਸਮਝ ਨਹੀਂ ਸਕਿਆ।";
    const responseTextEnglish = output?.response || "Sorry, I couldn't understand.";

    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'en-US-Standard-C' },
          },
        },
      },
      prompt: responseTextEnglish,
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
