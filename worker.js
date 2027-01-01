/* ============================================================
   صيدلية ايمان غانم — Cloudflare Worker
   - /api/rx          تحليل الروشتة على مرحلتين (قراءة + مراجعة) بمفتاحين
   - /api/rx/send     إرسال الصورة والتحليل للصيدلية على تليجرام
   - /api/orders      إشعار طلب جديد على تليجرام
   - /api/report      إرسال تقرير آخر اليوم
   - /api/health      حالة النظام
   - /telegram/<secret>  ويب هوك البوت (صور، موافقة، تصحيح، أوامر)
   - scheduled()      تقرير يومي ٨ م بتوقيت القاهرة

   الأسرار (بتتحط من لوحة Cloudflare → Settings → Variables):
     GEMINI_KEY_1, GEMINI_KEY_2   مفاتيح Google AI Studio (أساسي + احتياطي)
     TELEGRAM_TOKEN               توكن البوت من BotFather
     TELEGRAM_CHAT_ID             رقم شات الصيدلية
     WEBHOOK_SECRET               أي نص عشوائي، بيبقى جزء من رابط الويب هوك
     ALLOWED_ORIGIN               https://khaledmoali911-lang.github.io
   اختياري: KV binding اسمه PHARMACY لتخزين تعديلات الأسعار والمخزون.
   ============================================================ */

import { ADMIN_HTML } from "./admin-page.js";
import { handleAdmin, publicItems, addOrder, ordersByDevice, addRx } from "./admin-api.js";

const MODEL_READ = "gemini-3.5-flash-lite";
const MODEL_VERIFY = "gemini-3.5-flash";
const FALLBACK_READ = ["gemini-3.5-flash-lite", "gemini-2.5-flash", "gemini-2.0-flash"];
const FALLBACK_VERIFY = ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-2.5-pro", "gemini-2.5-flash"];
const NOT_WRITTEN = "مش مكتوب";
const MAX_IMAGE_CHARS = 9 * 1024 * 1024; // ~6.7MB صورة

