// TODO: Add TypeScript types
// Used throughout the extension

export interface EnhancementRequest {
  prompt: string;
  targetLLM?: 'chatgpt' | 'claude' | 'gemini';
}

export interface EnhancementResponse {
  original: string;
  enhanced: string;
  tokensUsed: number;
  cached: boolean;
}
