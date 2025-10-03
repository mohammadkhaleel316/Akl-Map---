// src/ai/flows/generate-mind-map-from-input.ts
'use server';
/**
 * @fileOverview Generates a mind map structure from user input using AI.
 *
 * - generateMindMapFromInput - A function that generates a mind map from input.
 * - GenerateMindMapInput - The input type for the generateMindMapFromInput function.
 * - GenerateMindMapOutput - The return type for the generateMindMapFromInput function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMindMapInputSchema = z.object({
  input: z.string().describe('The topic or text to generate a mind map from.'),
  inputType: z.enum(['topic', 'text']).describe('The type of input: topic or text.'),
});
export type GenerateMindMapInput = z.infer<typeof GenerateMindMapInputSchema>;

const GenerateMindMapOutputSchema = z.object({
  nodes: z.array(z.object({
    id: z.string(),
    data: z.object({
      label: z.string(),
    }),
    position: z.object({
      x: z.number(),
      y: z.number(),
    }).optional(),
  })).describe('The nodes of the mind map.'),
  edges: z.array(z.object({
    id: z.string(),
    source: z.string(),
    target: z.string(),
    animated: z.boolean().optional(),
  })).describe('The edges of the mind map.'),
});
export type GenerateMindMapOutput = z.infer<typeof GenerateMindMapOutputSchema>;

export async function generateMindMapFromInput(input: GenerateMindMapInput): Promise<GenerateMindMapOutput> {
  return generateMindMapFromInputFlow(input);
}

const prompt = ai.definePrompt(
  {
    name: 'generateMindMapPrompt',
    input: {schema: GenerateMindMapInputSchema},
    output: {schema: GenerateMindMapOutputSchema},
    template: {
      helpers: {
        eq: (a: any, b: any) => a === b,
      },
    },
  },
  `You are an expert in creating mind maps. Create a detailed mind map structure based on the following input. Return the output exclusively in JSON format with 'nodes' and 'edges' keys, compatible with the React Flow library. Make sure to include positions for each node to create a visually appealing layout.\n\nHere is an example of the desired JSON structure:\n  {
    "nodes": [
      {
        "id": "1",
        "data": { "label": "Node 1" },
        "position": { "x": 0, "y": 0 }
      }
    ],
    "edges": [
      {
        "id": "e1-2",
        "source": "1",
        "target": "2",
        "animated": true
      }
    ]
  }
  \n  {{#if (eq inputType 'topic')}}
  The input is a topic: {{{input}}}.
  {{else}}
  The input is a text: {{{input}}}.
  Analyze the text, extract the main idea and sub-ideas, and organize them into a mind map structure.
  {{/if}}`
);


const generateMindMapFromInputFlow = ai.defineFlow(
  {
    name: 'generateMindMapFromInputFlow',
    inputSchema: GenerateMindMapInputSchema,
    outputSchema: GenerateMindMapOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