/* build: admin-v1 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const cors = corsHeaders(env, request);

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    try {
      if (url.pathname === "/api/health") {
        return json({
          ok: true,
          keys: [env.GEMINI_KEY_1, env.GEMINI_KEY_2].filter(Boolean).length,
          telegram: !!(env.TELEGRAM_TOKEN && env.TELEGRAM_CHAT_ID),
          kv: !!env.PHARMACY,
          models: { read: MODEL_READ, verify: MODEL_VERIFY },
          version: "1.0.0"
        }, cors);
      }

      if (url.pathname === "/api/rx" && request.method === "POST") {
        const body = await request.json();
        if (!body.image || !body.image.startsWith("data:")) return json({ error: "مفيش صورة" }, cors, 400);
        if (body.image.length > MAX_IMAGE_CHARS) return json({ error: "الصورة كبيرة — أقصى حجم ٦ ميجا" }, cors, 413);
        const result = await analyzePrescription(body.image, env);
        try { await addRx(env, { image: body.image, lines: result.lines, models: result.models, device: body.device || null }); } catch (e) {}
        return json(result, cors);
      }

      if (url.pathname === "/api/rx/send" && request.method === "POST") {
        if (!telegramReady(env)) return json({ error: "البوت مش مظبوط" }, cors, 503);
        const body = await request.json();
        const sent = await sendPrescriptionToStaff(body.image, body.lines || [], env, { from: "الموقع" });
        return json({ ok: !!(sent && sent.photo && sent.message), telegram: sent }, cors);
      }

      if (url.pathname === "/api/orders" && request.method === "POST") {
        const o = await request.json();
        const lines = (o.items || []).map(i => `• ${i.name} × ${i.qty} — ${i.price * i.qty} ج.م${i.rx ? " (بوصفة)" : ""}`);
        const text = [
          "🛒 *طلب جديد* " + (o.num || ""),
          "👤 " + (o.name || "") + " — " + (o.phone || ""),
          "📍 " + (o.area || "") + " — " + (o.addr || ""),
          ...lines,
          "💰 الإجمالي: " + o.total + " ج.م (" + (o.pay === "cod" ? "كاش عند الاستلام" : "إنستاباي") + ")",
          o.notes ? "📝 " + o.notes : ""
        ].filter(Boolean).join("\n");
        try { await addOrder(env, o); } catch (e) {}
        if (telegramReady(env)) {
          await tg(env, "sendMessage", { chat_id: env.TELEGRAM_CHAT_ID, text, parse_mode: "Markdown" });
        }
        return json({ ok: true }, cors);
      }

      if (url.pathname === "/api/report" && request.method === "POST") {
        if (!telegramReady(env)) return json({ error: "البوت مش مظبوط" }, cors, 503);
        const b = await request.json();
        await tg(env, "sendMessage", { chat_id: env.TELEGRAM_CHAT_ID, text: b.text || "" });
        return json({ ok: true }, cors);
      }

      if (url.pathname === "/api/bot/profile" && request.method === "POST") {
        if (url.searchParams.get("secret") !== (env.WEBHOOK_SECRET || "")) return json({ error: "forbidden" }, cors, 403);
        const b = await request.json();
        const out = {};
        if (b.name) out.name = await tg(env, "setMyName", { name: b.name });
        if (b.description) out.description = await tg(env, "setMyDescription", { description: b.description });
        if (b.short_description) out.short = await tg(env, "setMyShortDescription", { short_description: b.short_description });
        return json({ ok: true, telegram: out }, cors);
      }

      if (url.pathname === "/api/models") {
        if (url.searchParams.get("secret") !== (env.WEBHOOK_SECRET || "")) return json({ error: "forbidden" }, cors, 403);
        const key = env.GEMINI_KEY_1 || env.GEMINI_KEY_2;
        const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=" + encodeURIComponent(key));
        const d = await r.json();
        const names = (d.models || []).filter(m => (m.supportedGenerationMethods || []).includes("generateContent")).map(m => m.name.replace("models/", ""));
        return json({ count: names.length, names }, cors);
      }

      if (url.pathname === "/admin" || url.pathname === "/admin/") {
        return new Response(ADMIN_HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
      }

      if (url.pathname === "/api/items" && request.method === "GET") {
        const items = await publicItems(env);
        return json({ items }, Object.assign({}, cors, { "cache-control": "no-store" }));
      }

      if (url.pathname === "/api/orders" && request.method === "GET") {
        const device = url.searchParams.get("device") || "";
        if (!device) return json({ orders: [] }, cors);
        return json({ orders: await ordersByDevice(env, device) }, cors);
      }

      if (url.pathname.startsWith("/api/admin/")) {
        return handleAdmin(request, url, env, json, cors);
      }

      if (url.pathname === "/api/products") {
        const data = env.PHARMACY ? await env.PHARMACY.get("products") : null;
        return json({ products: data ? JSON.parse(data) : null }, cors);
      }

      if (url.pathname.startsWith("/telegram/") && request.method === "POST") {
        if (env.WEBHOOK_SECRET && url.pathname !== "/telegram/" + env.WEBHOOK_SECRET) return new Response("forbidden", { status: 403 });
        const update = await request.json();
        ctx.waitUntil(handleTelegram(update, env));
        return new Response("ok");
      }

      if (url.pathname === "/telegram/setup") {
        const target = url.origin + "/telegram/" + (env.WEBHOOK_SECRET || "secret");
        const r = await tg(env, "setWebhook", { url: target, allowed_updates: ["message", "callback_query"] });
        return json({ ok: true, target, telegram: r }, cors);
      }

      return json({ error: "not found" }, cors, 404);
    } catch (e) {
      return json({ error: String(e && e.message || e) }, cors, 500);
    }
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(sendDailyReport(env));
  }
};

/* ---------------- CORS ---------------- */
function corsHeaders(env, request) {
  const allowed = env.ALLOWED_ORIGIN || "*";
  const origin = request.headers.get("Origin") || "";
  const ok = allowed === "*" || origin === allowed || origin.endsWith(".github.io");
  return {
    "Access-Control-Allow-Origin": ok ? (origin || allowed) : allowed,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
function json(obj, cors, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: Object.assign({ "content-type": "application/json; charset=utf-8" }, cors) });
}

