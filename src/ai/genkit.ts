import {genkit, Plugin} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {next} from '@genkit-ai/next';

const genkitPlugin: Plugin<any> = {
  name: 'genkit',
  async onInit() {},
};

export const ai = genkit({
  plugins: [googleAI(), next(), genkitPlugin],
  model: 'googleai/gemini-2.5-flash',
});
