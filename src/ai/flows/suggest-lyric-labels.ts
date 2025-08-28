'use server';

/**
 * @fileOverview A flow that suggests possible verse/chorus labels for song lyrics.
 *
 * - suggestLyricLabels - A function that handles the lyric labeling process.
 * - SuggestLyricLabelsInput - The input type for the suggestLyricLabels function.
 * - SuggestLyricLabelsOutput - The return type for the suggestLyricLabels function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestLyricLabelsInputSchema = z.object({
  lyrics: z
    .string()
    .describe('The song lyrics to be labeled, with each line separated by a newline character.'),
});
export type SuggestLyricLabelsInput = z.infer<typeof SuggestLyricLabelsInputSchema>;

const SuggestLyricLabelsOutputSchema = z.array(z.object({
  line: z.string().describe('A line from the input lyrics.'),
  label: z.string().describe('Suggested label for the line (e.g., Verse 1, Chorus, Bridge).'),
}));
export type SuggestLyricLabelsOutput = z.infer<typeof SuggestLyricLabelsOutputSchema>;

export async function suggestLyricLabels(input: SuggestLyricLabelsInput): Promise<SuggestLyricLabelsOutput> {
  return suggestLyricLabelsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestLyricLabelsPrompt',
  input: {schema: SuggestLyricLabelsInputSchema},
  output: {schema: SuggestLyricLabelsOutputSchema},
  prompt: `You are an expert songwriter and lyric analyzer. Given the following song lyrics, suggest a label for each line (e.g., Verse 1, Chorus, Bridge, Intro, Outro).
  Return a JSON array where each element contains the original lyric line and suggested label.

Lyrics:
{{lyrics}}`,
});

const suggestLyricLabelsFlow = ai.defineFlow(
  {
    name: 'suggestLyricLabelsFlow',
    inputSchema: SuggestLyricLabelsInputSchema,
    outputSchema: SuggestLyricLabelsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
