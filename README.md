# SweatSmart

Use Node.js 24 and run `npm ci` from the repository root.

1. Create a Supabase project. Under Authentication, enable the Email provider and allow new signups. Under **Authentication → Sign In / Providers → User Signups**, turn off **Confirm email** and save for immediate sign-in. This skips email ownership verification for the whole project. In the Supabase SQL Editor, run the full contents of `supabase/schema.sql` once. This creates the six tables, access policies, and signup trigger and adds profiles for existing accounts. Apply the SQL files in `supabase/migrations/` in numerical order. On an existing installation run only pending migrations.
2. Copy `.env.example` to `.env` in this directory. Set `EXPO_PUBLIC_SUPABASE_URL` to the project URL and `EXPO_PUBLIC_SUPABASE_ANON_KEY` to the publishable key or legacy anon key from the project’s Connect dialog or API settings. Expo bundles both values into the app. Never use a secret or service_role key.
3. Start with `npx expo start --go` on a computer on the same network as your phone. Scan the QR code with Expo Go on Android or Camera on iOS using an Expo Go version compatible with the project SDK. Restart Expo after editing the environment file.
4. Create an account with a fresh email and password. Onboarding opens immediately when Supabase returns a session. Enter a first name or nickname on the welcome screen and tap Next. Migration `016_display_name.sql` saves this optional name on the profile for the Home greeting. Existing users can set or change it under Settings → Profile → Edit. Close and reopen the app to verify the session persists. Check that Home opens in the center of the five tabs. Open Settings, verify your email, and sign out. The tabs should disappear.

Run `npx tsc --noEmit` and `npx expo lint` for static checks.

## Bodyweight history

After the base schema, run `supabase/migrations/003_bodyweight.sql` once in the Supabase SQL Editor. For an existing installation run only this migration. A profile's previous weight stays visible until you log a dated measurement. Saving the same date again updates that day. The most recent measurement by date sets the profile weight.

## Log a workout

Run `supabase/migrations/004_workout_logging.sql` in the Supabase SQL Editor after the base schema. This adds 32 starter exercises, skipping existing names, and an authenticated function that saves the workout and its sets in one transaction. No changes to existing workout rows are needed.

On Home, tap **Start workout**, check the date, choose a day from your saved split and tap **Begin**. Custom Split and an unset preference offer all day types. **Add exercise** searches within the chosen day. Full Body includes the whole library.

Type load and reps or tap a previous value from the same exercise. With no history, suggestions are 5, 7.5 and 10 kg (converted to your selected unit) and 8, 10 and 12 reps. Use 0 for unweighted movements. Rate comfort from 1 (very hard) to 5 (easy). The app converts comfort to the existing effort scale when logging.

Tap **Complete set** to collapse the entry into a row. Tap **Edit** beside a row to correct it. Choose **Add next set** to keep logging or **Finish exercise** to return to the workout summary. From there, **Add exercise** shows only remaining exercises for the selected day. Use **Edit** on the summary to reopen a completed exercise. Only **Finish workout** saves the session to Supabase.

The session keeps the unit selected at the start and stores loads in kilograms. Return to Home and tap **Resume workout** to continue. Drafts stay in memory, so tap **Finish workout** before closing the app or signing out.

Run `node --test tests/*.mjs` on Node 24 for the calculation and input validation tests.

## Delete saved entries

After the bodyweight migration, run `supabase/migrations/005_delete_bodyweight.sql` in the Supabase SQL Editor. In Stats → Bodyweight tracking, select a measurement date to see its delete button. Deleting the latest measurement restores the previous recorded weight or clears the profile weight if none remain.

In Home → Recent workouts, tap the trash icon beside a workout to remove it and all of its sets. Both actions require confirmation and are permanent.

## Android internal distribution and OTA updates

The development and preview profiles both produce internal APKs for `com.vdgthegamer.sweatsmart`. Development includes Expo Dev Client for use with `npx expo start --dev-client`. Preview runs standalone and receives compatible updates on the preview channel.

Before the first build, run these commands from the project root after `npm ci`. Select the correct Expo account and link or create the sweatsmart project.

```cmd
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest update:configure
```

Verify that app.json contains the linked project's `extra.eas.projectId` and matching `updates.url` of the form `https://u.expo.dev/<project-id>`. Keep the appVersion runtime policy and both internal APK profiles. Commit the linked configuration.

In the Expo dashboard, set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` for both development and preview. Use the public publishable or anon key only. These values are embedded in the client. Keep .env local for Metro.

For future preview OTA releases, use the preview channel and pass `--environment preview` to EAS Update. Increment expo.version and create a new APK whenever the native runtime changes. Only publish compatible JavaScript and asset updates to an existing runtime.

## Google sign-in on Android and {iOS}

1. In Supabase Authentication, open the Google provider and copy its callback URL (ending in `/auth/v1/callback`).
2. In Google Cloud, configure Google Auth Platform branding and audience. For external testing, add the Gmail addresses of your testers. Create an OAuth client of type **Web application** and enter the Supabase callback as an authorized redirect URI.
3. In Supabase, enable Google with that client ID and client secret. Keep the secret in Supabase only. In Authentication → URL Configuration → Redirect URLs, add exactly `sweatsmart://login`.
4. Start Metro with `npx expo start --dev-client`. Use the installed SweatSmart development app, sign out, and tap **Continue with Google**. Test cancellation, first-time onboarding, relaunch, and returning sign-in. Verify email login still works. Expo Go does not own this app scheme.

Before inviting other users, review your email verification settings. With Confirm email disabled, password signup does not verify ownership. Supabase can automatically link accounts with the same email. Enable email confirmation before public testing and review existing accounts.
