# Prompt Amplifier

Chrome extension that enhances AI prompts in real-time.

## Setup

1. Install dependencies: `pnpm install`
2. Setup environment variables in `backend/.env.local`
3. Run dev servers:
   - Extension: `pnpm dev:extension`
   - Backend: `pnpm dev:backend`

## Project Structure

- `/extension` - Chrome extension (React + Vite)
- `/backend` - API server (Next.js on Vercel)
- `/shared` - Shared TypeScript types
