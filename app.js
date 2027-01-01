/* ============================================================
   صيدلية ايمان غانم — app core (config, state, router, storefront)
   ============================================================ */

/* ---------- الإعدادات ---------- */
const CONFIG = {
  /* رابط الخادم (Cloudflare Worker). سيبه فاضي لحد ما الخادم يترفع،
     والموقع هيشتغل في وضع تجريبي ويقول إن التحليل مش متوصل. */
  apiBase: "https://emam-ghonaim-pharmacy.khaledmoali911.workers.dev",
  /* إعدادات بوت تليجرام — بتتحط في الخادم مش هنا */
  telegramBot: "",
  adminCode: "1234",           /* كود لوحة الصيدلي في النسخة التجريبية */
  version: "1.0.0-prototype"
};

const LS = {
  cart: "ph_cart_v1",
  orders: "ph_orders_v1",
  overrides: "ph_overrides_v1",
  rx: "ph_rx_v1",
  admin: "ph_admin_v1"
};

const state = {
  cart: read(LS.cart, {}),
  orders: read(LS.orders, []),
  overrides: read(LS.overrides, {}),
  rx: read(LS.rx, null),
  remote: read("ph_items_v1", null),
  admin: sessionStorage.getItem(LS.admin) === "1",
  filter: { sort: "pop" }
};

