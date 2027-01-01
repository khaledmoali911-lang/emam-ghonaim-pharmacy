/* ============================================================
   صيدلية ايمان غانم — طبقة الإدارة والتخزين (Cloudflare KV)
   مصممة بحيث تتغيّر لـ Firestore بعدين من غير ما الشاشات تتغيّر:
   كل الشاشات بتتكلم مع /api/admin/* بنفس الشكل ده.
   ============================================================ */

const K = {
  items: "items",
  orders: "orders",
  rx: "rx",
  settings: "settings",
  session: "session:"
};
const SESSION_TTL = 60 * 60 * 24 * 7; // أسبوع

/* ---------------- مساعدات KV ---------------- */
async function kvGet(env, key, fallback) {
  if (!env.PHARMACY) return fallback;
  const raw = await env.PHARMACY.get(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch (e) { return fallback; }
}
async function kvPut(env, key, value, ttl) {
  if (!env.PHARMACY) return false;
  await env.PHARMACY.put(key, JSON.stringify(value), ttl ? { expirationTtl: ttl } : undefined);
  return true;
}

export async function getItems(env) { return kvGet(env, K.items, []); }
export async function saveItems(env, items) { return kvPut(env, K.items, items); }
export async function getOrders(env) { return kvGet(env, K.orders, []); }
export async function saveOrders(env, orders) { return kvPut(env, K.orders, orders.slice(0, 500)); }
export async function getRxList(env) { return kvGet(env, K.rx, []); }
export async function saveRxList(env, list) { return kvPut(env, K.rx, list.slice(0, 100)); }
export async function getSettings(env) { return kvGet(env, K.settings, { lowStock: 8 }); }

/* ---------------- جلسات الفريق ---------------- */
function b64(buf) { return btoa(String.fromCharCode(...new Uint8Array(buf))); }
async function hash(text) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return b64(d);
}
function safeEq(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

async function login(env, email, password) {
  const staffEmail = (env.STAFF_EMAIL || "").trim().toLowerCase();
  const staffPass = env.STAFF_PASSWORD || "";
  if (!staffEmail || !staffPass) return { error: "إعدادات الدخول مش مظبوطة على الخادم" };
  if (String(email || "").trim().toLowerCase() !== staffEmail) return { error: "الإيميل أو كلمة السر غلط" };
  const ok = safeEq(await hash(String(password || "")), await hash(staffPass));
  if (!ok) return { error: "الإيميل أو كلمة السر غلط" };
  const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  await kvPut(env, K.session + token, { email: staffEmail, at: Date.now() }, SESSION_TTL);
  return { token, email: staffEmail };
}

async function auth(env, request) {
  const h = request.headers.get("Authorization") || "";
  const token = h.replace(/^Bearer\s+/i, "").trim();
  if (!token || !env.PHARMACY) return null;
  const s = await kvGet(env, K.session + token, null);
  return s ? s : null;
}

/* ---------------- الأدوات المساعدة ---------------- */
const CATS = ["otc", "rx", "vit", "care", "baby", "tools"];
function newId() { return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }

function cleanItem(raw, existing) {
  const it = Object.assign({}, existing || {}, raw || {});
  return {
    id: it.id || newId(),
    name: String(it.name || "").trim(),
    sci: String(it.sci || "").trim(),
    brand: String(it.brand || "").trim(),
    cat: CATS.includes(it.cat) ? it.cat : "otc",
    form: String(it.form || "").trim(),
    size: String(it.size || "").trim(),
    price: Math.max(0, Number(it.price) || 0),
    old: it.old ? Math.max(0, Number(it.old)) : null,
    stock: Math.max(0, Math.round(Number(it.stock) || 0)),
    rx: !!it.rx,
    desc: String(it.desc || "").trim(),
    img: it.img || null,
    updated: Date.now()
  };
}

/* ---------------- راوتر الإدارة ---------------- */
export async function handleAdmin(request, url, env, json, cors) {
  const p = url.pathname;

  /* تسجيل الدخول */
  if (p === "/api/admin/login" && request.method === "POST") {
    const b = await request.json().catch(() => ({}));
    const r = await login(env, b.email, b.password);
    if (r.error) return json({ error: r.error }, cors, 401);
    return json({ ok: true, token: r.token, email: r.email }, cors);
  }
  if (p === "/api/admin/me") {
    const s = await auth(env, request);
    if (!s) return json({ error: "unauthorized" }, cors, 401);
    return json({ ok: true, email: s.email }, cors);
  }

  /* كل اللي تحت محتاج جلسة */
  const s = await auth(env, request);
  if (!s) return json({ error: "unauthorized" }, cors, 401);

  /* الأصناف */
  if (p === "/api/admin/items" && request.method === "GET") {
    return json({ ok: true, items: await getItems(env), settings: await getSettings(env) }, cors);
  }
  if (p === "/api/admin/items" && request.method === "POST") {
    const b = await request.json();
    const items = await getItems(env);
    if (b.item && b.item.id) {
      const i = items.findIndex(x => x.id === b.item.id);
      if (i < 0) return json({ error: "الصنف مش موجود" }, cors, 404);
      items[i] = cleanItem(b.item, items[i]);
    } else {
      items.unshift(cleanItem(b.item));
    }
    await saveItems(env, items);
    return json({ ok: true, items }, cors);
  }
  if (p === "/api/admin/items/delete" && request.method === "POST") {
    const b = await request.json();
    const items = (await getItems(env)).filter(x => x.id !== b.id);
    await saveItems(env, items);
    return json({ ok: true, items }, cors);
  }
  if (p === "/api/admin/stock" && request.method === "POST") {
    const b = await request.json();
    const items = await getItems(env);
    const it = items.find(x => x.id === b.id);
    if (!it) return json({ error: "الصنف مش موجود" }, cors, 404);
    it.stock = Math.max(0, Math.round(Number(b.stock) || 0));
    it.updated = Date.now();
    await saveItems(env, items);
    return json({ ok: true, item: it }, cors);
  }

  /* الطلبات */
  if (p === "/api/admin/orders" && request.method === "GET") {
    return json({ ok: true, orders: await getOrders(env) }, cors);
  }
  if (p === "/api/admin/orders/update" && request.method === "POST") {
    const b = await request.json();
    const orders = await getOrders(env);
    const o = orders.find(x => x.num === b.num);
    if (!o) return json({ error: "الطلب مش موجود" }, cors, 404);
    if (b.status) o.status = b.status;
    if (typeof b.reply === "string") {
      o.replies = o.replies || [];
      o.replies.push({ text: b.reply, at: new Date().toISOString(), by: s.email });
    }
    o.updated = Date.now();
    await saveOrders(env, orders);
    return json({ ok: true, order: o }, cors);
  }

  /* الروشتات */
  if (p === "/api/admin/rx" && request.method === "GET") {
    return json({ ok: true, rx: await getRxList(env) }, cors);
  }
  if (p === "/api/admin/rx/update" && request.method === "POST") {
    const b = await request.json();
    const list = await getRxList(env);
    const r = list.find(x => x.id === b.id);
    if (!r) return json({ error: "الروشتة مش موجودة" }, cors, 404);
    if (Array.isArray(b.lines)) r.lines = b.lines;
    if (b.status) r.status = b.status;
    r.updated = Date.now();
    await saveRxList(env, list);
    return json({ ok: true, rx: r }, cors);
  }

  /* التقرير */
  if (p === "/api/admin/report") {
    const items = await getItems(env);
    const orders = await getOrders(env);
    const st = await getSettings(env);
    const low = items.filter(x => x.stock > 0 && x.stock <= (st.lowStock || 8));
    const out = items.filter(x => x.stock <= 0);
    const today = orders.filter(o => new Date(o.at || o.updated || 0).toDateString() === new Date().toDateString());
    return json({
      ok: true,
      report: {
        at: new Date().toISOString(),
        items: items.length,
        out: out.map(x => ({ name: x.name, size: x.size })),
        low: low.map(x => ({ name: x.name, stock: x.stock })),
        ordersToday: today.length,
        ordersValue: today.reduce((a, o) => a + (Number(o.total) || 0), 0),
        openOrders: orders.filter(o => (o.status || "جديد") === "جديد").length,
        suggestions: buildSuggestions(items, low, out)
      }
    }, cors);
  }

  /* استيراد ملف */
  if (p === "/api/admin/import/preview" && request.method === "POST") {
    const b = await request.json();
    const rows = Array.isArray(b.rows) ? b.rows : [];
    const mapped = await mapRows(rows, env);
    return json({ ok: true, mapped }, cors);
  }
  if (p === "/api/admin/import/commit" && request.method === "POST") {
    const b = await request.json();
    const rows = Array.isArray(b.items) ? b.items : [];
    const items = await getItems(env);
    const added = [];
    for (const r of rows) {
      const it = cleanItem(r);
      if (!it.name) continue;
      const dup = items.findIndex(x => x.name === it.name && x.size === it.size);
      if (dup >= 0) items[dup] = Object.assign(items[dup], it, { id: items[dup].id });
      else { items.unshift(it); added.push(it); }
    }
    await saveItems(env, items);
    return json({ ok: true, count: added.length, items }, cors);
  }

  /* الإعدادات */
  if (p === "/api/admin/settings" && request.method === "POST") {
    const b = await request.json();
    const st = Object.assign({ lowStock: 8 }, await getSettings(env), b || {});
    await kvPut(env, K.settings, st);
    return json({ ok: true, settings: st }, cors);
  }

  /* بذر البيانات التجريبية أول مرة */
  if (p === "/api/admin/seed" && request.method === "POST") {
    const b = await request.json();
    const items = await getItems(env);
    if (items.length && !b.force) return json({ ok: true, skipped: true, count: items.length }, cors);
    const seed = (b.items || []).map(x => cleanItem(x));
    await saveItems(env, seed);
    return json({ ok: true, count: seed.length }, cors);
  }

  return json({ error: "not found" }, cors, 404);
}

function buildSuggestions(items, low, out) {
  const s = [];
  if (out.length) s.push("اعمل قسم «بدائل متوفرة» بدل " + out.slice(0, 2).map(x => x.name).join(" و ") + " عشان العميل ما يمشيش فاضي.");
  if (low.length) s.push("اطلب من المورد " + low.slice(0, 3).map(x => x.name).join(" / ") + " قبل ما تخلص.");
  const rxItems = items.filter(x => x.rx);
  if (rxItems.length) s.push("أي دوا بوصفة يتحول لطلب بعد موافقة الصيدلي — فيه " + rxItems.length + " صنف بوصفة على الموقع.");
  s.push("ضيف عرض أسبوعي على الأصناف اللي مبيعتها عالية.");
  return s;
}

/* مطابقة أعمدة ملف الاستيراد بالذكاء الاصطناعي (Gemini) مع بديل محلي */
const IMPORT_PROMPT = `أنت تستورد قائمة أصناف صيدلية من صفوف جدول. عندك عيّنة صفوف (JSON) والأعمدة.
طابق أعمدة الملف على الحقول دي بالظبط: name (اسم الصنف), sci (الاسم العلمي), brand (الشركة), cat (واحد من: otc, rx, vit, care, baby, tools), form (الشكل), size (العبوة), price (السعر), old (السعر قبل الخصم), stock (الكمية), rx (هل يحتاج وصفة: true/false), desc (الوصف).
قواعد: ما تخترعش قيم مش موجودة (سيبها فاضية). cat اختار الأقرب. rx=true لو مكتوب وصفة أو الدوا مضاد حيوي/مزمن.
أرجع JSON فقط: {"map":{"<اسم العمود>":"<اسم الحقل>"},"items":[{...}]}`;

async function mapRows(rows, env) {
  const sample = rows.slice(0, 8);
  const cols = Object.keys(rows[0] || {});
  const key = env.GEMINI_KEY_1 || env.GEMINI_KEY_2;
  if (key) {
    try {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(key), {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: IMPORT_PROMPT + "\n\nالأعمدة: " + JSON.stringify(cols) + "\n\nعيّنة:\n" + JSON.stringify(sample) }] }],
          generationConfig: { temperature: 0, responseMimeType: "application/json", maxOutputTokens: 4096 }
        })
      });
      if (r.ok) {
        const d = await r.json();
        const txt = (((d.candidates || [])[0] || {}).content || {}).parts?.map(x => x.text).join("") || "";
        const parsed = JSON.parse((txt.match(/\{[\s\S]*\}/) || ["{}"])[0]);
        if (parsed && Array.isArray(parsed.items) && parsed.items.length) {
          return { source: "ai", map: parsed.map || {}, items: parsed.items.map(x => cleanItem(x)) };
        }
      }
    } catch (e) { /* fallback تحت */ }
  }
  /* بديل محلي: مطابقة أسماء الأعمدة */
  const guess = (c) => {
    const t = String(c).toLowerCase();
    if (/name|اسم|صنف|دوا/.test(t)) return "name";
    if (/price|سعر/.test(t)) return "price";
    if (/stock|qty|كمي|مخزون/.test(t)) return "stock";
    if (/sci|علمي/.test(t)) return "sci";
    if (/brand|شرك|مارك/.test(t)) return "brand";
    if (/size|عبو|حجم/.test(t)) return "size";
    if (/form|شكل/.test(t)) return "form";
    if (/rx|وصف/.test(t)) return "rx";
    if (/desc|وصف|ملاحظ/.test(t)) return "desc";
    if (/cat|قسم/.test(t)) return "cat";
    return null;
  };
  const map = {};
  cols.forEach(c => { const g = guess(c); if (g) map[c] = g; });
  const items = rows.map(r => {
    const o = {};
    Object.entries(map).forEach(([col, f]) => { o[f] = r[col]; });
    o.rx = /true|نعم|وصفة|yes|1/i.test(String(o.rx || ""));
    return cleanItem(o);
  }).filter(x => x.name);
  return { source: "local", map, items };
}

/* ---------------- واجهات الموقع العام ---------------- */
export async function publicItems(env) {
  return await getItems(env);
}
export async function addOrder(env, order) {
  const orders = await getOrders(env);
  const exists = orders.find(o => o.num === order.num);
  if (exists) return exists;
  orders.unshift(order);
  await saveOrders(env, orders);
  return order;
}
export async function ordersByDevice(env, device) {
  const orders = await getOrders(env);
  return orders.filter(o => o.device === device).map(o => ({
    num: o.num, status: o.status || "جديد", replies: o.replies || [], at: o.at, total: o.total
  }));
}
export async function addRx(env, rx) {
  const list = await getRxList(env);
  const rec = Object.assign({ id: "rx" + Date.now().toString(36), at: new Date().toISOString(), status: "جديد" }, rx);
  list.unshift(rec);
  await saveRxList(env, list);
  return rec;
}
