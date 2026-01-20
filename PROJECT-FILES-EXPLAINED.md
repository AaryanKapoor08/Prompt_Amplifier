# Prompt Amplifier - Every File Explained 📁

> Quick 2-3 line explanation for every file in the project

---

## 📦 Root Level Files

### `README.md`
Basic project documentation with setup instructions, project structure overview, and how to run the dev servers. First file anyone reads when opening your project.

### `package.json` (Root)
Manages the monorepo workspace setup using pnpm. Links together backend, extension, and shared packages so they can share dependencies.

### `pnpm-workspace.yaml`
Tells pnpm this is a monorepo with multiple packages (backend, extension, shared). Enables you to run commands across all packages at once.

### `pnpm-lock.yaml`
Locks exact versions of all dependencies across the entire monorepo. Ensures everyone who clones the project gets identical package versions (prevents "works on my machine" issues).

---

## 🖥️ Backend (Next.js API Server)

### `backend/package.json`
Lists all backend dependencies (Next.js, OpenAI, Stripe, Supabase, Redis). Defines scripts like `dev`, `build`, `start` to run the API server.

### `backend/tsconfig.json`
TypeScript configuration for the backend. Tells TypeScript how to compile your code, what syntax to allow, and module resolution rules.

### `backend/next.config.js`
Next.js framework configuration. Sets up API routes, environment variables, build settings, and deployment options.

