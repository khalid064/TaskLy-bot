# TaskLy Mini App

React + Vite starter UI for a Telegram Mini App.

## Local preview
```bash
cd web
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Important integration notes
- Telegram WebApp SDK is loaded in `index.html`.
- The UI reads Telegram's display name only for presentation.
- Do not trust `initDataUnsafe` for identity, balances, task completion, or rewards.
- Before enabling real accounts, tasks, referrals, or wallet actions, verify Telegram `initData` on a trusted backend and enforce authorization there.
- Supabase service-role credentials must remain on the private server. The publishable key alone does not authenticate a Telegram user.
- Current balances and task pages are preview placeholders, not live financial records.