# Project: SweatSmart

## Stack
- Expo (React Native) with TypeScript, Expo Router for navigation
- Supabase for auth, Postgres database, and storage
- NativeWind for styling

## Rules
- Use TypeScript strictly; avoid `any`.
- You may add dependencies the task needs, but list each one with a one-line reason in your final summary. Prefer packages from the approved list below.
- Keep components small and in /components; screens live in /app.
- Never hardcode secrets. Use environment variables (EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY).
- Enable Row Level Security on every Supabase table and write policies so users only access their own data.

## Commands
- Install: npm install
- Run: npx expo start
- Typecheck: npx tsc --noEmit
- Lint: npx expo lint

## Workflow
- Work in small steps. After each step, run the typecheck and tell me how to see the change on my phone.
- Explain any non-obvious decision briefly.
