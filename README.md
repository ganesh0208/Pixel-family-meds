# Pixel Family Meds

A React Native (Expo SDK 58) app for tracking daily family medicine and vitamin schedules with lightweight RPG progression and Supabase sync.

Each family member creates their own account, joins a shared family group with an invite code, and checks off their own daily doses while keeping an eye on everyone else's progress.

## Features

- **Family groups & invite codes**: Create a new family or join an existing one with a short invite code (handled via the `join_family` Postgres RPC).
- **Owner-only checklist**: All party members can see today's schedule and completion status, while only the person who added a medicine can check it off, edit it, or remove it (enforced in both the app and Supabase RLS policies).
- **Custom pixel-art avatars**: 12 built-in 8x10 pixel-grid characters rendered natively with React Native `View` cells (`src/utils/avatars.ts` and `src/components/PixelAvatar.tsx`).
- **XP, streaks, and badges**: Progression is derived directly from the last 30 days of `dose_logs` (+10 XP per completed dose, +25 XP bonus for finishing all quests in a day, 100 XP per level, current/best streaks, a 7-day log, party leaderboard, and 7 achievements).
- **Local daily reminders & haptics**: Optional per-device daily notification scheduling for your own active medicines via `expo-notifications`, plus haptic feedback via `expo-haptics`.
- **Realtime sync**: Subscribes to `family_members`, `medicines`, and `dose_logs` changes via Supabase Realtime.

## Tech Stack

- **Mobile**: React Native 0.88, React 19.3, Expo SDK 58, TypeScript
- **Navigation**: React Navigation (`bottom-tabs` + `native-stack`)
- **Backend**: Supabase (Auth, Postgres with RLS, Realtime)
- **Storage & Device**: `expo-secure-store`, `expo-notifications`, `expo-haptics`, `expo-clipboard`

## Setup

### 1. Prerequisites

- Node.js (LTS)
- Expo Go on iOS or Android (or an emulator/simulator)
- A Supabase project

### 2. Configure Supabase

1. Open your project in the Supabase Dashboard and go to **SQL Editor**.
2. Paste the contents of `supabase.sql` and run it. This creates the `families`, `family_members`, `medicines`, and `dose_logs` tables, row-level security policies, and the `join_family` function.
3. Optional for faster testing: under **Authentication -> Sign In / Providers**, make sure the **Email** provider and new user signups are enabled, and disable **Confirm email** if you want accounts to sign in immediately without email links.
4. Optional for realtime updates: under **Database -> Replication**, enable realtime for `family_members`, `medicines`, and `dose_logs`.

### 3. Environment Variables

Copy `.env.example` to `.env` in the project root and add your Supabase project URL and publishable/anon key:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Install and Run

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS). To run TypeScript checks:

```bash
npm run typecheck
```

## App Structure

- `App.tsx` handles auth/onboarding state gating and sets up the four main tabs:
  - **Party** (`DashboardScreen`): Daily family completion overview, party member progress cards, prioritized quests, and invite code.
  - **Quests** (`QuestsScreen` + `AddEditMedicineScreen`): Full checklist with member filters, status badges (`TAKEN`, `DUE SOON`, `UPCOMING`, `OVERDUE`), and modal forms to add, edit, or archive your own medicines.
  - **Rewards** (`RewardsScreen`): Level/XP bar, current and best streaks, 7-day completion log, party leaderboard, and badges.
  - **Hero** (`SettingsScreen`): Profile editor (display name and avatar), local reminder toggle, invite code copy card, and sign out.
- `src/hooks/useAuth.ts` and `src/hooks/useFamily.ts` manage Supabase sessions, CRUD actions, 30-day log fetching, and realtime subscriptions.
- `src/utils/gamification.ts` computes XP, levels, streaks, and achievements client-side from `dose_logs` so no extra database tables are required.

## Disclaimer

This app tracks self-reported adherence for family coordination and does not verify actual medication intake. Always follow instructions from a healthcare professional.
