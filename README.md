# FinLife 💰 — Personal Expense Tracker
> Built for Suresh | Android | Tactile Maximalism UI

---

## Quick Start

### Prerequisites
- [Bun](https://bun.sh) installed
- [Node.js](https://nodejs.org) v18+
- [Expo CLI](https://expo.dev)
- Android device or emulator
- [EAS CLI](https://docs.expo.dev/eas/) for builds

### 1. Install Dependencies
```bash
bun install
```

### 2. Set Up Firebase (Required for cloud sync)
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create project → **"FinLife"**
3. Add Android app → package: `com.suresh.finlife`
4. Download `google-services.json` → place in project root (`/finlife/`)
5. Enable **Firestore Database** (start in test mode)
6. Enable **Authentication → Google Sign-in**
7. Copy your config into `firebase/config.ts`

### 3. Start Development
```bash
bun run android
```

### 4. Build APK
```bash
eas build --platform android --profile preview
```

---

## Project Structure
```
finlife/
├── app/
│   ├── _layout.tsx          # Root layout (GestureHandler, SafeArea)
│   └── (tabs)/
│       ├── _layout.tsx      # Tab bar with squishy + FAB
│       ├── index.tsx        # 🏠 Dashboard
│       ├── add.tsx          # ➕ Add Expense (Manual/Voice/SMS/OCR)
│       ├── reports.tsx      # 📊 Monthly Reports + Export
│       └── settings.tsx     # ⚙️ Settings + Firebase sync
├── components/
│   ├── SquishyButton.tsx    # Jelly/clay tactile button
│   ├── GlossCard.tsx        # High-gloss frosted card
│   ├── BalancePill.tsx      # Hero balance display
│   ├── CategoryPieChart.tsx # 3D pie chart with haptics
│   └── BudgetProgressBar.tsx# Animated budget vs actual
├── hooks/
│   ├── useStore.ts          # Zustand + MMKV state
│   ├── useSMSParser.ts      # GPay/Paytm SMS detection
│   ├── useVoiceInput.ts     # Voice expense entry
│   └── useFirebaseSync.ts   # Real-time Firebase sync
├── constants/
│   ├── theme.ts             # Colors, fonts, shadows (Tactile Maximalism)
│   └── budget.ts            # Suresh's pre-configured amounts
└── firebase/
    └── config.ts            # Firebase initialization
```

---

## Your Pre-configured Amounts
| Setting | Value |
|---|---|
| Monthly Salary | ₹55,000 |
| Chit Fund | ₹12,000 (fixed) |
| Gym Fee | ₹700 (fixed) |
| Spendable Pool | ₹42,300 |
| Rent Max | ₹3,000 (variable) |
| Food Budget | ₹8,000 (alert at 80%) |
| Shopping | No cap (tracked) |
| Others | ₹2,000 |

> Edit any of these in **Settings** tab anytime.

---

## Features

### 📊 Dashboard
- Real-time remaining balance with animated progress
- 3D pie chart with haptic feedback
- Fixed deductions summary
- Recent expenses list

### ➕ Add Expense (4 modes)
| Mode | How |
|---|---|
| ✏️ Manual | Type amount → pick category → note |
| 🎙️ Voice | Say "Spent 150 on food at Swiggy" |
| 📱 Auto-SMS | Reads GPay/Paytm SMS automatically |
| 📷 OCR Scan | Camera scans receipt for amount |

### 📊 Reports
- Month navigation (swipe back to previous months)
- Pie chart + budget bars
- Full expense log
- Export to Excel (.xlsx)
- Share as text summary

### ⚙️ Settings
- Edit all budget amounts in-place
- Google Sign-in for Firebase sync
- Budget alert notifications

---

## Design System — Tactile Maximalism
- **Dark navy** base (#0A0E1A)
- **Neon green** accent (#00FF88)
- **Chrome** highlights (#C0C8D8)
- **Jelly buttons** — spring bounce with Reanimated 3
- **Gloss cards** — inner highlight + chrome border
- **3D pie chart** — extruded shadow + glow

---

## Adding SMS Permission (Android)

In `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.RECEIVE_SMS"/>
<uses-permission android:name="android.permission.READ_SMS"/>
```

> **Note:** Google Play restricts SMS permission. For personal sideloaded APK, this works fine.

---

## Tech Stack
| Library | Purpose |
|---|---|
| React Native + Expo 52 | Framework |
| Bun | Package manager + runtime |
| Expo Router | File-based navigation |
| Zustand + MMKV | State + local storage |
| React Native Reanimated 3 | Squishy animations |
| Firebase Firestore | Cloud sync |
| react-native-svg | Custom pie chart |
| @react-native-voice/voice | Voice input |
| expo-camera | Receipt scanning |
| xlsx | Excel export |
| date-fns | Date formatting |
