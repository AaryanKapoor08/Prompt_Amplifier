# Supabase Setup Guide - Quick & Simple ⚡

> 10-minute setup for analytics and database in Prompt Amplifier

---

## 🎯 What Supabase Does Here

**Logs every prompt enhancement to database for:**
- Analytics (how many prompts enhanced?)
- Popular prompts tracking
- Cache hit rate monitoring
- Future user authentication
- **Currently OPTIONAL** - app works without it

---

## 🚀 Setup Steps
### Step 1: Create Account (2 min)

1. Go to **https://supabase.com**
2. Click **"Start your project"** → Sign up with **GitHub**
3. Free tier = Unlimited for student projects ✅

---

### Step 2: Create Project (2 min)

1. Click **"New Project"**
2. Fill in:
   - **Organization**: Create new or use existing
   - **Name**: `prompt-amplifier`
   - **Database Password**: Create strong password (SAVE THIS!)
   - **Region**: Choose closest (`South East Asia`, `US East`, etc.)
   - **Pricing Plan**: Free
3. Click **"Create new project"**
4. Wait 2 minutes ⏱️

---

### Step 3: Create Database Table (1 min)

1. Once project is ready, go to **SQL Editor** (left sidebar)
2. Click **"New Query"**
3. Copy-paste this SQL:

```sql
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
```

4. Click **RUN** ▶️
5. Should see: **"Success. No rows returned"** ✅

---

### Step 4: Get API Keys (1 min)

1. Go to **Settings** (gear icon, bottom left)
2. Click **"API"**
3. Copy these two values:

```
Project URL:
https://xxxxxxxxxxxxx.supabase.co

anon public:
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJ... (long key)
```

**IMPORTANT:** Copy the full `anon` key, not the `service_role` key!

---

### Step 5: Add to Environment Variables (1 min)

1. Open or create **`backend/.env.local`**
2. Add these lines:

```bash
# Supabase (Analytics & Database)
SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Your other keys (if any)
OPENAI_API_KEY=sk-...
```

3. Save file

---

### Step 6: Restart Backend (30 sec)

```bash
# Stop current server (Ctrl+C)
cd backend
pnpm dev
```

**Look for:**
```
✅ Supabase initialized
```

**NOT this:**
```
⚠️ Supabase not configured (optional)
```

---

## ✅ Verify It's Working

### Test 1: Check Console

Backend should show:
```
✅ Supabase initialized
```

### Test 2: Make a Request

1. Open your extension
2. Enhance any prompt (e.g., "write a blog")
3. Go to Supabase dashboard
4. Click **"Table Editor"** (left sidebar)
5. Select **"enhancements"** table
6. **You should see your data!** 🎉

Example row:
```
id: 550e8400-e29b-41d4-a716-446655440000
original_prompt: write a blog
enhanced_prompt: Write a comprehensive blog post about...
model: gpt-4o-mini
cached: false
user_id: anonymous
created_at: 2025-11-15 10:30:00
```

---

## 🐛 Troubleshooting

### Problem: "⚠️ Supabase not configured"

**Fix:**
- Check `.env.local` exists in `backend/` folder
- Verify variable names are EXACT:
  - `SUPABASE_URL` (not SUPABASE_API_URL)
  - `SUPABASE_ANON_KEY` (not SUPABASE_KEY)
- No spaces around `=` sign
- Restart server after adding

### Problem: "Row Level Security policy violation"

**Fix:**
1. Go to **Table Editor** → `enhancements` table
2. Click **"RLS disabled"** badge → **Disable RLS**
3. For production, properly configure RLS policies

### Problem: No data showing in table

**Causes:**
- Environment variables not loaded
- Table name mismatch
- Backend not restarted

**Debug:**
```bash
# Check if env vars are loaded
cd backend
node -e "console.log(process.env.SUPABASE_URL)"
```

Should print your URL, not `undefined`

---

## 📊 Useful SQL Queries

### View Recent Enhancements
```sql
SELECT 
  original_prompt,
  enhanced_prompt,
  cached,
  created_at
FROM enhancements
ORDER BY created_at DESC
LIMIT 10;
```

### Total Count
```sql
SELECT COUNT(*) as total_enhancements FROM enhancements;
```

### Cache Hit Rate
```sql
SELECT 
  cached,
  COUNT(*) as count,
  ROUND(COUNT(*)::numeric / (SELECT COUNT(*) FROM enhancements) * 100, 2) as percentage
FROM enhancements
GROUP BY cached;
```

### Most Popular Prompts
```sql
SELECT 
  original_prompt,
  COUNT(*) as usage_count
FROM enhancements
GROUP BY original_prompt
ORDER BY usage_count DESC
LIMIT 10;
```

---

## 🔒 Security Note

**`.env.local` should be in `.gitignore`!**

Check your `.gitignore`:
```gitignore
# Environment variables - NEVER commit!
.env
.env.local
.env*.local
```

**Never commit API keys to GitHub!**

---

## 📚 Where It's Used

File: `backend/app/api/enhance/route.ts`

```typescript
// Line 112-117
logEnhancement({
  original: prompt,
  enhanced: enhanced,
  model: 'gpt-4o-mini',
  cached: false,
}).catch(err => console.warn('⚠️ Logging failed:', err));
```

**Already integrated!** Just needs setup to start working.

---

## 🎓 Optional: Add More Tables Later

For future features, you might add:

```sql
-- Users table (for authentication)
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  credits INTEGER DEFAULT 100,
  created_at TIMESTAMP DEFAULT NOW()
);

-- API usage tracking
CREATE TABLE api_usage (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  endpoint VARCHAR(255),
  tokens_used INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
```

But for now, just the `enhancements` table is enough!

---

## ✅ Checklist

- [ ] Created Supabase account
- [ ] Created project
- [ ] Ran SQL to create `enhancements` table
- [ ] Copied Project URL and anon key
- [ ] Added to `backend/.env.local`
- [ ] Restarted backend server
- [ ] Verified "✅ Supabase initialized" message
- [ ] Tested by enhancing a prompt
- [ ] Checked data in Table Editor

---

## 🎯 Done!

Your app now logs all enhancements to Supabase! 🎉

**Benefits:**
- Track usage patterns
- Analyze popular prompts
- Monitor cache effectiveness
- Ready for user authentication
- Production-ready architecture

**Time spent:** ~10 minutes  
**Value gained:** Analytics + scalable database ⚡

---

*Setup once, insights forever! 📊*

