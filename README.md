# Workout Tracker - Android App

A React Native Android app for the 16-Week Boxing + Strength Program. All data is stored locally using SQLite (no backend, no account required).

## Tech Stack

- **React Native** via Expo SDK 51
- **SQLite** via `expo-sqlite` (Android internal storage)
- **React Navigation** (bottom tabs + stack)
- **react-native-chart-kit** for progress charts

## Setup

### Prerequisites
- Node.js 18+
- Android Studio (for running on device/emulator)
- Expo CLI: `npm install -g expo-cli`

### Install & Run

```bash
cd WorkoutTracker
npm install
npx expo start
```

Then press **A** to open on Android emulator, or scan the QR code with **Expo Go** app on your phone.

### Build APK (for direct install)

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

This creates a `.apk` you can install directly on any Android device.

## Features

- **16-Week Program** — 4 progressive phases (Foundation → Work Capacity → Strength → Peak)
- **Workout Tracking** — Exercise checklist with set counter and performance logs
- **Boxing Curriculum** — Shadowboxing, footwork, HIIT, bag work progressions
- **Diet Checklist** — Training vs Rest day meal plans with calorie/protein targets
- **Water Tracker** — Daily glass counter with visual progress
- **Daily Notes** — Journal entries per day with history
- **Weekly Review** — Star rating + reflection every Sunday
- **Progress Stats** — Bar charts, streaks, phase progress, weekly breakdown
- **Day Navigator** — Jump to any week/day in the 16-week program
- **Workout Timer** — Countdown timer with presets for rest intervals

## Data Storage

All data is stored in SQLite on your device at Android's internal app storage. No internet connection required. Data persists across app restarts. Reset available in Settings.

## Database Schema

- `settings` — app settings (start date, water target, etc.)
- `workout_completions` — per-exercise completion with sets and log notes
- `meal_completions` — per-meal-item completion
- `water_tracking` — daily glass count
- `daily_notes` — journal entries
- `weekly_reviews` — Sunday star ratings and reflections
