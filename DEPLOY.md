# Vercel Deployment Guide

## Option 1: GitHub Integration (Recommended)

1. **Push to GitHub:**
```bash
git init
git add .
git commit -m "Initial commit - IP Fingerprint Tracker"
git branch -M main
git remote add origin https://github.com/yourusername/your-repo-name.git
git push -u origin main
```

2. **Deploy to Vercel:**
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository
- Click "Deploy"

## Option 2: Vercel CLI

1. **Install Vercel CLI:**
```bash
npm i -g vercel
```

2. **Deploy:**
```bash
vercel --prod
```

## Option 3: Drag & Drop

1. **Zip your project files**
2. **Drag and drop** to [vercel.com](https://vercel.com)

## Environment Variables (Optional)

If you want to hide your Supabase credentials:
- In Vercel dashboard → Settings → Environment Variables
- Add: `SUPABASE_URL` and `SUPABASE_ANON_KEY`
- Update `js/config.js` to use `process.env.SUPABASE_URL`

## After Deployment

Your site will be live at: `https://your-project-name.vercel.app`

The IP detection will automatically work with real APIs once deployed!
