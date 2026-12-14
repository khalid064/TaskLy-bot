const encoder = new TextEncoder();

async function hmacSha256(keyBytes, message) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(message)));
}
function toHex(bytes) { return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join(""); }
function safeEqual(a, b) { if (a.length !== b.length) return false; let diff = 0; for (let i=0;i<a.length;i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i); return diff === 0; }

async function verifyTelegramInitData(initData, botToken) {
  if (!initData || !botToken) return null;
  const params = new URLSearchParams(initData);
  const receivedHash = params.get("hash");
  if (!receivedHash) return null;
  const authDate = Number(params.get("auth_date"));
  const now = Math.floor(Date.now()/1000);
  if (!Number.isFinite(authDate) || authDate > now + 60 || now-authDate > 86400) return null;
  const checkString = Array.from(params.entries()).filter(([key])=>key!=="hash").sort(([a],[b])=>a<b?-1:a>b?1:0).map(([key,value])=>`${key}=${value}`).join("\n");
  const secretKey = await hmacSha256(encoder.encode("WebAppData"), botToken);
  const calculatedHash = toHex(await hmacSha256(secretKey, checkString));
  if (!safeEqual(calculatedHash, receivedHash.toLowerCase())) return null;
  try { const user = JSON.parse(params.get("user") || "null"); return user?.id ? user : null; } catch { return null; }
}

async function supabaseRequest(env, path, options = {}) {
  const response = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase request failed (${response.status}): ${body}`);
  return body ? JSON.parse(body) : null;
}

const REQUIRED_CHANNELS = [
  { name: "TaskLy Payment Proof", username: "@TaskLy_Payment_Proof", url: "https://t.me/TaskLy_Payment_Proof" },
  { name: "TaskLy Official Channel", username: "@TaskLy_Official_Channel", url: "https://t.me/TaskLy_Official_Channel" },
  { name: "Caption Lover", username: "@caption_lover_07", url: "https://t.me/caption_lover_07" }
];

async function checkChannelMembership(botToken, telegramId) {
  const results = await Promise.all(REQUIRED_CHANNELS.map(async channel => {
    try {
      const response = await fetch(`https://api.telegram.org/bot${botToken}/getChatMember?chat_id=${encodeURIComponent(channel.username)}&user_id=${encodeURIComponent(telegramId)}`);
      const data = await response.json();
      const member = data?.ok ? data.result : null;
      const joined = !!member && (["creator","administrator","member"].includes(member.status) || (member.status === "restricted" && member.is_member === true));
      return { ...channel, joined };
    } catch { return { ...channel, joined: false }; }
  }));
  return { channels: results, allJoined: results.every(item => item.joined) };
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.BOT_TOKEN || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      return Response.json({ error: "সার্ভারের সেটআপ সম্পূর্ণ হয়নি।" }, { status: 503 });
    }
    const body = await request.json();
    const user = await verifyTelegramInitData(body?.initData, env.BOT_TOKEN);
    if (!user) return Response.json({ error: "Telegram সেশনটি সঠিক নয় বা মেয়াদ শেষ হয়েছে। Telegram থেকে TaskLy আবার খুলুন।" }, { status: 401 });

    const telegramId = String(user.id);
    const firstName = user.first_name || "TaskLy User";
    const profiles = await supabaseRequest(env, "profiles?on_conflict=telegram_id", {
      method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify([{ telegram_id: telegramId, username: user.username || null, first_name: firstName, full_name: [user.first_name,user.last_name].filter(Boolean).join(" ") || firstName }])
    });
    await supabaseRequest(env, "wallets?on_conflict=telegram_id", {
      method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify([{ telegram_id: telegramId, available_balance: 0, pending_balance: 0, total_earned: 0, total_withdrawn: 0 }])
    });

    const channelMembership = await checkChannelMembership(env.BOT_TOKEN, telegramId);
    const wallets = await supabaseRequest(env, `wallets?telegram_id=eq.${encodeURIComponent(telegramId)}&select=available_balance,pending_balance,total_earned,total_withdrawn&limit=1`);
    const redemptions = await supabaseRequest(env, `withdrawals?telegram_id=eq.${encodeURIComponent(telegramId)}&payment_method=eq.points_redemption&select=id,amount,status,created_at&order=created_at.desc&limit=10`);\n    const tasks = channelMembership.allJoined
      ? await supabaseRequest(env, "tasks?status=eq.active&select=id,title,description,reward&order=created_at.desc&limit=50")
      : [];
    return Response.json({
      profile: profiles?.[0] || { telegram_id: telegramId, username: user.username || null, first_name: firstName },
      wallet: wallets?.[0] || { available_balance: 0, pending_balance: 0, total_earned: 0, total_withdrawn: 0 },
      tasks,
      channelMembership,
      isAdmin: String(env.ADMIN_TELEGRAM_IDS || "").split(",").map(value=>value.trim()).filter(Boolean).includes(telegramId)
    });
  } catch (error) {
    return Response.json({ error: "TaskLy অ্যাকাউন্টের তথ্য লোড করতে পারেনি।" }, { status: 500 });
  }
}
