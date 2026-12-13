# TaskLy — Telegram Mini App

TaskLy is a Telegram Mini App with a Python bot, Cloudflare Pages frontend/API, and Supabase data storage.

## Stack
- React + Vite (web/)
- Cloudflare Pages Functions (web/functions/api/)
- Python + aiogram (main.py)
- Supabase PostgreSQL
- Render background worker

## Current status

**Implemented**
- Telegram WebApp initData HMAC verification on the server
- Required-channel membership check
- Profile and wallet record initialization
- Active task listing
- Admin-only task create, update, delete and list
- Preview UI for Math Quiz, Lucky Spin, Scratch Card and Cashout
- Automated frontend build, Pages Function syntax and Python syntax checks

**Preview / not real earning yet**
- Math Quiz, Spin and Scratch rewards are local demo state; no server-side daily limits or wallet credits
- Video ads are not connected to an ad network
- Telegram task proof submission and approval are not implemented
- Web Surf, Leaderboard, Daily Check-in and referral rewards are not implemented
- Withdrawals are disabled; no payout or payment gateway is connected

Do not advertise preview amounts as payable cash. Real rewards require server-side validation, an auditable wallet ledger, abuse prevention, and compliant payment arrangements.

## Environment variables

### Cloudflare Pages
- BOT_TOKEN — Secret
- SUPABASE_URL — Project URL
- SUPABASE_SERVICE_ROLE_KEY — Secret; server-side only
- ADMIN_TELEGRAM_IDS — comma-separated Telegram numeric IDs

### Render
- BOT_TOKEN
- SUPABASE_URL
- SUPABASE_SERVICE_ROLE_KEY

Never expose the service-role key in browser code or commit real credentials.

## Local development

    cd web
    npm install
    npm run dev
    npm run build

For the bot:

    pip install -r requirements.txt
    python main.py

## Database
For a new Supabase project, run supabase/schema.sql.
For the existing six-table project, use the one-time migration under supabase/migrations/ only if it has not already been applied.

## Automated checks
GitHub Actions runs:
- Vite production build
- Cloudflare Pages Function JavaScript syntax checks
- Python bot syntax compilation