// src/ai/flows/analyze-text-and-generate-mind-map.ts
'use server';

/**
 * @fileOverview A flow that analyzes text and generates a mind map structure.
 *
 * - analyzeTextAndGenerateMindMap - A function that takes text as input and returns a mind map structure.
 * - AnalyzeTextAndGenerateMindMapInput - The input type for the analyzeTextAndGenerateMindMap function.
 * - AnalyzeTextAndGenerateMindMapOutput - The return type for the analyzeTextAndGenerateMindMap function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeTextAndGenerateMindMapInputSchema = z.object({
  text: z.string().describe('The text to analyze and generate a mind map from.'),
});

export type AnalyzeTextAndGenerateMindMapInput = z.infer<
  typeof AnalyzeTextAndGenerateMindMapInputSchema
>;

const AnalyzeTextAndGenerateMindMapOutputSchema = z.object({
  nodes: z.array(z.record(z.any())).describe('The nodes of the mind map.'),
  edges: z.array(z.record(z.any())).describe('The edges of the mind map.'),
});

export type AnalyzeTextAndGenerateMindMapOutput = z.infer<
  typeof AnalyzeTextAndGenerateMindMapOutputSchema
>;

export async function analyzeTextAndGenerateMindMap(
  input: AnalyzeTextAndGenerateMindMapInput
): Promise<AnalyzeTextAndGenerateMindMapOutput> {
  return analyzeTextAndGenerateMindMapFlow(input);
}

const analyzeTextAndGenerateMindMapPrompt = ai.definePrompt({
  name: 'analyzeTextAndGenerateMindMapPrompt',
  input: {schema: AnalyzeTextAndGenerateMindMapInputSchema},
  output: {schema: AnalyzeTextAndGenerateMindMapOutputSchema},
  prompt: `You are an expert in mind maps. Analyze the following text and extract the key ideas and relationships to create a mind map structure.  Return the output as a JSON object with 'nodes' and 'edges' keys, compatible with React Flow.  The nodes should have id and data keys. The edges should have source and target keys.\n\nText: {{{text}}}`,
});

const analyzeTextAndGenerateMindMapFlow = ai.defineFlow(
  {
    name: 'analyzeTextAndGenerateMindMapFlow',
    inputSchema: AnalyzeTextAndGenerateMindMapInputSchema,
    outputSchema: AnalyzeTextAndGenerateMindMapOutputSchema,
  },
  async input => {
    const {output} = await analyzeTextAndGenerateMindMapPrompt(input);
    return output!;
  }
);
