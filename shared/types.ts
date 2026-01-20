// Shared types between extension and backend

export interface User {
  id: string;
  email: string;
  tier: 'free' | 'pro';
  createdAt: Date;
}

export interface EnhancementRequest {
  prompt: string;
  targetLLM?: 'chatgpt' | 'claude' | 'gemini';
  userId?: string;
}

export interface EnhancementResponse {
  original: string;
  enhanced: string;
  explanation?: string;
  tokensUsed: number;
  cached: boolean;
}
