import asyncio
import html
import logging
import os

from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart, Command
from aiogram.types import Message, CallbackQuery, InlineKeyboardMarkup, InlineKeyboardButton
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()
logging.basicConfig(level=logging.INFO)

BOT_TOKEN = os.getenv("BOT_TOKEN")
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

if not all([BOT_TOKEN, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY]):
    raise RuntimeError("Set BOT_TOKEN, SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()


def main_menu() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="📋 Available Tasks", callback_data="tasks"),
         InlineKeyboardButton(text="👤 My Dashboard", callback_data="dashboard")],
        [InlineKeyboardButton(text="💰 My Wallet", callback_data="wallet"),
         InlineKeyboardButton(text="👥 Refer & Earn", callback_data="referral")],
        [InlineKeyboardButton(text="ℹ️ Help & Rules", callback_data="help")],
    ])


async def get_profile(telegram_id: int):
    result = await asyncio.to_thread(lambda: supabase.table("profiles").select("*").eq("telegram_id", telegram_id).maybe_single().execute())
    return result.data


@dp.message(CommandStart())
async def start(message: Message):
    user = message.from_user
    payload = (message.text or "").partition(" ")[2].strip()

    await asyncio.to_thread(lambda: supabase.table("profiles").upsert({
        "telegram_id": user.id,
        "username": user.username,
        "first_name": user.first_name or "TaskLy User",
    }, on_conflict="telegram_id").execute())

    await asyncio.to_thread(lambda: supabase.table("wallets").upsert({
        "telegram_id": user.id,
        "available_balance": 0,
        "pending_balance": 0,
        "total_earned": 0,
        "total_withdrawn": 0,
    }, on_conflict="telegram_id", ignore_duplicates=True).execute())

    # Referral tracking will be enabled after the referral validation rules and database
    # constraints are reviewed. Never credit rewards from an unverified start parameter.
    welcome = (
        f"স্বাগতম, {user.first_name or 'User'}! 👋\n\n"
        "TaskLy-তে কাজ সম্পন্ন করে রিওয়ার্ড অর্জনের সুযোগ থাকবে।\n"
        "শুরু করতে নিচের মেনু থেকে একটি অপশন বেছে নিন।"
    )
    await message.answer(welcome, reply_markup=main_menu())


@dp.callback_query(F.data == "dashboard")
async def dashboard(callback: CallbackQuery):
    user = callback.from_user
    profile = await get_profile(user.id)
    if not profile:
        await callback.message.edit_text("প্রথমে /start দিন।", reply_markup=main_menu())
    else:
        await callback.message.edit_text(
            f"👤 <b>My Dashboard</b>\n\n"
            f"নাম: {html.escape(str(profile.get('first_name', 'User')))}\n"
            f"Telegram ID: <code>{user.id}</code>\n"
            "অ্যাকাউন্ট: Active",
            parse_mode="HTML",
            reply_markup=main_menu(),
        )
    await callback.answer()


@dp.callback_query(F.data == "tasks")
async def tasks(callback: CallbackQuery):
    result = await asyncio.to_thread(lambda: supabase.table("tasks").select("id,title,description,reward").eq("status", "active").limit(10).execute())
    rows = result.data or []
    if not rows:
        text = "📋 <b>Available Tasks</b>\n\nএখনো কোনো কাজ প্রকাশ করা হয়নি। পরে আবার দেখুন।"
    else:
        lines = ["📋 <b>Available Tasks</b>"]
        for task in rows:
            title = html.escape(str(task.get("title") or "Task"))
            description = html.escape(str(task.get("description") or ""))
            lines.append(f"\n<b>{title}</b>\n{description}\nরিওয়ার্ড: ৳{task.get('reward', 0)}")
        text = "\n".join(lines)
    await callback.message.edit_text(text, parse_mode="HTML", reply_markup=main_menu())
    await callback.answer()


@dp.callback_query(F.data == "wallet")
async def wallet(callback: CallbackQuery):
    result = await asyncio.to_thread(lambda: supabase.table("wallets").select("*").eq("telegram_id", callback.from_user.id).maybe_single().execute())
    data = result.data or {}
    text = (
        "💰 <b>My Wallet</b>\n\n"
        f"Available: ৳{data.get('available_balance', 0)}\n"
        f"Pending: ৳{data.get('pending_balance', 0)}\n"
        f"Total earned: ৳{data.get('total_earned', 0)}\n"
        f"Withdrawn: ৳{data.get('total_withdrawn', 0)}\n\n"
        "Withdraw request শিগগিরই চালু হবে।"
    )
    await callback.message.edit_text(text, parse_mode="HTML", reply_markup=main_menu())
    await callback.answer()


@dp.callback_query(F.data == "referral")
async def referral(callback: CallbackQuery):
    me = await bot.get_me()
    link = f"https://t.me/{me.username}?start=ref_{callback.from_user.id}"
    await callback.message.edit_text(
        "👥 <b>Refer & Earn</b>\n\n"
        "আপনার Referral Link:\n"
        f"<code>{link}</code>\n\n"
        "শুধু নতুন ও বাস্তব ব্যবহারকারী গণনা করা হবে। Referral reward/withdraw eligibility এখনো সক্রিয় নয়।",
        parse_mode="HTML",
        reply_markup=main_menu(),
    )
    await callback.answer()


@dp.callback_query(F.data == "help")
async def help_page(callback: CallbackQuery):
    await callback.message.edit_text(
        "ℹ️ <b>TaskLy Help & Rules</b>\n\n"
        "• কাজের শর্ত পড়ে তারপর জমা দিন।\n"
        "• ভুয়া তথ্য বা একাধিক অ্যাকাউন্ট গ্রহণযোগ্য নয়।\n"
        "• অনুমোদনের আগে কোনো রিওয়ার্ড নিশ্চিত নয়।\n"
        "• Telegram password বা OTP কখনো দেবেন না।\n"
        "• Withdrawal ও fee policy চালুর আগে স্পষ্টভাবে জানানো হবে।",
        parse_mode="HTML",
        reply_markup=main_menu(),
    )
    await callback.answer()


@dp.message(Command("menu"))
async def menu(message: Message):
    await message.answer("TaskLy Menu", reply_markup=main_menu())


async def main():
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
