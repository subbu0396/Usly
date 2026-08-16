# WeSpace — Stage 1

Tap an emoji, your partner gets a full-screen "I miss you" / "I love you" alert.

## What's built

- Email/password auth, invite-code pairing (`src/screens/AuthScreen.tsx`, `PairingScreen.tsx`)
- Home screen with the two emoji buttons (`src/screens/HomeScreen.tsx`)
- Firestore-backed nudges + a Cloud Function that delivers them via FCM (`functions/src/index.ts`)
- Client-side full-screen alert rendering via `notifee` (`src/firebase/messaging.ts`, `src/screens/AlertScreen.tsx`)

## One-time setup (manual — needs your accounts)

1. **Create a Firebase project** at https://console.firebase.google.com, then in Project Settings:
   - Add an iOS app with bundle ID `com.wespace.app` → download `GoogleService-Info.plist` → place it at the repo root.
   - Add an Android app with package `com.wespace.app` → download `google-services.json` → place it at the repo root.
   - Enable **Authentication → Email/Password**, **Firestore Database**, and **Cloud Messaging**.
   - Both files are gitignored — don't commit them.

2. **Log in to the Firebase CLI and deploy rules + functions:**
   ```
   npm install -g firebase-tools
   firebase login
   firebase use --add          # pick your Firebase project
   firebase deploy --only firestore:rules,functions
   ```

3. **Log in to Expo/EAS** (needed because push notifications and native Firebase modules require a dev client, not Expo Go):
   ```
   npx eas login
   npx eas build:configure
   npx eas build --profile development --platform android   # or ios
   ```
   Install the resulting build on two physical devices (or one device + simulator — iOS simulators can't receive push).

4. **Run the app:**
   ```
   npx expo start --dev-client
   ```

## Try it

1. Sign up on Device A, generate an invite code, share it.
2. Sign up on Device B, enter the code to pair.
3. On Device A, tap an emoji — Device B should get the full-screen alert (lock-screen takeover on Android, immediate on-open on iOS — see the platform note in the plan for why iOS can't do a true lock-screen takeover without misusing CallKit).

## Known gaps to close before this feels production-ready

- No password reset / email verification flow yet.
- Firestore rules trust `partnerUid == null` as the "open invite" check — fine for stage 1, but revisit before scaling past testing.
- No rate limiting on nudges (someone could spam their partner) — add a cooldown if that becomes annoying in practice.