/* ---------- أدوات ---------- */
function read(k, d){ try{ const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } }
function write(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const money = n => Number(n || 0).toLocaleString("ar-EG") + " " + PHARMACY.currency;
const catName = id => (CATEGORIES.find(c => c.id === id) || {}).name || "";
const catEmoji = id => (CATEGORIES.find(c => c.id === id) || {}).emoji || "💊";
const isOnline = () => !!CONFIG.apiBase;

function toast(msg, kind){
  const el = document.createElement("div");
  el.className = "toast " + (kind || "");
  el.textContent = msg;
  $("#toasts").appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .3s"; }, 2600);
  setTimeout(() => el.remove(), 3000);
}

/* ---------- الأسعار بعد تعديلات الصيدلي ---------- */
function product(id){
  const src = (state.remote && state.remote.length) ? state.remote : PRODUCTS;
  const p = src.find(x => x.id === id) || PRODUCTS.find(x => x.id === id);
  if (!p) return null;
  const o = state.overrides[id];
  return o ? Object.assign({}, p, o) : p;
}
function allProducts(){
  if (state.remote && state.remote.length) return state.remote.map(p => Object.assign({}, p, state.overrides[p.id] || {}));
  return PRODUCTS.map(p => product(p.id));
}
async function loadRemoteItems(){
  if (!isOnline()) return;
  try{
    const r = await fetch(CONFIG.apiBase + "/api/items", { cache: "no-store" });
    if (!r.ok) return;
    const d = await r.json();
    if (d && Array.isArray(d.items) && d.items.length){
      state.remote = d.items; write("ph_items_v1", d.items);
    }
  }catch(e){}
}
function stockInfo(p){
  if (p.stock <= 0) return { cls:"stock-out", label:"خلص من المخزن", pill:'<span class="pill pill-out">غير متوفر</span>' };
  if (p.stock <= 8) return { cls:"stock-low", label:"آخر " + p.stock + " علبة", pill:"" };
  return { cls:"stock-ok", label:"متوفر", pill:"" };
}
function discountPct(p){ return p.old && p.old < p.price ? Math.round((1 - p.old / p.price) * 100) : 0; }

/* ---------- رسم علبة الدوا (SVG داخلي) ---------- */
const FORM_ART = {
  "أقراص":"pill", "كبسولات":"pill", "أمبولات":"amp", "كريم":"tube", "جل":"tube", "لوشن":"tube",
  "غسول":"bottle", "شامبو":"bottle", "معجون":"tube", "قطرة":"drop", "نقط":"drop", "جهاز":"device",
  "محلول":"bottle", "حفاضات":"box", "بودرة":"box", "مناديل":"box", "بلاستر":"box", "كمامات":"box",
  "سرنجات":"syringe", "أقلام":"pen"
};
const CAT_COLOR = { otc:["#12a37c","#0b6b52"], rx:["#5b6ed6","#3b4bab"], vit:["#e0a13a","#b8761a"],
  care:["#e07aa8","#b54d7f"], baby:["#5cb6d6","#2f86a8"], tools:["#7f8f8a","#5b6b66"] };

function art(p, big){
  const t = FORM_ART[p.form] || "box";
  const c = CAT_COLOR[p.cat] || CAT_COLOR.otc;
  const g = "g" + p.id;
  const shape = {
    pill: `<rect x="34" y="18" width="28" height="60" rx="14" fill="url(#${g})"/><rect x="34" y="18" width="28" height="30" rx="14" fill="rgba(255,255,255,.55)"/><path d="M34 48h28" stroke="rgba(255,255,255,.9)" stroke-width="2"/>`,
    amp: `<rect x="40" y="14" width="16" height="14" rx="3" fill="url(#${g})"/><rect x="36" y="28" width="24" height="46" rx="6" fill="url(#${g})" opacity=".85"/><path d="M42 36v30M48 36v30M54 36v30" stroke="rgba(255,255,255,.5)" stroke-width="1.5"/>`,
    tube: `<path d="M36 22h24v48a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z" fill="url(#${g})"/><rect x="42" y="12" width="12" height="10" rx="2" fill="url(#${g})" opacity=".8"/><rect x="36" y="44" width="24" height="12" fill="rgba(255,255,255,.6)"/>`,
    bottle: `<rect x="42" y="12" width="12" height="10" rx="2" fill="url(#${g})"/><path d="M34 26h28v44a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6z" fill="url(#${g})"/><rect x="34" y="44" width="28" height="16" fill="rgba(255,255,255,.6)"/>`,
    drop: `<rect x="41" y="10" width="14" height="12" rx="2" fill="url(#${g})"/><path d="M36 24h24v42a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z" fill="url(#${g})"/><circle cx="48" cy="46" r="5" fill="rgba(255,255,255,.75)"/>`,
    device: `<rect x="24" y="24" width="48" height="42" rx="8" fill="url(#${g})"/><rect x="32" y="32" width="32" height="18" rx="4" fill="rgba(255,255,255,.85)"/><circle cx="40" cy="58" r="3" fill="rgba(255,255,255,.85)"/><circle cx="52" cy="58" r="3" fill="rgba(255,255,255,.85)"/>`,
    box: `<rect x="26" y="26" width="44" height="42" rx="6" fill="url(#${g})"/><path d="M26 38h44" stroke="rgba(255,255,255,.7)" stroke-width="2"/><rect x="42" y="18" width="12" height="10" rx="2" fill="rgba(255,255,255,.55)"/>`,
    syringe: `<path d="M30 62 62 30" stroke="url(#${g})" stroke-width="10" stroke-linecap="round"/><path d="M56 24l8 8" stroke="url(#${g})" stroke-width="6" stroke-linecap="round"/>`,
    pen: `<rect x="42" y="12" width="12" height="58" rx="6" fill="url(#${g})"/><rect x="45" y="66" width="6" height="10" rx="3" fill="rgba(255,255,255,.7)"/>`
  }[t];
  return `<svg viewBox="0 0 96 96" ${big ? "" : 'width="96" height="96"'} role="img" aria-label="${esc(p.name)}">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs>
    <circle cx="48" cy="48" r="42" fill="#fff" opacity=".7"/>${shape}</svg>`;
}

/* ---------- كارت الصنف ---------- */
function card(p){
  const st = stockInfo(p);
  const off = discountPct(p);
  return `<article class="card">
    <a class="card-media" href="#/p/${p.id}" aria-label="${esc(p.name)}">
      ${p.rx ? '<span class="pill pill-rx">بوصفة</span>' : ""}
      ${off ? `<span class="pill pill-off" style="top:${p.rx ? 40 : 10}px">خصم ${off}٪</span>` : ""}
      ${art(p)}
    </a>
    <div class="card-body">
      <span class="p-cat">${esc(catName(p.cat))}</span>
      <a href="#/p/${p.id}"><h3 class="p-name">${esc(p.name)}</h3></a>
      <div class="p-sci">${esc(p.sci && p.sci !== "—" ? p.sci : p.brand)}</div>
      <div class="stock ${st.cls}">${esc(st.label)}</div>
      <div class="p-foot">
        <div class="price"><b>${money(p.price)}</b>${p.old ? `<del>${money(p.old)}</del>` : ""}</div>
        <button class="add-btn" data-add="${p.id}" ${p.stock <= 0 ? "disabled" : ""} aria-label="أضف ${esc(p.name)}">
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
        </button>
      </div>
    </div>
  </article>`;
}

/* ---------- هيدر السلة ---------- */
function cartCount(){ return Object.values(state.cart).reduce((a, b) => a + b, 0); }
function cartTotal(){
  return Object.entries(state.cart).reduce((sum, [id, q]) => { const p = product(id); return sum + (p ? p.price * q : 0); }, 0);
}
function syncCartBadge(){
  const n = cartCount();
  const b = $("#cartCount");
  b.textContent = n; b.hidden = n === 0;
}
function addToCart(id, qty){
  const p = product(id);
  if (!p || p.stock <= 0) return toast("الصنف ده غير متوفر حاليًا", "err");
  const cur = state.cart[id] || 0;
  const next = Math.min(cur + (qty || 1), p.stock);
  state.cart[id] = next;
  write(LS.cart, state.cart); syncCartBadge(); renderDrawer();
  toast("تم إضافة " + p.name + " للسلة", "ok");
}

/* ---------- الروتر ---------- */
function route(){
  const h = location.hash.replace(/^#/, "") || "/";
  const [path, qs] = h.split("?");
  const q = new URLSearchParams(qs || "");
  const seg = path.split("/").filter(Boolean);
  const app = $("#app");
  let nav = "";
  let html = "";

  if (seg.length === 0) { html = viewHome(); nav = "home"; }
  else if (seg[0] === "c" && seg[1]) { html = viewList({ cat: seg[1] }); nav = seg[1]; }
  else if (seg[0] === "search") { html = viewList({ q: q.get("q") || "" }); nav = "search"; }
  else if (seg[0] === "offers") { html = viewList({ offers: true }); nav = "offers"; }
  else if (seg[0] === "p" && seg[1]) { html = viewProduct(seg[1]); }
  else if (seg[0] === "cart") { html = viewCart(); nav = "cart"; }
  else if (seg[0] === "checkout") { html = viewCheckout(); }
  else if (seg[0] === "orders") { html = viewOrders(); nav = "orders"; }
  else if (seg[0] === "rx") { html = viewRx(); nav = "rx"; }
  else if (seg[0] === "admin") { html = viewAdmin(); }
  else if (seg[0] === "status") { html = viewStatus(); }
  else { html = `<div class="empty"><div class="big">🤷</div><h2>الصفحة مش موجودة</h2><p><a class="btn" href="#/">ارجع للرئيسية</a></p></div>`; }

  app.innerHTML = html;
  app.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });

  $$("#mainNav a").forEach(a => a.classList.toggle("active", a.dataset.nav === nav));
  $$(".bottomnav a").forEach(a => a.classList.toggle("active", a.dataset.nav === nav));
  if (seg[0] === "orders" && typeof syncOrders === "function") syncOrders();
  if (seg[0] === "rx") afterRxRender();
  if (seg[0] === "admin") afterAdminRender();
}