/* ---------------- Gemini ---------------- */
const READ_PROMPT = `أنت تقرأ صورة روشتة طبية وتستخرج المكتوب فيها فقط.
قواعد صارمة لا تُخالف:
1) اكتب فقط ما هو مكتوب وواضح في الصورة. ممنوع تمامًا الاختراع أو الاستنتاج أو التخمين أو التصحيح الإملائي للاسم العلمي.
2) أي خانة غير مكتوبة في الروشتة اكتب قيمتها بالحرف: "${NOT_WRITTEN}".
3) لو السطر غير مقروء أو مشوش: legible=false و note تشرح إنه غير مقروء.
4) ممنوع اقتراح جرعة أو بديل دواء أو نصيحة طبية. انقل تعليمات الطبيب كما هي حرفيًا.
5) لا تضف سطورًا غير موجودة، ولا تدمج سطرين.
6) اكتب الأرقام والكميات كما هي في الصورة.
أرجع JSON فقط بالشكل:
{"readable": true|false, "lines":[{"name":"...","dose":"...","qty":"...","legible":true|false,"note":"..."}]}
لو الصورة كلها مش روشتة أو مش مقروءة: readable=false و lines=[] و note في حقل readable_note.`;

const VERIFY_PROMPT = `أنت مراجع ثانٍ لقراءة روشتة. أمامك صورة الروشتة وقائمة سطور استخرجها نموذج آخر.
مهمتك: تقارن كل سطر بالصورة سطرًا سطرًا وتقول رأيك.
قواعد:
1) verdict="confirmed" فقط لو الاسم والجرعة والكمية مطابقين تمامًا لما هو مكتوب في الصورة.
2) verdict="mismatch" لو فيه أي اختلاف أو لو مش متأكد إن المكتوب مطابق.
3) verdict="unreadable" لو السطر في الصورة غير واضح.
4) ممنوع إضافة سطور جديدة أو استنتاج أدوية مش ظاهرة.
5) أي حقل مش مكتوب في الصورة لازم يكون "${NOT_WRITTEN}" — لو النموذج الأول كتب حاجة مش موجودة، ده mismatch.
أرجع JSON فقط:
{"lines":[{"n":1,"verdict":"confirmed|mismatch|unreadable","note":"سبب مختصر"}]}`;

async function gemini({ key, model, prompt, imageDataUrl, temperature = 0 }) {
  const [meta, b64] = String(imageDataUrl).split(",");
  const mime = (meta.match(/data:([^;]+)/) || [, "image/jpeg"])[1];
  const body = {
    contents: [{
      role: "user",
      parts: [{ text: prompt }, { inline_data: { mime_type: mime, data: b64 } }]
    }],
    generationConfig: { temperature, maxOutputTokens: 2048, responseMimeType: "application/json" }
  };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body)
  });
  if (!r.ok) {
    const t = await r.text();
    const err = new Error(`gemini ${r.status}: ${t.slice(0, 200)}`);
    err.status = r.status;
    throw err;
  }
  const data = await r.json();
  const text = (((data.candidates || [])[0] || {}).content || {}).parts?.map(p => p.text).join("") || "";
  return parseJsonLoose(text);
}

/* مفتاح أساسي ثم احتياطي — أي فشل (429/403/5xx) يروح للتاني */
async function callWithFailover(env, { model, models, prompt, imageDataUrl }) {
  const keys = [env.GEMINI_KEY_1, env.GEMINI_KEY_2].filter(Boolean);
  if (!keys.length) throw new Error("مفيش مفاتيح Gemini متظبطة على الخادم");
  const list = models && models.length ? models : [model];
  let lastErr;
  for (const m of list) {
    for (let i = 0; i < keys.length; i++) {
      try {
        const out = await gemini({ key: keys[i], model: m, prompt, imageDataUrl });
        return { out, keyIndex: i, model: m };
      } catch (e) {
        lastErr = e;
        /* 404 = الموديل مش متاح للحساب ده → جرّب الموديل اللي بعده */
        if (e.status === 404) break;
        if (e.status && ![403, 429, 500, 502, 503, 504].includes(e.status)) return Promise.reject(e);
      }
    }
  }
  throw lastErr;
}

function parseJsonLoose(text) {
  try { return JSON.parse(text); } catch (e) {}
  const m = String(text).match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch (e) {} }
  throw new Error("رد الموديل مش JSON");
}

