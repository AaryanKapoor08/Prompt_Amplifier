import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { redis, getCacheKey } from '@/lib/redis';
import { logEnhancement } from '@/lib/supabase';

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 20000, // 20 second timeout for free tier compatibility
});

// Cache duration: 7 days
const CACHE_TTL = 60 * 60 * 24 * 7;

// Dynamic system prompt generator based on input complexity
function getSystemPrompt(wordCount: number): string {
  if (wordCount < 10) {
    return `Expand this brief prompt with 2-3x more detail, context, and clarity. Make it comprehensive and specific.`;
  } else if (wordCount < 50) {
    return `Enhance this prompt by adding clarity, specificity, and structure. Keep similar length but improve quality.`;
  } else {
    return `Polish and refine this detailed prompt. Improve clarity and structure without unnecessary expansion. Keep it concise.`;
  }
}

// Dynamic max tokens based on input length
function getMaxTokens(wordCount: number): number {
  if (wordCount < 10) return 400;  // Short prompts can expand more
  if (wordCount < 50) return 300;  // Medium prompts moderate expansion
  return 250;  // Long prompts minimal expansion
}

export async function POST(req: NextRequest) {
  const startTime = Date.now(); // Track performance
  
  try {
    // Parse request body
    const body = await req.json() as { prompt?: string };
    const { prompt } = body;

    // Validation
    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Invalid prompt provided' },
        { status: 400 }
      );
    }

    if (prompt.trim().length === 0) {
      return NextResponse.json(
        { error: 'Prompt cannot be empty' },
        { status: 400 }
      );
    }

    if (prompt.length > 5000) {
      return NextResponse.json(
        { error: 'Prompt too long (max 5000 characters)' },
        { status: 400 }
      );
    }

    // Analyze prompt complexity (instant, no API overhead)
    const wordCount = prompt.trim().split(/\s+/).length;
    const systemPrompt = getSystemPrompt(wordCount);
    const maxTokens = getMaxTokens(wordCount);

    console.log(`🎯 Enhancing prompt (${wordCount} words):`, prompt.substring(0, 100) + '...');

    // Check cache first (if Redis is available)
    const cacheStartTime = Date.now();
    if (redis) {
      try {
        const cacheKey = getCacheKey(prompt);
        const cached = await redis.get(cacheKey);
        
        if (cached && typeof cached === 'object') {
          const cacheTime = Date.now() - startTime;
          console.log(`💾 Cache hit! (${cacheTime}ms)`);
          return NextResponse.json({
            ...(cached as any),
            cached: true,
          });
        }
      } catch (error) {
        console.warn('⚠️  Cache read failed:', error);
      }
    }

    // Call OpenAI with dynamic settings based on input complexity
    console.log(`🤖 Using max_tokens: ${maxTokens} for ${wordCount} word prompt`);
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Enhance this prompt:\n\n${prompt}` }
      ],
      temperature: 0.3,    // OPTIMIZED: Lower = faster + more consistent
      max_tokens: maxTokens,     // DYNAMIC: Adjusted based on input length
    });

    const enhanced = completion.choices[0]?.message?.content?.trim();

    if (!enhanced) {
      throw new Error('No enhancement generated');
    }

    const apiTime = Date.now() - startTime;
    console.log(`✅ Enhancement complete in ${apiTime}ms`);

    const response = {
      success: true,
      original: prompt,
      enhanced: enhanced,
      model: 'gpt-4o-mini',
      timestamp: new Date().toISOString(),
      cached: false,
      responseTime: apiTime, // Include timing for monitoring
    };

    // Store in cache (if Redis is available)
    if (redis) {
      try {
        const cacheKey = getCacheKey(prompt);
        await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(response));
        console.log('💾 Cached for future use');
      } catch (error) {
        console.warn('⚠️  Cache write failed:', error);
      }
    }

    // Log to Supabase (async, don't wait)
    logEnhancement({
      original: prompt,
      enhanced: enhanced,
      model: 'gpt-4o-mini',
      cached: false,
    }).catch(err => console.warn('⚠️  Logging failed:', err));

    // Return response
    return NextResponse.json(response);

  } catch (error: any) {
    const errorTime = Date.now() - startTime;
    console.error(`❌ Enhancement error after ${errorTime}ms:`, error);

    // Handle timeout specifically
    if (error.code === 'ETIMEDOUT' || error.message?.includes('timeout')) {
      return NextResponse.json(
        { error: 'Request timed out. Please try again.' },
        { status: 504 }
      );
    }

    // Handle specific OpenAI errors
    if (error?.status === 401) {
      return NextResponse.json(
        { error: 'Invalid OpenAI API key' },
        { status: 500 }
      );
    }

    if (error?.status === 429) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to enhance prompt' },
      { status: 500 }
    );
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}