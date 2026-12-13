const encoder = new TextEncoder();

async function hmacSha256(keyBytes, message) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(message)));
}
function toHex(bytes) { return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join(""); }
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0; for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function verifyTelegramInitData(initData, botToken) {
  if (!initData || !botToken) return null;
  const params = new URLSearchParams(initData);
  const receivedHash = params.get("hash");
  if (!receivedHash) return null;
  const authDate = Number(params.get("auth_date"));
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(authDate) || authDate > now + 60 || now - authDate > 86400) return null;
  const checkString = Array.from(params.entries()).filter(([key]) => key !== "hash")
    .sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([key, value]) => `${key}=${value}`).join("\n");
  const secretKey = await hmacSha256(encoder.encode("WebAppData"), botToken);
  const calculatedHash = toHex(await hmacSha256(secretKey, checkString));
  if (!safeEqual(calculatedHash, receivedHash.toLowerCase())) return null;
  try { const user = JSON.parse(params.get("user") || "null"); return user?.id ? user : null; } catch { return null; }
}
function isAdmin(userId, env) {
  const allowed = String(env.ADMIN_TELEGRAM_IDS || "").split(",").map(v => v.trim()).filter(Boolean);
  return allowed.includes(String(userId));
}
async function supabaseRequest(env, path, options = {}) {
  const response = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase request failed (${response.status}): ${body}`);
  return body ? JSON.parse(body) : null;
}
async function getAdmin(request, env) {
  if (!env.BOT_TOKEN || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY || !env.ADMIN_TELEGRAM_IDS) {
    return { error: Response.json({ error: "অ্যাডমিন প্যানেলের সার্ভার সেটআপ সম্পূর্ণ হয়নি।" }, { status: 503 }) };
  }
  const body = await request.json();
  const user = await verifyTelegramInitData(body?.initData, env.BOT_TOKEN);
  if (!user) return { error: Response.json({ error: "Telegram সেশনটি সঠিক নয় বা মেয়াদ শেষ হয়েছে।" }, { status: 401 }) };
  if (!isAdmin(user.id, env)) return { error: Response.json({ error: "এই অংশ ব্যবহারের অনুমতি নেই।" }, { status: 403 }) };
  return { body };
}
async function listTasks(env) {
  return await supabaseRequest(env, "tasks?select=id,title,description,reward,status,created_at&order=created_at.desc&limit=100");
}
export async function onRequestPost({ request, env }) {
  try {
    const auth = await getAdmin(request, env);
    if (auth.error) return auth.error;
    const { body } = auth;
    const action = body.action;
    if (action === "list") return Response.json({ tasks: await listTasks(env) });
    if (action === "create" || action === "update") {
      const title = String(body.title || "").trim();
      const description = String(body.description || "").trim();
      const reward = Number(body.reward);
      const status = body.status === "paused" ? "paused" : "active";
      if (!title || title.length > 90 || !description || description.length > 1200 ||
          !Number.isFinite(reward) || reward < 0 || reward > 10000) {
        return Response.json({ error: "শিরোনাম, বিস্তারিত বা পুরস্কারের পরিমাণ সঠিক নয়।" }, { status: 400 });
      }
      const record = { title, description, reward, status };
      if (action === "create") {
        await supabaseRequest(env, "tasks", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(record) });
      } else {
        const id = String(body.id || "");
        if (!/^\d+$/.test(id)) return Response.json({ error: "কাজের আইডি সঠিক নয়।" }, { status: 400 });
        const changed = await supabaseRequest(env, `tasks?id=eq.${encodeURIComponent(id)}&select=id`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(record) });
        if (!Array.isArray(changed) || changed.length !== 1) return Response.json({ error: "কাজটি পাওয়া যায়নি বা আপডেট হয়নি।" }, { status: 404 });
      }
      return Response.json({ tasks: await listTasks(env) });
    }
    if (action === "delete") {
      const id = String(body.id || "");
      if (!/^\d+$/.test(id)) return Response.json({ error: "কাজের আইডি সঠিক নয়।" }, { status: 400 });
      const deleted = await supabaseRequest(env, `tasks?id=eq.${encodeURIComponent(id)}&select=id`, { method: "DELETE", headers: { Prefer: "return=representation" } });
      if (!Array.isArray(deleted) || deleted.length !== 1) return Response.json({ error: "কাজটি পাওয়া যায়নি বা মুছে ফেলা হয়নি।" }, { status: 404 });
      return Response.json({ tasks: await listTasks(env) });
    }
    return Response.json({ error: "অনুরোধটি বোঝা যায়নি।" }, { status: 400 });
  } catch {
    return Response.json({ error: "অ্যাডমিন অনুরোধ সম্পন্ন করা যায়নি। Supabase-এর tasks টেবিল পরীক্ষা করুন।" }, { status: 500 });
  }
}
