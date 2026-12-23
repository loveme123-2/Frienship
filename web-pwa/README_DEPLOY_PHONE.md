# FRIENDSHIP Web PWA — Samsung Galaxy A03 Guide (No Computer Needed)

This folder (`web-pwa/`) is a completely separate React + TypeScript Progressive Web App (PWA) version of **FRIENDSHIP**. Your existing Android app outside this folder is untouched.

## What's Included
- Blue-and-white theme + Dark mode
- Instant English & বাংলা language switching
- Welcome, Login, Sign Up & Quick Demo Account
- Home Feed with text + photo posts, animated likes & comments
- Friend search, send/receive/accept/decline/remove requests
- Private chat interface (clearly labeled local demo mode)
- Notifications & mark-all-read
- User profile with avatar upload, bio editing & own posts
- Installable PWA (`manifest.webmanifest`, `sw.js`, custom icons)
- Firebase-ready layer (`src/services/firebaseAdapter.ts` & `.env.example`)
- Free hosting configs (`vercel.json` and `public/_redirects`)

## Deploy from Your Samsung Galaxy A03 (Free, No Computer)

1. **Push to GitHub from AI Studio**
   - In AI Studio, tap the **GitHub** button to save this project to your free GitHub account.

2. **Deploy Free on Vercel (recommended)**
   - Open Chrome on your Samsung Galaxy A03 and go to **https://vercel.com**.
   - Sign in with **Continue with GitHub**.
   - Tap **Add New → Project** and select your FRIENDSHIP repository.
   - IMPORTANT: Under **Root Directory**, tap **Edit** and choose **`web-pwa`**.
   - Leave Framework as **Vite** (build command: `npm run build`, output: `dist`).
   - Tap **Deploy**. Wait ~1 minute and copy your free `https://...vercel.app` link!

   *(Alternative: **https://app.netlify.com** — connect GitHub, set **Base directory** to `web-pwa`, Build command `npm run build`, Publish directory `dist`.)*

3. **Install FRIENDSHIP on Your Home Screen**
   - Open your new `https://...vercel.app` link in **Chrome** on your Samsung Galaxy A03.
   - Tap the **Install App** button inside FRIENDSHIP (or tap Chrome's `⋮` menu → **Install app** / **Add to Home screen**).
   - FRIENDSHIP will appear on your home screen with its custom blue icon and open full-screen like a native app!

## Connecting Firebase Later (Optional)
Demo Mode works immediately without Firebase. When you're ready for real online accounts & messages:
1. Create a free Firebase Web App in Firebase Console (Spark plan).
2. Add the `VITE_FIREBASE_*` variables from `.env.example` into Vercel → Project Settings → Environment Variables.
3. Follow the notes inside `src/services/firebaseAdapter.ts`.
