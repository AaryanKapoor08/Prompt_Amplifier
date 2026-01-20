import { Redis } from '@upstash/redis';

// Initialize Redis client (will be undefined if env vars not set)
let redis: Redis | null = null;

try {
  if (process.env.UPSTASH_REDIS_URL && process.env.UPSTASH_REDIS_TOKEN) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_URL,
      token: process.env.UPSTASH_REDIS_TOKEN,
    });
    console.log('✅ Redis initialized');
  } else {
    console.log('⚠️  Redis not configured (optional)');
  }
} catch (error) {
  console.error('❌ Redis initialization failed:', error);
  redis = null;
}

export { redis };

// Helper to generate cache key
export function getCacheKey(prompt: string): string {
  return `prompt:${hashString(prompt)}`;
}

// Simple hash function for cache keys
function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
}