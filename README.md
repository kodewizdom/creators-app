# Creators.app — Creator Onboarding & Bookings Frontend

Frontend implementation of the **Creators.app** Creator Registration, Onboarding Website Customizer, and 1:1 Call Bookings flows built with React, TypeScript, Vite, Tailwind CSS, React Router, and Phosphor Icons.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 with Figma typography (`Geist`, `Inter`, `Figtree`, `DM Sans`, `Urbanist`) and exact color/elevation tokens
- **Routing:** `react-router-dom` v7 (with `vercel.json` SPA catch-all rewrite)
- **Icons:** `@phosphor-icons/react`
- **State Persistence:** Client-side mock database in `localStorage` (`creators_app_users` and `creators_app_session`) via `AppContext`

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Verify lint & production build:
   ```bash
   npm run lint
   npm run build
   ```

---

## Implemented Flows & Routes

| Route | Flow / Screen |
| --- | --- |
| `/` | Lo-Fi Creator Landing Page |
| `/auth` | Sign In / Sign Up switcher (Email & Phone modes + Google/Apple mock OAuth) |
| `/auth/login` | Existing account password verification |
| `/auth/signup` | New account password creation with strength rules |
| `/auth/forgot-password` & `/auth/check-inbox` | Password reset request & check-your-inbox recovery screens |
| `/auth/otp` | 6-digit OTP verification with auto-advance, paste, and 30s resend countdown |
| `/onboarding/profile` | Profile completion with username availability check & interactive photo cropper modal |
| `/onboarding/website` | Live 3-column creator page preview with Color & Font customizer |
| `/bookings` | Bookings First-Time Intro (`C0`) -> Calls Dashboard (`C1`, `C23` side panel, `C36` decline modal, `C32` refunded toast + undo, `C48` 10-min join window, `C49` upcoming more menu, `C50` call started state) |
| `/bookings/availability` | Availability & Pricing editor with weekly slots, `Copy hours` popover, `Add unavailable days` modal, save loading/toast (`C40`/`C40b`), and unsaved-changes leave/tab guards (`C41`/`C42`) |

---

## Demo Test Credentials

All authentication, onboarding, and bookings flows run locally with no backend required:

- **Existing creator (skips `3f`/`3g` onboarding and goes directly to Calls `/bookings`):**
  - **Email:** `aanya@example.com`
  - **Password:** `Password@123`
  - **Phone:** `+91 98765 43210`
  - **OTP:** `123456`
- **New creator (full flow: Auth -> Profile Completion `3f` -> Website Builder `3g` -> Bookings Intro `C0`):**
  - Enter **any new email address** or **any new phone number**
  - **Mock OTP for phone verification:** `123456`
- **Reserved/taken usernames for validation testing:** `aanya`, `admin`, `creator`, `creators`

---

## Testing Time-Sensitive States with Demo Controls

A subtle, **collapsed-by-default `"Demo Controls"` pill** is anchored in the bottom-left corner of dashboard views (`/bookings` and `/bookings/availability`). Click **Demo Controls** to expand reviewer shortcuts in one click:

- **Calls State:** Switch between `Default (C1)`, `10 min before (C48)`, and `Call started (C50)`
- **Notifications:** Trigger or clear the global top-right floating alerts — `Show 10-min banner (C51)` and `Show Call Started banner (C51b)` — across any dashboard page with working Dismiss/Snooze and Lobby/Join actions
- **Flow Shortcuts:**
  - `Show First-Time Intro (C0)` — preview the new-creator Bookings intro screen
  - `Go to Sign In (/auth)` — jump directly to authentication
  - `Reset Demo Data` — resets `localStorage` back to the pre-seeded `aanya@example.com` user and restores initial calls/availability state
