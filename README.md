# MoneyWise — Smart Pocket Money & Savings Tracker
IAIB 2026 screening project. A no-login, no-backend web app for students to track pocket money, expenses and savings goals in ₹. Data lives in browser LocalStorage.

**Problem:** students rarely know where pocket money goes or how much to save daily to reach a goal.

## Features
Add/edit/delete transactions with validation (F1–F3) · saved history · search, category, type, date-range and Today/Last 7 Days/This Month filters (F4) · savings goals with remaining amount, %, days left and required daily savings, dashboard with three charts (F5) · smart alerts recalculated from live data (F6) · monthly budget, no-spend streak, badges, Money Coach (rule-based, no AI API), daily/weekly/monthly analytics, CSV export/import, light/dark theme, removable demo data.
Goal savings are tracked separately from the account balance.

## Stack
React 18, Vite 5, Recharts, plain CSS (Inter font via Google Fonts), LocalStorage.

## Structure
`src/App.jsx` (all pages and components) · `src/utils/calc.js` (all calculations, validation, CSV) · `src/index.css` · `public/` · `vercel.json`, `netlify.toml` (SPA routing).

## Run
```
npm install
npm run dev      # development
npm run build    # production build into dist/
npm run preview
```

## Deploy
**Vercel:** import the GitHub repo; framework Vite; build `npm run build`; output `dist`.
**Netlify:** import the repo; `netlify.toml` sets build and SPA redirect.

## Publish to GitHub
```
git init && git add . && git commit -m "MoneyWise"
git branch -M main
git remote add origin https://github.com/<you>/moneywise.git
git push -u origin main
```

## Screenshots
Add images to `public/screens/` and link them here.

## Testing
See the testing status in the delivery notes; update this section with what you personally verify (add, edit, delete, persistence, filters, goals, CSV, mobile).

## AI tools and libraries used
Claude (Anthropic) generated the code. Libraries: React, Vite, @vitejs/plugin-react, Recharts. Fonts: Inter.
