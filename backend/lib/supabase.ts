import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client (will be null if env vars not set)
let supabase: ReturnType<typeof createClient> | null = null;

try {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY
    );
    console.log('✅ Supabase initialized');
  } else {
    console.log('⚠️  Supabase not configured (optional)');
  }
} catch (error) {
  console.error('❌ Supabase initialization failed:', error);
  supabase = null;
}

export { supabase };

// Helper to log enhancement
export async function logEnhancement(data: {
  original: string;
  enhanced: string;
  model: string;
  cached: boolean;
  userId?: string;
}) {
  if (!supabase) {
    return; // Skip if Supabase not configured
  }

  try {
    const { error } = await supabase.from('enhancements').insert({
      original_prompt: data.original.substring(0, 1000), // Truncate for storage
      enhanced_prompt: data.enhanced.substring(0, 5000),
      model: data.model,
      cached: data.cached,
      user_id: data.userId || 'anonymous',
      created_at: new Date().toISOString(),
    });

    if (error) {
      console.error('⚠️  Supabase log failed:', error);
    }
  } catch (error) {
    console.error('⚠️  Supabase log error:', error);
  }
}

// SQL to create the table (run this in Supabase SQL editor):
/*
CREATE TABLE IF NOT EXISTS enhancements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  original_prompt TEXT NOT NULL,
  enhanced_prompt TEXT NOT NULL,
  model VARCHAR(50) NOT NULL,
  cached BOOLEAN DEFAULT false,
  user_id VARCHAR(255) DEFAULT 'anonymous',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_enhancements_created_at ON enhancements(created_at);
CREATE INDEX idx_enhancements_user_id ON enhancements(user_id);
*/