/* ---------- الرئيسية ---------- */
function viewHome(){
  const offers = allProducts().filter(p => p.old && p.old < p.price).slice(0, 4);
  const hot = allProducts().filter(p => p.hot).slice(0, 4);
  const lowPrice = allProducts().filter(p => p.cat === "otc").slice(0, 8);
  return `
  <section class="hero">
    <div class="hero-in">
      <h1>دواك ومستلزمات بيتك… على باب البيت</h1>
      <p>اطلب من صيدلية ايمان غانم أونلاين، أو ابعت صورة الروشتة والذكاء الاصطناعي يقراها ويبعتها للصيدلي يراجعها ويجهزهالك.</p>
      <div class="hero-actions">
        <a class="btn btn-lg" href="#/c/otc">اطلب دوا</a>
        <a class="btn btn-lg btn-ghost" href="#/rx">📄 ابعت روشتة</a>
      </div>
    </div>
  </section>

  <section class="trust">
    <div class="trust-item"><span class="ico">🚚</span><div><b>توصيل سريع</b><span>${PHARMACY.city} والمراكز المجاورة</span></div></div>
    <div class="trust-item"><span class="ico">✅</span><div><b>أدوية أصلية</b><span>من موردين معتمدين</span></div></div>
    <div class="trust-item"><span class="ico">👨‍⚕️</span><div><b>مراجعة صيدلي</b><span>كل روشتة بتتراجع قبل الصرف</span></div></div>
    <div class="trust-item"><span class="ico">💳</span><div><b>الدفع عند الاستلام</b><span>كاش أو إنستاباي</span></div></div>
  </section>

  <section class="section">
    <div class="section-head"><h2>تسوّق حسب القسم</h2></div>
    <div class="cats">
      ${CATEGORIES.map(c => `<a class="cat" href="#/c/${c.id}"><span class="emoji">${c.emoji}</span><b>${esc(c.name)}</b><small>${esc(c.short)}</small></a>`).join("")}
    </div>
  </section>

  ${offers.length ? `<section class="section">
    <div class="section-head"><h2>🔥 عروض الأسبوع</h2><a href="#/offers">كل العروض</a></div>
    <div class="grid">${offers.map(card).join("")}</div>
  </section>` : ""}

  <section class="section">
    <div class="section-head"><h2>الأكثر طلبًا</h2><a href="#/c/otc">شوف الكل</a></div>
    <div class="grid">${hot.map(card).join("")}</div>
  </section>

  <section class="section">
    <div class="notice notice-info" style="margin-bottom:14px">
      <span>ℹ️</span>
      <div><b>نسخة تجريبية.</b> كل الأصناف والأسعار والكميات هنا بيانات تجريبية للعرض. البيانات الحقيقية هتتحط من ملف <code>assets/data.js</code> أو من لوحة الصيدلي.</div>
    </div>
  </section>

  <section class="section">
    <div class="section-head"><h2>أدوية شائعة</h2><a href="#/search">ابحث عن دوا</a></div>
    <div class="grid">${lowPrice.map(card).join("")}</div>
  </section>`;
}