async function analyzePrescription(imageDataUrl, env) {
  /* المرحلة ١: قراءة */
  const stage1 = await callWithFailover(env, { model: MODEL_READ, models: FALLBACK_READ, prompt: READ_PROMPT, imageDataUrl });
  const read = stage1.out || {};
  const rawLines = Array.isArray(read.lines) ? read.lines : [];

  /* المرحلة ٢: مراجعة بمفتاح/موديل تاني */
  let verify = { lines: [] };
  let verifyModel = MODEL_VERIFY;
  try {
    const stage2 = await callWithFailover(env, {
      model: MODEL_VERIFY,
      models: FALLBACK_VERIFY,
      prompt: VERIFY_PROMPT + "\n\nالسطور المستخرجة:\n" + JSON.stringify(rawLines, null, 1),
      imageDataUrl
    });
    verify = stage2.out || { lines: [] };
    verifyModel = stage2.model;
  } catch (e) {
    verify = { lines: [], error: true };
  }
  const vByN = {};
  (verify.lines || []).forEach(v => { vByN[Number(v.n)] = v; });

  const lines = rawLines.map((l, i) => {
    const v = vByN[i + 1] || null;
    const name = clean(l.name), dose = clean(l.dose), qty = clean(l.qty);
    let status = "confirmed";
    let note = "";

    if (l.legible === false) { status = "unreadable"; note = l.note || "السطر غير مقروء في الصورة"; }
    else if (v && v.verdict === "unreadable") { status = "unreadable"; note = v.note || "المراجعة التانية شايفة السطر غير مقروء"; }
    else if (v && v.verdict === "mismatch") { status = "mismatch"; note = v.note || "المراجعة التانية لقيت اختلاف — راجع الصورة"; }
    else if (!v) { status = "mismatch"; note = "مفيش مراجعة تانية للسطر ده — يتأكد بشريًا"; }
    else if (name === NOT_WRITTEN && dose === NOT_WRITTEN) { status = "unreadable"; note = "السطر مفيهوش اسم دوا مقروء"; }

    return { name, dose, qty, status, note, legible: l.legible !== false };
  });

  return {
    readable: read.readable !== false,
    lines,
    models: {
      read: stage1.model + (stage1.keyIndex === 1 ? " (مفتاح احتياطي)" : ""),
      verify: verify.error ? "المراجعة التانية فشلت — كل السطور محتاجة مراجعة بشرية" : verifyModel
    },
    note: read.readable_note || "",
    rules: "ما تمت إضافة أي دوا أو جرعة أو بديل. الخانات غير المكتوبة اتكتبت «مش مكتوب»."
  };
}
function clean(v) {
  const s = String(v == null ? "" : v).trim();
  return s ? s : NOT_WRITTEN;
}

/* ---------------- Telegram ---------------- */
function telegramReady(env) { return !!(env.TELEGRAM_TOKEN && env.TELEGRAM_CHAT_ID); }

async function tg(env, method, payload) {
  const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_TOKEN}/${method}`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload)
  });
  return r.json().catch(() => ({}));
}

function dataUrlToBlob(dataUrl) {
  const [meta, b64] = dataUrl.split(",");
  const mime = (meta.match(/data:([^;]+)/) || [, "image/jpeg"])[1];
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

function linesText(lines) {
  return lines.map((l, i) => {
    const tag = l.status === "confirmed" ? "✅" : l.status === "mismatch" ? "⚠️" : "⛔";
    return `${tag} ${i + 1}) ${l.name}\n    الجرعة: ${l.dose}\n    الكمية: ${l.qty}${l.note ? "\n    🔎 " + l.note : ""}`;
  }).join("\n");
}

async function sendPrescriptionToStaff(imageDataUrl, lines, env, meta = {}) {
  const bad = lines.filter(l => l.status !== "confirmed").length;
  const caption = `📄 روشتة ${meta.from ? "من " + meta.from : ""}\n${bad ? `⚠️ ${bad} سطر محتاج مراجعة` : "✅ كل السطور مطابقة"}`;
  const chatId = meta.chatId || env.TELEGRAM_CHAT_ID;
  const form = new FormData();
  form.append("chat_id", chatId);
  form.append("caption", caption);
  form.append("photo", dataUrlToBlob(imageDataUrl), "prescription.jpg");
  const photoRes = await (await fetch(`https://api.telegram.org/bot${env.TELEGRAM_TOKEN}/sendPhoto`, { method: "POST", body: form })).json().catch(() => ({}));

  const text = linesText(lines) + "\n\nراجع الصورة فوق، وصحّح أي سطر قبل الصرف.";
  const msgRes = await tg(env, "sendMessage", {
    chat_id: chatId,
    text: text.slice(0, 4000),
    reply_markup: {
      inline_keyboard: [[
        { text: "✅ موافقة", callback_data: "ok" },
        { text: "✏️ تصحيح سطر", callback_data: "fix" },
        { text: "⚠️ سطر غلط", callback_data: "bad" }
      ]]
    }
  });
  return {
    photo: !!(photoRes && photoRes.ok),
    message: !!(msgRes && msgRes.ok),
    photo_error: photoRes && photoRes.description,
    message_error: msgRes && msgRes.description
  };
}

