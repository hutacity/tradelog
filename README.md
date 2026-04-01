# TradeLog — Trading Backtest & Journal App

A dark, data-dense trading journal and backtest tracker. Bloomberg terminal aesthetic. 100% free, runs in your browser. No server, no database, no subscriptions.

## Features

- **Dashboard** — equity curve, KPIs (P&L, win rate, profit factor, R:R, drawdown), recent backtests, live journal feed
- **Backtests** — full form with 7 sections: basic info, capital/sizing, 12+ performance stats, strategy rules, trade samples, screenshots, notes & rating
- **Live Journal** — log trades and notes per account, emotion tracking, tags, screenshot uploads, weekly stats sidebar
- **Strategies** — strategy library linked to backtests
- **Accounts** — manage multiple live/funded/paper accounts with P&L tracking
- **Settings** — export/import JSON backup, clear data

All data is stored in **localStorage** — private, offline, no signup needed.

---

## Deploy to GitHub Pages (free)

### Step 1 — Create a GitHub account
Go to https://github.com and sign up (free).

### Step 2 — Create a new repository
1. Click **+** → **New repository**
2. Name it: `tradelog` (or anything you want)
3. Set to **Public**
4. Click **Create repository**

### Step 3 — Upload your files
1. On the repo page, click **uploading an existing file**
2. Drag and drop ALL files maintaining this structure:
   ```
   index.html
   css/
     main.css
   js/
     storage.js
     dashboard.js
   pages/
     backtest.html
     journal.html
     strategies.html
     accounts.html
     settings.html
   ```
3. Click **Commit changes**

### Step 4 — Enable GitHub Pages
1. Go to **Settings** tab in your repo
2. Scroll to **Pages** in the left sidebar
3. Under **Source**, select **Deploy from a branch**
4. Branch: `main`, folder: `/ (root)`
5. Click **Save**

### Step 5 — Access your app
After ~1 minute your app will be live at:
```
https://YOUR-USERNAME.github.io/tradelog/
```

Bookmark it. That's your permanent link.

---

## Data Backup

Go to **Settings** page inside the app → **Export JSON** to download a backup file.
To restore: **Import JSON** on any device.

> ⚠️ localStorage is browser-specific. If you clear your browser data, you'll lose entries.
> Export regularly, or after every session.

---

## Local Use (no GitHub needed)

Just open `index.html` directly in your browser. Everything works offline.
