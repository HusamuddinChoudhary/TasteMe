# TasteMe — Bombay Pune Chowpatty Cuisine

A mobile-wrappable (PWA / WebView ready) 5-slot restaurant web application for **TasteMe** (*Good Food · Good Mood*), 100% pure vegetarian Bombay & Pune chowpatty cuisine since 1992.

## Features (5-Slot Architecture)

1. **Home** — Brand story since 1992 (NIBM Road, Pune & GCC expansion), interactive rotating signature dish wheel, 1990s Pune archival photo strips, Set Your Own Table builder, Cream Bowl & Shakes reel, 3D menu book, customer reviews, and GCC/Pune locations map.
2. **Scan QR & Menu** — Camera table QR scanner (`BarcodeDetector` + `jsQR` fallback) and quick table QR stickers (`T01`–`T08`) that link the table and redirect directly to the full 69-item TasteMe digital menu.
3. **Track Order & Stripe Payment** — Live KDS order timeline (*Order Placed → Sent to Kitchen → Cooking → Ready → Served*), GST bill breakdown, and **Stripe Checkout** integration (via Supabase Edge Function or Payment Link, plus Cash at Table / Pay at Counter).
4. **Help & Support** — One-tap **Call Waiter** table pings, guest Wi-Fi details, and a **Feedback & Complaint** form.
5. **Profile & Auth** — **Clerk** authentication + **Supabase** PostgreSQL synchronization (`profiles`, `orders`, `waiter_calls`, `feedback`) with realtime order status updates.

## Setup

1. Run `supabase_schema.sql` in your Supabase SQL Editor to create the tables and enable Realtime.
2. Deploy `supabase/functions/create-stripe-checkout/index.ts` and set `STRIPE_SECRET_KEY` for live Stripe Checkout sessions.
3. Open the app (`index.html`) and add your **Clerk**, **Supabase**, and **Stripe** keys under **Profile → Keys** (or in `data.js`).
