# Quick Setup Guide

## 1. Install Dependencies
```bash
npm install
```

## 2. Set Up Supabase
1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Go to Project Settings > API
4. Copy Project URL and anon key
5. Run SQL from `supabase-schema.sql` in Supabase SQL Editor
6. Update `js/config.js` with your credentials

## 3. Run Development Server
```bash
npm run dev
```

## 4. Deploy
Deploy to any static hosting (Vercel, Netlify, GitHub Pages, etc.)

## Important Notes
- Replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY` in `js/config.js`
- The app works in localStorage mode if Supabase is not configured
- All tracking is client-side and serverless
