# Workout Blueprint - Android App

[![Android](https://img.shields.io/badge/Platform-Android%20(SDK%2036)-green.svg)](https://developer.android.com)
[![React Native](https://img.shields.io/badge/React%20Native-0.74.5-blue.svg)](https://reactnative.dev)
[![Expo](https://img.shields.io/badge/Expo%20SDK-51-black.svg)](https://expo.dev)
[![SQLite](https://img.shields.io/badge/Storage-Local%20SQLite%20(Indexed)-orange.svg)](https://docs.expo.dev/versions/latest/sdk/sqlite/)
[![R8 Enabled](https://img.shields.io/badge/R8-Minified%20%26%20Obfuscated-purple.svg)](https://developer.android.com/build/shrink-code)
[![Play Store Ready](https://img.shields.io/badge/Google%20Play-Ready%20(v1.0.0)-success.svg)](file:///g:/Projects/android%20projects/WorkoutTracker/PLAY_STORE_CHECKLIST.md)

A high-performance React Native Android application for precision intelligent training, 16-week periodization, workout logging, nutrition management, and body analytics. Designed with a sleek dark aesthetic, 100% offline-first local SQLite architecture, and strict Google Play Store release compliance.

---

## Key Features

- **16-Week Periodization Roadmap** — 4 progressive training cycles:
  - *Phase 1*: Foundation + Fat Loss (Weeks 1–4)
  - *Phase 2*: Work Capacity (Weeks 5–8)
  - *Phase 3*: Strength + Conditioning (Weeks 9–12)
  - *Phase 4*: Athletic Peak (Weeks 13–16)
- **Collapsible Warm-Up & Cool-Down Checklists** — Multi-movement routines broken into interactive sub-items with rep/duration badges, independent completion tracking, and quick-launch movement timers.
- **Progressive Overload Set Logger** — In-line drawer showing previous session benchmarks (`Last: 50 kg × 10`), set/weight/rep logging, completion micro-haptics, and auto-start rest timer presets (30s, 60s, 90s, 120s).
- **Interactive Workout Timers** — Circular SVG countdown timer with preset intervals and a draggable picture-in-picture (PiP) floating timer widget.
- **Nutrition & Macro Calibrator** — Tailored macro distributions (Protein, Carbs, Fats) and daily caloric targets adapted for Training vs. Rest days.
- **1-Tap Hydration Tracking** — Daily intake counter with quick-add container buttons (`+250ml Glass`, `+500ml Bottle`) and live hydration percentage.
- **Analytics & Weight Tracker** — Weigh-in logs with history modals, BMI calculations, weekly volume load computations, day streaks, and workout completion charts.
- **Dynamic Plan Regeneration & Data Portability** — Change splits, equipment, or frequency anytime; full JSON export and restore capabilities.
- **Pull-to-Refresh & Error Resilience** — Top-level Error Boundary fallback UI and `RefreshControl` across Workout and Diet screens.
- **100% Private & Offline** — Zero backend required; all user data is stored strictly in on-device SQLite databases.

---

## Tech Stack & Architecture

- **Core**: React Native 0.74.5, Expo SDK 51, Hermes JavaScript Engine
- **Storage**: `expo-sqlite` with composite indexing on `(week, day)` across all 6 tables and ACID transaction protection (`db.withTransactionAsync`)
- **Navigation**: `@react-navigation/native` & `@react-navigation/bottom-tabs`
- **Charts & Graphics**: `react-native-svg`, `react-native-chart-kit`
- **UI & Animations**: `react-native-reanimated`, `expo-haptics`, `expo-keep-awake`, `expo-av`
- **Build Toolchain**: Android Gradle Plugin 8.5.2, Gradle 8.8, Kotlin 1.9.24, Java 17/21 compatible

### Project Structure

```
├── android/                  # Native Android project (Gradle build)
│   ├── app/
│   │   ├── release.keystore  # Production signing keystore (workout-tracker-key)
│   │   ├── proguard-rules.pro# R8 obfuscation & shrinker keep rules
│   │   └── build.gradle      # SDK 36, packagingOptions (16 KB), release signing
│   └── gradle.properties     # R8 flags, Hermes flags, suppressUnsupportedCompileSdk
├── assets/                   # App icons, splash screens, notification icons
├── src/
│   ├── components/
│   │   ├── common/           # ErrorBoundary.js, themed fallbacks
│   │   ├── exercise/         # RoutineCard, SetLoggerTable, ExerciseSwapModal, ExerciseNoteModal, ExerciseItem
│   │   ├── onboarding/       # OnboardingProgressBar, StepDate, StepBiometrics, StepTraining, StepNutrition, StepBlueprint
│   │   ├── settings/         # RegeneratePlanModal, BackupRestoreModal, NotesHistoryModal
│   │   ├── timer/            # RingTimer, DraggablePipTimer, WorkoutTimer
│   │   ├── ExerciseItem.js   # Backward-compatible re-export shim
│   │   ├── WorkoutTimer.js   # Backward-compatible re-export shim
│   │   ├── WaterTracker.js   # Quick-add container hydration component
│   │   └── MealItem.js       # Macro-tracked meal component
│   ├── constants/            # Theme tokens, palette, typography
│   ├── context/              # AppContext.js (memoized state, SQLite sync, reloadDayData)
│   ├── database/             # db.js (composite schema indexes, transaction safety, migrations)
│   ├── screens/              # OnboardingScreen, WorkoutScreen, DietScreen, StatsScreen, SettingsScreen
│   └── utils/                # Plan generator, sound cues, date formatters
├── scripts/
│   ├── patch-android-sdk.js  # Android 16/Java 21 null-safety & List.removeLast() compatibility patch
│   └── verify-play-readiness.js # Automated Play Store readiness & 16 KB audit tool
└── PLAY_STORE_CHECKLIST.md   # Step-by-step Google Play Console publishing guide
```

---

## 🚀 Google Play Store Publishing & Release Hardening

The application is fully configured and audited for Google Play Store submission:

| Standard | Implementation | Verification |
| :--- | :--- | :--- |
| **R8 Minification** | `minifyEnabled true`, `shrinkResources true` | Bundle reduced from **~81 MB to 40.37 MB** (~50% size reduction) |
| **R8 Obfuscation** | Comprehensive [`android/app/proguard-rules.pro`](file:///g:/Projects/android%20projects/WorkoutTracker/android/app/proguard-rules.pro) | Mapping generated: [`android/app/build/outputs/mapping/release/mapping.txt`](file:///g:/Projects/android%20projects/WorkoutTracker/android/app/build/outputs/mapping/release/mapping.txt) |
| **16 KB Alignment** | `packagingOptions.jniLibs.useLegacyPackaging false` | AGP 8.5.2 zipflinger uncompressed native library packaging |
| **Permissions** | Sanitized via `tools:node="remove"` | Stripped `RECORD_AUDIO`, `ACCESS_NOTIFICATION_POLICY`, `STORAGE`, `SYSTEM_ALERT_WINDOW` |
| **Cleartext Policy** | `android:usesCleartextTraffic="false"` | Enforced HTTPS |
| **Release Signing** | 2048-bit RSA Keystore (`workout-tracker-key`) | Keystore: [`android/app/release.keystore`](file:///g:/Projects/android%20projects/WorkoutTracker/android/app/release.keystore) |
| **Target SDK** | Android 16 SDK (`compileSdkVersion 36`, `targetSdkVersion 36`) | Backward-compatible down to Android 10 (minSdk 24) |
| **Android <= 14 Fix**| Patched Kotlin `List.removeLast()` call in `react-native-screens` | Zero runtime crashes on Android 10–14 runtimes |

For the complete step-by-step submission checklist, consult [PLAY_STORE_CHECKLIST.md](file:///g:/Projects/android%20projects/WorkoutTracker/PLAY_STORE_CHECKLIST.md).

### Run Local Readiness Audit

To verify the release bundle against Play Store policies at any time:
```bash
node scripts/verify-play-readiness.js
```

---

## 📦 Building Production Artifacts

### 1. Build Production Android App Bundle (.aab)
Required for Google Play Store submission:
```bash
# Windows
cd android
.\gradlew.bat bundleRelease

# macOS / Linux
cd android
./gradlew bundleRelease
```
**Output**: `android/app/build/outputs/bundle/release/app-release.aab` (`40.37 MB`)

### 2. Build Release Standalone APK (.apk)
For direct installation, physical device testing, or QA distribution:
```bash
# Windows
cd android
.\gradlew.bat assembleRelease

# macOS / Linux
cd android
./gradlew assembleRelease
```
**Output**: `android/app/build/outputs/apk/release/app-release.apk`

### 3. Install on Connected Device / Emulator
```bash
adb install android/app/build/outputs/apk/release/app-release.apk
```

---

## 💻 Local Development Setup

### Prerequisites
- **Node.js**: 18+ and npm
- **JDK**: JDK 17 (recommended for React Native 0.74 builds)
- **Android SDK**: Android Studio with Platform SDK 34/36 and Platform Tools

### Getting Started

1. **Clone and install dependencies**:
   ```bash
   git clone <repo-url>
   cd WorkoutTracker
   npm install
   ```
   > *Note: `npm install` automatically triggers `node scripts/patch-android-sdk.js` via `postinstall` to patch third-party libraries for Android 16 and Java 21 compatibility.*

2. **Start the Metro development server**:
   ```bash
   npx expo start
   ```
   - Press **`a`** to open in an Android emulator.
   - Or scan the QR code with **Expo Go** on a physical Android device.

3. **Run native Android debug build**:
   ```bash
   npx expo run:android
   ```

---

## 🛠️ Maintenance & Troubleshooting

| Issue | Resolution |
| :--- | :--- |
| **`NoSuchMethodError: No interface method removeLast()`** | Run `node scripts/patch-android-sdk.js`. This patches Kotlin compiler output on `react-native-screens` when compiling against Android SDK 36. |
| **`Suppressing Compile SDK 36` warning** | Handled in [`android/gradle.properties`](file:///g:/Projects/android%20projects/WorkoutTracker/android/gradle.properties) via `android.suppressUnsupportedCompileSdk=36`. |
| **Permissions service null-safety errors** | Rerun `node scripts/patch-android-sdk.js` to ensure `expo-modules-core` is patched. |
| **R8 Mapping upload in Play Console** | In Google Play Console, go to **App Bundle Explorer > Downloads > ReTrace mapping file** and upload [`android/app/build/outputs/mapping/release/mapping.txt`](file:///g:/Projects/android%20projects/WorkoutTracker/android/app/build/outputs/mapping/release/mapping.txt). |
| **Version Code Collision** | Increment `versionCode` (e.g. 5) and `version` in [`app.json`](file:///g:/Projects/android%20projects/WorkoutTracker/app.json) and [`android/app/build.gradle`](file:///g:/Projects/android%20projects/WorkoutTracker/android/app/build.gradle) before building a new release. |

---

## License

This project is licensed under the MIT License.