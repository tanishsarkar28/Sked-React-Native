<p align="center">
  <img src="https://sked-gold.vercel.app/assets/banner.jpg" alt="SKED — Never Miss A Class Again" width="100%" />
</p>

<h1 align="center">SKED<span>.</span> — React Native</h1>

<p align="center">
  <strong>Never Miss A Class Again</strong><br/>
  A 100% on-device React Native (Expo + TypeScript) port of <strong>SKED</strong> — featuring a live airport-style departures board, MTE/ETE exam countdown radar, 1-tap hostel leave engine, and a pure TypeScript ISO/IEC 15417 Code-128 turnstile gate pass.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React%20Native-0.88-FF6B1A?style=for-the-badge&logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/Expo-SDK%2058-0A0A0A?style=for-the-badge&logo=expo&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Privacy-100%25%20On--Device-22C55E?style=for-the-badge" />
</p>

---

## 🎯 Overview

**SKED (React Native)** is the cross-platform TypeScript implementation of [Sked](https://sked-gold.vercel.app/), built to demonstrate clean mobile architecture, zero-backend on-device parsing, hardware-scannable SVG barcode generation, and a high-contrast mechanical departures-board UI.

> **For Reviewers & Interviewers:** Tap **`EXPLORE DEMO MODE`** on the login screen to instantly seed a full weekly LPU timetable, MTE/ETE exam datesheet, and an active hostel gate pass with a scannable Code-128 barcode — no university credentials required.

---

## ✨ Key Features

### 📋 Live Departures Board (`HOME` & `CLASSES`)
- Inspired by European airport departures boards with real-time **`NOW. ON GOING`** and **`NEXT DEPARTURE`** spotlight cards.
- Automatic timing state derivation every 30 seconds:
  - **`ON GOING`** (`#10B981` Green) — currently active lecture/lab
  - **`UPCOMING`** (`#FF8533` Orange) — next scheduled departure today
  - **`PENDING`** (`#818CF8` Indigo) — later classes
  - **`OVER`** (`#71717A` Grey) — concluded classes
- Detects **Make-Up / Adjustment** classes automatically and highlights them with a dedicated `MAKE-UP` badge.
- **Sunday Chill Mode**: Automatically replaces the academic board with a relaxed Sunday state.

### 🎯 Exam Countdown Radar (`EXAMS`)
- Tracks Mid-Term (`MTE`) and End-Term (`ETE`) examinations with a **Hero Exam Radar** showing the next exam and live countdown (`TODAY`, `TOMORROW`, `IN X DAYS`).
- Displays room numbers, seat allocations, and reporting time alerts.
- Instant filter chips: `ALL`, `UPCOMING`, and `OVER`.

### 🎫 1-Tap Hostel Leave & Code-128 Gate Pass (`LEAVE` & `PASS`)
- View Day & Night leave balances and recent leave history.
- Apply for Day Leave, Day Extended, or Night Leave in one tap and immediately generate an offline-ready digital gate pass.
- **Pure TypeScript Code-128 (Subset B) Encoder**: Implements ISO/IEC 15417 checksums and bar patterns from scratch and renders crisp vector bars via `react-native-svg` for hardware laser turnstile scanners.
- Includes a live security clock and a toggle to open the official UMS Leave Slip WebView portal.

### 🛡️ On-Device UMS SSO Bridge (`UmsAuthBridgeModal`)
- Connects directly to `https://ums.lpu.in/lpuums/` inside a sandboxed `WebView` with injected JavaScript extraction.
- **Zero external proxy servers** — credentials and HTML parsing stay 100% on the user's device, preventing LPU Touch single-session conflicts.

---

## 🏗️ Architecture

```
sked-react-native/
├── App.tsx                             # Font loading, auth gate, UMS bridge orchestration
├── src/
│   ├── theme/
│   │   └── theme.ts                    # Ink/Slab/Blaze palette, Barlow Condensed & Inter tokens
│   ├── models/
│   │   ├── classEntry.ts               # Timetable entry model & real-time timing state logic
│   │   ├── examItem.ts                 # Multi-format exam date parser & countdown helpers
│   │   └── leaveModels.ts              # Leave balance, records, profile & gate pass types
│   ├── services/
│   │   ├── code128Encoder.ts           # Zero-dependency ISO/IEC 15417 Code-128B encoder
│   │   ├── timetableParser.ts          # On-device UMS HTML timetable extractor
│   │   ├── examParser.ts               # On-device exam datesheet & seating parser
│   │   └── storageService.ts           # AsyncStorage offline cache & demo data seeder
│   ├── data/
│   │   └── demoData.ts                 # Realistic LPU schedule, exams & gate pass fixtures
│   ├── components/
│   │   ├── ClassCard.tsx               # Departures-board class card with status bar
│   │   ├── BarcodeSvg.tsx              # Vector Code-128 barcode renderer (react-native-svg)
│   │   ├── UmsAuthBridgeModal.tsx      # Direct WebView SSO bridge with JS HTML extraction
│   │   └── AboutDeveloperModal.tsx     # Developer info & architecture summary modal
│   └── screens/
│       ├── LoginScreen.tsx             # UMS sign-in + 1-tap Interview Demo Mode
│       ├── DashboardScreen.tsx         # Main tab shell, Home departures board & Classes view
│       ├── ExamScreen.tsx              # Exam Radar hero card & MTE/ETE filterable list
│       ├── LeaveScreen.tsx             # Leave balances, 1-tap application & history
│       └── LeaveSlipScreen.tsx         # Live digital gate pass + UMS portal WebView toggle
```

---

## 🎨 Design System

Built around a logo-anchored visual identity: **Blaze orange on Ink near-black** with sharp mechanical radii (`4px` inputs, `6px` cards).

| Token | Hex | Role |
|:---:|:---:|:---|
| **Ink** | `#0A0A0A` | Primary canvas background |
| **Slab** | `#141414` | Card & surface elevation |
| **Rule** | `#252525` | Hairline borders & dividers |
| **Chalk** | `#E8E6E3` | Primary off-white text |
| **Slate** | `#7A7774` | Secondary metadata text |
| **Blaze** | `#FF6B1A` | Single chromatic accent |

- **Display Typography**: `BarlowCondensed_700Bold`
- **Body & Tabular Times**: `Inter` with `tabular-nums`

---

## 🚀 Getting Started

### Prerequisites
- Node.js `>= 18`
- Expo Go app on iOS/Android (or Android Studio / Xcode simulator)

### Installation & Run
```bash
git clone https://github.com/tanishsarkar28/Sked---React-Native-.git
cd Sked---React-Native-
npm install
npx expo start
```

Scan the QR code with **Expo Go** (Android/iOS) or press `a` / `i` to launch in an emulator, then tap **`EXPLORE DEMO MODE`** on the login screen.

### Type Check
```bash
npx tsc --noEmit
```

---

## 🧠 Engineering Highlights

1. **Zero-Dependency Code-128 Barcode Engine**: Implemented ISO/IEC 15417 Subset B encoding (start code `104`, modulo-103 checksum, stop pattern `106`, and quiet zones) directly in TypeScript (`src/services/code128Encoder.ts`) and rendered via `react-native-svg`.
2. **Offline-First Resilience**: All timetable, exam, and gate pass data are persisted in `AsyncStorage` so students can view schedules and scan turnstiles even during UMS peak-hour outages.
3. **Pure On-Device HTML Parsing**: Custom regex/DOM-agnostic extractors (`timetableParser.ts`, `examParser.ts`) parse raw UMS HTML tables directly on the client without any backend server.

---

<p align="center">
  Built with ❤️ by <a href="https://github.com/tanishsarkar28">Tanish Sarkar</a> • <a href="https://sked-gold.vercel.app/">sked-gold.vercel.app</a>
</p>