/* ---------- قائمة / بحث ---------- */
function viewList(opt){
  let list = allProducts();
  let title = "كل الأصناف";
  if (opt.cat) { list = list.filter(p => p.cat === opt.cat); title = catName(opt.cat); }
  if (opt.offers) { list = list.filter(p => p.old && p.old < p.price); title = "العروض"; }
  if (opt.q) {
    const q = opt.q.trim().toLowerCase();
    list = list.filter(p => (p.name + " " + p.sci + " " + p.brand + " " + p.form + " " + catName(p.cat)).toLowerCase().includes(q));
    title = "نتيجة البحث عن: " + opt.q;
  }
  const sort = state.filter.sort;
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  else if (sort === "high") list.sort((a, b) => b.price - a.price);
  else if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name, "ar"));
  else list.sort((a, b) => (b.hot ? 1 : 0) - (a.hot ? 1 : 0));

  return `
  <div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <span>${esc(title)}</span></div>
  <div class="section-head"><h2>${esc(title)}</h2></div>
  <div class="toolbar">
    <a class="chip ${!opt.cat && !opt.offers ? "on" : ""}" href="#/search">الكل</a>
    ${CATEGORIES.map(c => `<a class="chip ${opt.cat === c.id ? "on" : ""}" href="#/c/${c.id}">${c.emoji} ${esc(c.name)}</a>`).join("")}
    <select id="sortSel" aria-label="ترتيب">
      <option value="pop" ${sort === "pop" ? "selected" : ""}>الأكثر طلبًا</option>
      <option value="low" ${sort === "low" ? "selected" : ""}>الأرخص أولًا</option>
      <option value="high" ${sort === "high" ? "selected" : ""}>الأغلى أولًا</option>
      <option value="name" ${sort === "name" ? "selected" : ""}>الاسم (أ–ي)</option>
    </select>
    <span class="count">${list.length} صنف</span>
  </div>
  ${list.length ? `<div class="grid">${list.map(card).join("")}</div>`
    : `<div class="empty"><div class="big">🔍</div><h3>مفيش نتيجة للبحث ده</h3><p>جرّب اسم تاني أو ابعت صورة الروشتة للصيدلي.</p><a class="btn btn-outline" href="#/rx">ابعت روشتة</a></div>`}`;
}

