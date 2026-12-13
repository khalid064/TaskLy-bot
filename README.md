# TaskLy Telegram Bot

Starter bot for the TaskLy microtask and rewards platform.

## Current starter features
- Telegram user registration
- Main menu and dashboard
- Available task listing
- Wallet summary
- Referral link display (no referral crediting yet)
- Help and rules page

## Stack
- Python + aiogram
- Supabase PostgreSQL
- Render background worker

## Setup
1. Create a Supabase project.
2. Open the SQL Editor and run `supabase/schema.sql`.
3. Copy `.env.example` to `.env` and fill in the credentials.
4. Install dependencies: `pip install -r requirements.txt`.
5. Start locally: `python main.py`.

## Environment variables
- `BOT_TOKEN`: Telegram BotFather token.
- `SUPABASE_URL`: Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only service role key.

Never commit real credentials. Keep the service-role key only in Render's private environment variables.

## Important
This is an initial development scaffold, not a production payment system. Task verification, referral validation, wallet ledger, withdrawal review, and admin dashboard are not implemented yet. Do not accept deposits or collect withdrawal fees in this starter build. Any real payment operations require appropriate adult supervision and compliant payment-provider arrangements.
