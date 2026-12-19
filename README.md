# SweatSmart

Use Node.js 24 and run `npm ci` from the repository root.

1. Create a Supabase project. Under Authentication, enable the Email provider and allow new signups. In the Supabase SQL Editor, run the full contents of `supabase/schema.sql` once. This creates the six tables, access policies, and signup trigger and adds profiles for existing accounts.
2. Copy `.env.example` to `.env` in this directory. Set `EXPO_PUBLIC_SUPABASE_URL` to the project URL and `EXPO_PUBLIC_SUPABASE_ANON_KEY` to the publishable key or legacy anon key from the project’s Connect dialog or API settings. Expo bundles both values into the app. Never use a secret or service_role key.
3. Start with `npx expo start` on a computer on the same network as your phone. Scan the QR code with Expo Go on Android or Camera on iOS using an Expo Go version compatible with the project SDK. Restart Expo after editing the environment file.
4. Create an account. If email confirmation is enabled, set the Supabase Auth Site URL to a reachable page for the browser redirect. Follow the confirmation link, return to the app, and sign in manually. Close and reopen the app to verify the session persists. Check that Home opens in the center of the five tabs. Open Settings, verify your email, and sign out. The tabs should disappear.

Run `npx tsc --noEmit` and `npx expo lint` for static checks.

## Bodyweight history

After the base schema, run `supabase/migrations/003_bodyweight.sql` once in the Supabase SQL Editor. For an existing installation run only this migration. A profile's previous weight stays visible until you log a dated measurement. Saving the same date again updates that day. The most recent measurement by date sets the profile weight.

## Log a workout

Run `supabase/migrations/004_workout_logging.sql` in the Supabase SQL Editor after the base schema. This adds 32 starter exercises, skipping existing names, and an authenticated function that saves the workout and its sets in one transaction. No changes to existing workout rows are needed.

On Home, tap **Start workout**, choose a date and training day, and tap **Add exercise**. Search by exercise, equipment, movement or primary muscle. Enter load and reps for each set and rate effort from 1 (easy) to 5 (maximum). Use 0 for an unweighted bodyweight movement. **Add set** copies the previous values for quick editing.

The weight unit comes from Settings when you start the session. The app stores loads in kilograms. Drafts stay in memory while you switch tabs. Tap **Finish workout** before closing the app or signing out. Check Recent workouts and the Stats tab after saving.

Run `node --test tests/*.mjs` on Node 24 for the calculation and input validation tests.