/* ---------- صفحة الصنف ---------- */
function viewProduct(id){
  const p = product(id);
  if (!p) return `<div class="empty"><div class="big">🤷</div><h3>الصنف مش موجود</h3><a class="btn" href="#/">الرئيسية</a></div>`;
  const st = stockInfo(p);
  const off = discountPct(p);
  const related = allProducts().filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  return `
  <div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <a href="#/c/${p.cat}">${esc(catName(p.cat))}</a> <span>/</span> <span>${esc(p.name)}</span></div>
  <div class="pdp">
    <div class="pdp-media">
      ${p.rx ? '<span class="pill pill-rx">بوصفة طبية</span>' : ""}
      ${off ? `<span class="pill pill-off" style="top:${p.rx ? 44 : 12}px">خصم ${off}٪</span>` : ""}
      ${art(p, true)}
    </div>
    <div>
      <h1>${esc(p.name)}</h1>
      <div class="sci">${esc(p.sci && p.sci !== "—" ? p.sci : "")} ${p.brand ? "· " + esc(p.brand) : ""}</div>
      <div class="tagrow">
        <span class="tag">${esc(p.form)}</span>
        <span class="tag gray">${esc(p.size)}</span>
        ${p.rx ? '<span class="tag blue">يصرف بوصفة</span>' : '<span class="tag">بدون وصفة</span>'}
      </div>
      <div class="price-row"><b>${money(p.price)}</b>${p.old ? `<del class="muted">${money(p.old)}</del>` : ""}
        <span class="stock ${st.cls}" style="margin-inline-start:auto">${esc(st.label)}</span></div>
      <p class="muted" style="font-size:14px">${esc(p.desc)}</p>
      ${p.rx ? `<div class="notice notice-warn" style="margin:14px 0"><span>⚠️</span><div><b>الدوا ده بوصفة طبية.</b> الصيدلي مش هيصرفه غير بعد ما يشوف الروشتة. ابعت صورة الروشتة مع الطلب.</div></div>` : ""}
      ${p.stock <= 0 ? `<div class="notice notice-danger" style="margin:14px 0"><span>⛔</span><div>الصنف خلص من المخزن حاليًا. <a href="#/c/${p.cat}">شوف بدائل في نفس القسم</a>.</div></div>` : ""}
      <div class="pdp-actions">
        <div class="qty"><button data-q="-1" aria-label="أقل">−</button><input id="pdpQty" value="1" inputmode="numeric" aria-label="الكمية"><button data-q="1" aria-label="أكتر">+</button></div>
        <button class="btn btn-lg" data-add="${p.id}" ${p.stock <= 0 ? "disabled" : ""}>أضف للسلة</button>
        <a class="btn btn-lg btn-outline" href="#/rx">📄 ابعت روشتة</a>
      </div>
      <div class="specs">
        <div><span>الاسم العلمي</span><span>${esc(p.sci)}</span></div>
        <div><span>الشركة</span><span>${esc(p.brand)}</span></div>
        <div><span>الشكل</span><span>${esc(p.form)}</span></div>
        <div><span>العبوة</span><span>${esc(p.size)}</span></div>
        <div><span>الكود</span><span>${esc(p.id)}</span></div>
        <div><span>المتاح</span><span>${p.stock} علبة</span></div>
      </div>
    </div>
  </div>
  ${related.length ? `<section class="section" style="margin-top:26px">
    <div class="section-head"><h2>أصناف قريبة</h2><a href="#/c/${p.cat}">شوف القسم</a></div>
    <div class="grid">${related.map(card).join("")}</div></section>` : ""}`;
}

/* ---------- بحث فوري ---------- */
function bindSearch(){
  const input = $("#searchInput"), box = $("#suggest");
  const render = () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { box.hidden = true; return; }
    const hits = allProducts().filter(p => (p.name + " " + p.sci + " " + p.brand).toLowerCase().includes(q)).slice(0, 6);
    box.innerHTML = hits.length
      ? hits.map(p => `<a href="#/p/${p.id}"><span>${catEmoji(p.cat)}</span><span>${esc(p.name)}</span><span class="s-price">${money(p.price)}</span></a>`).join("")
      : `<div class="s-empty">مفيش نتيجة — جرّب اسم تاني</div>`;
    box.hidden = false;
  };
  input.addEventListener("input", render);
  input.addEventListener("focus", render);
  document.addEventListener("click", e => { if (!e.target.closest(".search")) box.hidden = true; });
  $("#searchForm").addEventListener("submit", e => {
    e.preventDefault();
    const q = input.value.trim();
    box.hidden = true;
    location.hash = q ? "#/search?q=" + encodeURIComponent(q) : "#/search";
  });
  $("#rxBtn").addEventListener("click", () => location.hash = "#/rx");
  $("#cartBtn").addEventListener("click", openDrawer);
}
