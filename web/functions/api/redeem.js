const encoder = new TextEncoder();
async function hmacSha256(keyBytes, message) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(message)));
}
function toHex(bytes) { return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join(""); }
function safeEqual(a,b) { if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0; }
async function verify(initData, token) {
  if(!initData||!token)return null;
  const params=new URLSearchParams(initData), hash=params.get("hash");
  if(!hash)return null;
  const authDate=Number(params.get("auth_date")), now=Math.floor(Date.now()/1000);
  if(!Number.isFinite(authDate)||authDate>now+60||now-authDate>86400)return null;
  const check=Array.from(params.entries()).filter(([k])=>k!=="hash").sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>`${k}=${v}`).join("\n");
  const secret=await hmacSha256(encoder.encode("WebAppData"),token);
  const calculated=toHex(await hmacSha256(secret,check));
  if(!safeEqual(calculated,hash.toLowerCase()))return null;
  try { const user=JSON.parse(params.get("user")||"null");return user?.id?user:null; } catch{return null;}
}
export async function onRequestPost({request,env}) {
  try {
    if(!env.BOT_TOKEN||!env.SUPABASE_URL||!env.SUPABASE_SERVICE_ROLE_KEY) return Response.json({error:"সার্ভারের সেটআপ সম্পূর্ণ হয়নি।"},{status:503});
    const body=await request.json();
    const user=await verify(body?.initData,env.BOT_TOKEN);
    if(!user)return Response.json({error:"Telegram সেশন যাচাই করা যায়নি।"},{status:401});
    const amount=Number(body?.amount);
    if(!Number.isFinite(amount)||amount<=0||amount>1000000||Math.round(amount*100)!==amount*100) return Response.json({error:"পয়েন্টের পরিমাণ সঠিক নয়।"},{status:400});
    const response=await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/create_point_redemption`,{
      method:"POST",
      headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:`Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,"Content-Type":"application/json"},
      body:JSON.stringify({p_telegram_id:user.id,p_amount:amount})
    });
    const text=await response.text();
    if(!response.ok) {
      if(text.includes("Insufficient points")) return Response.json({error:"আপনার Main Wallet-এ পর্যাপ্ত পয়েন্ট নেই।"},{status:400});
      return Response.json({error:"রিকোয়েস্ট জমা করা যায়নি।"},{status:500});
    }
    return Response.json({success:true,request:Array.isArray(JSON.parse(text))?JSON.parse(text)[0]:JSON.parse(text)});
  } catch {
    return Response.json({error:"রিকোয়েস্ট জমা করার সময় সমস্যা হয়েছে।"},{status:500});
  }
}
