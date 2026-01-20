// TODO: Implement OpenAI client
// Step 8 in the roadmap

import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type EnhancementResult = {
  enhanced: string;
  tokensUsed: number;
};

export async function enhancePrompt(prompt: string): Promise<EnhancementResult> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are a prompt engineering expert. Enhance prompts to be more effective.',
      },
      {
        role: 'user',
        content: `Enhance the following prompt and explain any key improvements:\n\n${prompt}`,
      },
    ],
    temperature: 0.7,
    max_tokens: 420,
  });

  const enhanced = completion.choices[0].message?.content?.trim() ?? prompt;

  return {
    enhanced,
    tokensUsed: completion.usage?.total_tokens ?? 0,
  };
}