### `backend/next-env.d.ts`
Auto-generated TypeScript definitions for Next.js types. Makes sure TypeScript understands Next.js-specific features (DON'T edit this manually).

### `backend/middleware.ts`
Runs before every API request. Handles authentication checks, CORS headers, rate limiting, or logging before requests reach your API routes.

### `backend/test-api.js`
Quick script to test your API endpoints locally. Useful for debugging without needing the extension running.

### `backend/REDIS-SETUP-GUIDE.md`
Complete guide explaining Redis caching and Upstash setup. Reference document for understanding and implementing caching (we just created this!).

---

## 🔌 Backend API Routes

### `backend/app/api/enhance/route.ts`
**THE MAIN API ENDPOINT!** Receives prompts from extension, checks Redis cache, calls OpenAI API to enhance prompts, caches results, returns enhanced prompt.

### `backend/app/api/auth/` (folder)
Authentication endpoints for user login/signup/logout using Supabase. Currently empty - you'll add `route.ts` files here when implementing auth.

### `backend/app/api/webhooks/` (folder)
Webhook endpoints to receive events from external services (like Stripe payment confirmations). Currently empty - used for premium features.

---

## 🛠️ Backend Library Files

### `backend/lib/openai.ts`
Initializes OpenAI API client with your API key. Provides configured client to make AI completion requests for prompt enhancement.

### `backend/lib/redis.ts`
Initializes Upstash Redis client for caching. Provides helper functions to generate cache keys and hash prompt strings.

### `backend/lib/stripe.ts`
Initializes Stripe payment client. Used for handling premium subscriptions, payment processing, and billing.

### `backend/lib/supabase.ts`
Initializes Supabase client for authentication and database. Manages user accounts, sessions, and stores user data like API credits.

---

## 🧩 Extension (Chrome Extension)

### `extension/package.json`
Lists extension dependencies (React, Vite, TypeScript). Defines scripts to build the extension bundle for Chrome.

### `extension/tsconfig.json`
TypeScript configuration for the extension code. Enables React JSX syntax and DOM types for browser APIs.

### `extension/vite.config.ts`
Vite bundler configuration. Builds your TypeScript/React code into plain JavaScript that Chrome can run, creates separate bundles for popup/background/content scripts.

---

## 🎨 Extension Source Files - Background Scripts

### `extension/src/background/service-worker.ts`
Background script that runs 24/7 in Chrome (even when popup is closed). Listens for extension icon clicks, manages extension lifecycle, coordinates between popup and content scripts.

### `extension/src/background/api-client.ts`
Makes HTTP requests to your backend API from the background script. Handles API calls, authentication headers, error handling, and retries.

---

## 🌐 Extension Source Files - Content Scripts

### `extension/src/content-scripts/chatgpt-detector.ts`
Detects if current webpage is ChatGPT/Claude/etc. Identifies the textarea where users type prompts so you know where to inject your enhancement button.

### `extension/src/content-scripts/enhance-button.tsx`
Creates the "✨ Enhance" button that appears next to the prompt textarea. When clicked, sends prompt to backend and replaces textarea content with enhanced version.

### `extension/src/content-scripts/overlay.tsx`
Creates floating UI overlays (loading spinners, error messages, success notifications). Shows user feedback when prompts are being enhanced.

---

## 📚 Extension Source Files - Library/Utils

### `extension/src/lib/messaging.ts`
Helper functions for Chrome extension message passing. Enables communication between popup ↔ background ↔ content scripts (different isolated contexts).

### `extension/src/lib/storage.ts`
Wrapper around Chrome's storage API. Saves/loads user settings, API keys, cache preferences to Chrome's local storage.

### `extension/src/lib/types.ts`
TypeScript type definitions used across the extension. Defines message types, settings structure, API response shapes for type safety.

---

## 🎯 Extension Source Files - Popup

### `extension/src/popup/Popup.tsx`
The UI that appears when you click the extension icon. Shows settings, login status, usage stats, enable/disable toggle, and links to dashboard.

---

## 📤 Extension Build Output (dist/)

### `extension/dist/manifest.json`
Chrome extension manifest file (built from `public/manifest.json`). Tells Chrome what permissions the extension needs, which scripts to run, and extension metadata.

### `extension/dist/background.js`
Compiled JavaScript bundle of background scripts. Built by Vite from TypeScript source, ready for Chrome to execute.

### `extension/dist/content-chatgpt.js`
Compiled JavaScript bundle of content scripts. Injected into ChatGPT/AI websites to add enhancement functionality.

### `extension/dist/popup.js`
Compiled JavaScript bundle of popup UI. Rendered when user clicks extension icon in Chrome toolbar.

---

## 📝 Extension Source Files - Public Assets

### `extension/public/manifest.json`
**Extension configuration template.** Defines extension name, version, permissions (like accessing AI websites), which scripts to inject, and icon paths.

---

## 🔗 Shared Package

### `shared/package.json`
Package configuration for shared code. Marks this folder as a separate package that both backend and extension can import from.

### `shared/types.ts`
TypeScript types shared between backend AND extension. Ensures API requests/responses match on both sides (like `EnhanceRequest`, `EnhanceResponse`).

---

## 🗂️ Node Modules

### `node_modules/` (Root, Backend, Extension)
Contains all installed npm packages (dependencies). Generated by `pnpm install` - NEVER manually edit or commit to Git.

---

## 📊 Quick Summary by Purpose

| Purpose | Files |
|---------|-------|
| **Main Logic** | `backend/app/api/enhance/route.ts`, `extension/src/content-scripts/enhance-button.tsx` |
| **External APIs** | `backend/lib/openai.ts`, `backend/lib/redis.ts`, `backend/lib/stripe.ts`, `backend/lib/supabase.ts` |
| **UI Components** | `extension/src/popup/Popup.tsx`, `extension/src/content-scripts/overlay.tsx` |
| **Configuration** | `manifest.json`, `tsconfig.json`, `vite.config.ts`, `next.config.js` |
| **Type Safety** | `shared/types.ts`, `extension/src/lib/types.ts` |
| **Build Output** | Everything in `dist/` folders |

---

## 🎯 Files You'll Edit Most Often

1. **`backend/app/api/enhance/route.ts`** - Add new enhancement features
2. **`extension/src/content-scripts/enhance-button.tsx`** - Improve button UI/behavior
3. **`extension/src/popup/Popup.tsx`** - Add settings and controls
4. **`backend/lib/openai.ts`** - Tweak AI prompts and models
5. **`extension/public/manifest.json`** - Add new websites or permissions

---

## 🚫 Files You Should NEVER Edit

1. **`next-env.d.ts`** - Auto-generated by Next.js
2. **`node_modules/`** - Managed by pnpm
3. **`pnpm-lock.yaml`** - Auto-updated by pnpm
4. **`extension/dist/*`** - Built by Vite (edit src/ files instead)

---

## 💡 Pro Tip: Reading Order for New Developers

If someone joins your project, they should read files in this order:

1. `README.md` - Project overview
2. `shared/types.ts` - Data structures
3. `backend/app/api/enhance/route.ts` - Main API logic
4. `backend/lib/openai.ts` - How AI enhancement works
5. `extension/src/content-scripts/enhance-button.tsx` - User-facing feature
6. `extension/src/popup/Popup.tsx` - Extension settings
7. Everything else as needed

---

**Created**: November 2025  
**Purpose**: Quick reference to understand every file's role  
**Audience**: Future me, team members, or anyone learning the codebase  

---

*Ab tumhe har file ka purpose pata hai! 🚀*