async function handleTelegram(update, env) {
  if (update.callback_query) {
    const cq = update.callback_query;
    const data = cq.data || "";
    await tg(env, "answerCallbackQuery", { callback_query_id: cq.id, text: data === "ok" ? "تم تسجيل الموافقة" : "تمام" });
    if (data === "ok") {
      await tg(env, "sendMessage", { chat_id: cq.message.chat.id, text: "✅ تمت الموافقة على التحليل. الروشتة جاهزة للصرف بعد مطابقة الأدوية على الرف." });
    } else if (data === "fix") {
      await tg(env, "sendMessage", { chat_id: cq.message.chat.id, text: "اكتب التصحيح بالشكل ده:\n`1: أوجمنتين ١ جم | قرص كل ١٢ ساعة | ١٤ قرص`\nالرقم = رقم السطر، وبين كل خانة والتانية |" , parse_mode: "Markdown" });
    } else if (data === "bad") {
      await tg(env, "sendMessage", { chat_id: cq.message.chat.id, text: "علّم على السطر الغلط بكتابة:\n`غلط 3`\nوبعدها اكتب التصحيح لو عايز." });
    }
    return;
  }

  const msg = update.message;
  if (!msg) return;
  const chatId = msg.chat.id;
  const text = (msg.text || "").trim();

  /* صورة روشتة */
  if (msg.photo && msg.photo.length) {
    await tg(env, "sendMessage", { chat_id: chatId, text: "⏳ بقرأ الروشتة…" });
    try {
      const fileId = msg.photo[msg.photo.length - 1].file_id;
      const f = await tg(env, "getFile", { file_id: fileId });
      const path = f.result && f.result.file_path;
      if (!path) throw new Error("مش قدرنا ننزل الصورة");
      const bin = await (await fetch(`https://api.telegram.org/file/bot${env.TELEGRAM_TOKEN}/${path}`)).arrayBuffer();
      const b64 = btoa(String.fromCharCode(...new Uint8Array(bin)));
      const dataUrl = "data:image/jpeg;base64," + b64;
      const res = await analyzePrescription(dataUrl, env);
      const bad = res.lines.filter(l => l.status !== "confirmed").length;
      await tg(env, "sendMessage", {
        chat_id: chatId,
        text: `📄 *نتيجة قراءة الروشتة*\nقراءة: ${res.models.read}\nمراجعة: ${res.models.verify}\n\n${linesText(res.lines)}`,
        parse_mode: "Markdown",
        reply_markup: { inline_keyboard: [[{ text: "✅ موافقة", callback_data: "ok" }, { text: "✏️ تصحيح", callback_data: "fix" }]] }
      });
      if (bad) await tg(env, "sendMessage", { chat_id: chatId, text: `⚠️ ${bad} سطر محتاج مراجعة بشرية قبل الصرف.` });
    } catch (e) {
      await tg(env, "sendMessage", { chat_id: chatId, text: "⛔ حصلت مشكلة في القراءة: " + (e.message || "") });
    }
    return;
  }

  /* أوامر */
  if (text.startsWith("/start") || text.startsWith("/help")) {
    await tg(env, "sendMessage", { chat_id: chatId, text: [
      "أهلاً بيك في بوت صيدلية ايمان غانم 👋",
      "",
      "ابعت صورة الروشتة → هقراها وأراجعها وأبعتلك التحليل.",
      "",
      "أوامر:",
      "/stock — الأصناف الناقصة",
      "/price كود سعر — تعديل سعر",
      "/qty كود كمية — تعديل المخزون",
      "/report — تقرير آخر اليوم دلوقتي",
      "/id — رقم الشات (تحتاجه في الإعدادات)"
    ].join("\n") });
    return;
  }
  if (text === "/id") return tg(env, "sendMessage", { chat_id: chatId, text: "Chat ID: `" + chatId + "`", parse_mode: "Markdown" });
  if (text.startsWith("/report")) return sendDailyReport(env, chatId);
  if (text.startsWith("/stock")) {
    const list = await getProducts(env);
    const low = list.filter(p => p.stock <= 8);
    return tg(env, "sendMessage", { chat_id: chatId, text: low.length
      ? "⚠️ ناقص:\n" + low.map(p => `• ${p.name} — ${p.stock}`).join("\n")
      : "مفيش أصناف ناقصة 👌" });
  }
  const mPrice = text.match(/^\/price\s+(\S+)\s+(\d+)/);
  if (mPrice) {
    const list = await getProducts(env);
    const p = list.find(x => x.id === mPrice[1] || x.name.includes(mPrice[1]));
    if (!p) return tg(env, "sendMessage", { chat_id: chatId, text: "مش لاقي الصنف ده" });
    p.price = Number(mPrice[2]);
    await saveProducts(env, list);
    return tg(env, "sendMessage", { chat_id: chatId, text: `✅ ${p.name} بقى ${p.price} ج.م` });
  }
  const mQty = text.match(/^\/qty\s+(\S+)\s+(\d+)/);
  if (mQty) {
    const list = await getProducts(env);
    const p = list.find(x => x.id === mQty[1] || x.name.includes(mQty[1]));
    if (!p) return tg(env, "sendMessage", { chat_id: chatId, text: "مش لاقي الصنف ده" });
    p.stock = Number(mQty[2]);
    await saveProducts(env, list);
    return tg(env, "sendMessage", { chat_id: chatId, text: `✅ مخزون ${p.name} بقى ${p.stock}` });
  }
  await tg(env, "sendMessage", { chat_id: chatId, text: "ابعت صورة الروشتة، أو اكتب /help للأوامر." });
}

/* ---------------- المنتجات في KV ---------------- */
async function getProducts(env) {
  if (!env.PHARMACY) return [];
  const raw = await env.PHARMACY.get("products");
  return raw ? JSON.parse(raw) : [];
}
async function saveProducts(env, list) {
  if (env.PHARMACY) await env.PHARMACY.put("products", JSON.stringify(list));
}

/* ---------------- التقرير اليومي ---------------- */
async function sendDailyReport(env, chatId) {
  const to = chatId || env.TELEGRAM_CHAT_ID;
  if (!env.TELEGRAM_TOKEN || !to) return;
  const list = await getProducts(env);
  const out = list.filter(p => p.stock <= 0);
  const low = list.filter(p => p.stock > 0 && p.stock <= 8);
  const text = [
    "📋 *تقرير آخر اليوم — صيدلية ايمان غانم*",
    "📅 " + new Date().toLocaleDateString("ar-EG", { timeZone: "Africa/Cairo" }),
    "",
    `⛔ خلص من المخزن (${out.length}):`,
    out.length ? out.map(p => "• " + p.name).join("\n") : "• مفيش",
    "",
    `⚠️ آخر كام علبة (${low.length}):`,
    low.length ? low.map(p => `• ${p.name} — باقي ${p.stock}`).join("\n") : "• مفيش",
    "",
    "💡 اقتراحات:",
    "• ضيف قسم «بدائل متوفرة» للأصناف اللي خلصت.",
    "• اعمل عرض على الأصناف السريعة الحركة.",
    "• فعّل تذكير إعادة الشراء لأدوية الضغط والسكر."
  ].join("\n");
  await tg(env, "sendMessage", { chat_id: to, text, parse_mode: "Markdown" });
}
