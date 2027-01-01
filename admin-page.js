export const ADMIN_HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>لوحة إدارة صيدلية ايمان غانم</title>
<meta name="theme-color" content="#0e7a5f">
<link rel="icon" href="https://khaledmoali911-lang.github.io/emam-ghonaim-pharmacy/logo.svg" type="image/svg+xml">
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet">
<style>
:root{--g:#0e7a5f;--g2:#12a37c;--g3:#e7f5f0;--ink:#12241f;--muted:#6b7f79;--line:#e3ece9;--bg:#f4f8f7;--card:#fff;--warn:#a45a00;--warnbg:#fff6e5;--danger:#b42318;--dangerbg:#fdeceb;--ok:#0b6b4f;--okbg:#e6f6ef;--r:16px}
*{box-sizing:border-box}
body{margin:0;font-family:Tajawal,system-ui,Tahoma,sans-serif;background:var(--bg);color:var(--ink);font-size:15px;line-height:1.6}
button,input,select,textarea{font-family:inherit;font-size:14px}
a{color:inherit}
.wrap{max-width:1100px;margin:0 auto;padding:0 14px}
.hide{display:none!important}

/* login */
.login{min-height:100vh;display:grid;place-items:center;background:linear-gradient(140deg,#0e7a5f,#0a5b46 60%,#083f31);padding:20px}
.login-card{background:#fff;border-radius:22px;padding:28px 24px;width:min(400px,100%);box-shadow:0 20px 60px rgba(0,0,0,.25)}
.login-card img{width:64px;height:64px;display:block;margin:0 auto 12px}
.login-card h1{font-size:19px;text-align:center;margin:0 0 4px}
.login-card p{text-align:center;color:var(--muted);font-size:13px;margin:0 0 20px}

/* shell */
header.app{position:sticky;top:0;z-index:20;background:#fff;border-bottom:1px solid var(--line);box-shadow:0 4px 16px rgba(16,45,38,.05)}
.head{display:flex;align-items:center;gap:10px;padding:10px 0}
.head img{width:38px;height:38px}
.head b{font-size:16px;display:block;line-height:1.2}
.head small{color:var(--muted);font-size:11.5px}
.head .sp{margin-inline-start:auto;display:flex;gap:6px;align-items:center}
.tabs{display:flex;gap:4px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.tabs button{border:0;background:transparent;padding:10px 12px;font-size:13.5px;font-weight:700;color:var(--muted);border-bottom:3px solid transparent;white-space:nowrap}
.tabs button.on{color:var(--g);border-bottom-color:var(--g)}
main{padding:16px 0 90px}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px;margin-bottom:12px}
h2{font-size:18px;margin:0 0 12px}
h3{font-size:15px;margin:0 0 10px}
.row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.btn{border:0;border-radius:11px;padding:10px 16px;font-weight:700;background:var(--g);color:#fff;cursor:pointer}
.btn:hover{filter:brightness(1.06)}
.btn.ghost{background:#fff;color:var(--g);border:1.5px solid #cfe6de}
.btn.soft{background:var(--g3);color:var(--g)}
.btn.danger{background:var(--dangerbg);color:var(--danger);border:1px solid #f5c9c5}
.btn.sm{padding:7px 11px;font-size:12.5px;border-radius:9px}
.btn:disabled{opacity:.5;cursor:not-allowed}
input,select,textarea{width:100%;border:1.5px solid var(--line);border-radius:11px;padding:10px 12px;background:#fff;color:var(--ink);outline:none}
input:focus,select:focus,textarea:focus{border-color:var(--g2);box-shadow:0 0 0 3px rgba(18,163,124,.12)}
label{display:block;font-size:12.5px;font-weight:700;color:#31463f;margin:0 0 5px}
.field{margin-bottom:10px}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px}
.stat{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 14px}
.stat b{display:block;font-size:22px;line-height:1.2}
.stat span{font-size:12px;color:var(--muted)}
.stat.warn b{color:var(--warn)}.stat.danger b{color:var(--danger)}
.tbl{width:100%;border-collapse:collapse;font-size:13.5px}
.tbl th{text-align:right;font-size:11.5px;color:var(--muted);padding:8px 6px;border-bottom:1px solid var(--line);white-space:nowrap}
.tbl td{padding:9px 6px;border-bottom:1px solid #f3f8f6;vertical-align:middle}
.tbl tr:hover td{background:#fbfdfc}
.pill{font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;white-space:nowrap;display:inline-block}
.p-new{background:var(--warnbg);color:var(--warn)}
.p-prep{background:#eef2ff;color:#3b4bab}
.p-way{background:#e8f4ff;color:#1e5f8a}
.p-done{background:var(--okbg);color:var(--ok)}
.p-rx{background:#eef2ff;color:#3b4bab}
.p-out{background:var(--dangerbg);color:var(--danger)}
.p-low{background:var(--warnbg);color:var(--warn)}
.muted{color:var(--muted);font-size:12.5px}
.list-item{border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:10px;background:#fff}
.list-item .top{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px}
.list-item .top b{font-size:14.5px}
.list-item .sp{margin-inline-start:auto;display:flex;gap:6px}
.empty{text-align:center;color:var(--muted);padding:36px 10px}
.toast{position:fixed;bottom:18px;right:50%;transform:translateX(50%);background:#12241f;color:#fff;padding:10px 18px;border-radius:11px;font-size:13px;z-index:99;box-shadow:0 10px 30px rgba(0,0,0,.2)}
.toast.err{background:#8f1d16}.toast.ok{background:#0b5c45}
.modal{position:fixed;inset:0;background:rgba(10,25,20,.45);display:grid;place-items:center;padding:14px;z-index:60}
.modal .box{background:#fff;border-radius:18px;width:min(560px,100%);max-height:92vh;overflow:auto;padding:18px}
.imgbox{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#f7faf9}
.imgbox img{width:100%;display:block}
.line{border:1px solid var(--line);border-radius:12px;padding:10px;margin-bottom:8px;background:#fff}
.line.bad{border-color:#f3c9c4;background:#fffafa}
.line.rev{border-color:#f3ddb0;background:#fffdf7}
.line .lh{display:flex;gap:8px;align-items:center;margin-bottom:6px}
.line .lh b{font-size:14px}
.line input{margin-top:6px}
.iframe{width:100%;height:70vh;border:1px solid var(--line);border-radius:14px;background:#fff}
@media(max-width:720px){
  .stats{grid-template-columns:1fr 1fr}
  .g2,.g3{grid-template-columns:1fr}
  .tbl .hidem{display:none}
  main{padding-bottom:80px}
}
</style>
</head>
<body>

<div id="login" class="login">
  <div class="login-card">
    <img src="https://khaledmoali911-lang.github.io/emam-ghonaim-pharmacy/logo.svg" alt="">
    <h1>لوحة إدارة صيدلية ايمان غانم</h1>
    <p>دخول فريق الصيدلية</p>
    <div class="field"><label>الإيميل</label><input id="lEmail" type="email" autocomplete="username" placeholder="name@pharmacy.com"></div>
    <div class="field"><label>كلمة السر</label><input id="lPass" type="password" autocomplete="current-password" placeholder="••••••••"></div>
    <button class="btn" id="lBtn" style="width:100%">دخول</button>
    <p class="muted" id="lErr" style="text-align:center;color:#b42318;margin-top:10px"></p>
  </div>
</div>

<div id="app" class="hide">
  <header class="app">
    <div class="wrap">
      <div class="head">
        <img src="https://khaledmoali911-lang.github.io/emam-ghonaim-pharmacy/logo.svg" alt="">
        <div><b>صيدلية ايمان غانم</b><small id="whoami"></small></div>
        <div class="sp">
          <a class="btn sm ghost" href="https://khaledmoali911-lang.github.io/emam-ghonaim-pharmacy/" target="_blank">الموقع</a>
          <button class="btn sm danger" id="logout">خروج</button>
        </div>
      </div>
      <div class="tabs" id="tabs">
        <button data-t="items" class="on">الأصناف</button>
        <button data-t="low">النواقص</button>
        <button data-t="orders">الطلبات</button>
        <button data-t="rx">الروشتات</button>
        <button data-t="import">استيراد</button>
        <button data-t="report">التقرير</button>
        <button data-t="preview">معاينة الموقع</button>
      </div>
    </div>
  </header>
  <main><div class="wrap" id="view"></div></main>
</div>

<script>
const API = "";
const SITE = "https://khaledmoali911-lang.github.io/emam-ghonaim-pharmacy/";
const CATS = [["otc","أدوية بدون وصفة"],["rx","أدوية بوصفة"],["vit","فيتامينات"],["care","عناية وتجميل"],["baby","أم وطفل"],["tools","أدوات ومستلزمات"]];
const state = { token: localStorage.getItem("ph_admin_token") || "", email: "", tab: "items", items: [], orders: [], rx: [], settings: { lowStock: 8 }, q: "", sort: "new", open: null };

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = n => Number(n || 0).toLocaleString("ar-EG") + " ج.م";

function toast(msg, k){ const d = document.createElement("div"); d.className = "toast " + (k || ""); d.textContent = msg; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

async function api(path, opt){
  const o = Object.assign({ headers: {} }, opt || {});
  o.headers["content-type"] = "application/json";
  if (state.token) o.headers["Authorization"] = "Bearer " + state.token;
  const r = await fetch(API + path, o);
  let d = {};
  try { d = await r.json(); } catch(e) {}
  if (r.status === 401){ logout(); throw new Error("الجلسة انتهت — سجّل دخول تاني"); }
  if (!r.ok) throw new Error(d.error || ("خطأ " + r.status));
  return d;
}

/* ---------- الدخول ---------- */
$("#lBtn").onclick = async () => {
  $("#lErr").textContent = "";
  try{
    const d = await api("/api/admin/login", { method: "POST", body: JSON.stringify({ email: $("#lEmail").value, password: $("#lPass").value }) });
    state.token = d.token; state.email = d.email;
    localStorage.setItem("ph_admin_token", d.token);
    start();
  }catch(e){ $("#lErr").textContent = e.message; }
};
$("#lPass").addEventListener("keydown", e => { if (e.key === "Enter") $("#lBtn").click(); });
function logout(){ state.token = ""; localStorage.removeItem("ph_admin_token"); $("#app").classList.add("hide"); $("#login").classList.remove("hide"); }
$("#logout").onclick = logout;

async function start(){
  try{
    const me = await api("/api/admin/me");
    state.email = me.email;
    $("#whoami").textContent = me.email;
    $("#login").classList.add("hide"); $("#app").classList.remove("hide");
    await loadAll();
    render();
  }catch(e){ logout(); $("#lErr").textContent = e.message; }
}

async function loadAll(){
  const [i, o, r] = await Promise.all([api("/api/admin/items"), api("/api/admin/orders"), api("/api/admin/rx")]);
  state.items = i.items || []; state.settings = i.settings || { lowStock: 8 };
  state.orders = o.orders || []; state.rx = r.rx || [];
}

$("#tabs").onclick = e => {
  const b = e.target.closest("button[data-t]"); if (!b) return;
  state.tab = b.dataset.t;
  [...document.querySelectorAll("#tabs button")].forEach(x => x.classList.toggle("on", x.dataset.t === state.tab));
  render();
};

function render(){
  const v = $("#view");
  if (state.tab === "items") v.innerHTML = viewItems();
  else if (state.tab === "low") v.innerHTML = viewLow();
  else if (state.tab === "orders") v.innerHTML = viewOrders();
  else if (state.tab === "rx") v.innerHTML = viewRx();
  else if (state.tab === "import") v.innerHTML = viewImport();
  else if (state.tab === "report") v.innerHTML = viewReport();
  else if (state.tab === "preview") v.innerHTML = '<div class="card"><h2>معاينة الموقع</h2><p class="muted">نفس اللي الناس شايفينه — أي تعديل بتعمله هنا بيظهر فيه.</p><iframe class="iframe" src="' + SITE + '"></iframe></div>';
  bind();
  if (state.tab === "report") loadReport();
}

/* ---------- الأصناف ---------- */
function filtered(){
  let list = state.items.slice();
  const q = state.q.trim().toLowerCase();
  if (q) list = list.filter(x => (x.name + " " + (x.sci||"") + " " + (x.brand||"")).toLowerCase().includes(q));
  if (state.sort === "low") list.sort((a,b) => a.stock - b.stock);
  else if (state.sort === "name") list.sort((a,b) => a.name.localeCompare(b.name, "ar"));
  else if (state.sort === "price") list.sort((a,b) => b.price - a.price);
  else list.sort((a,b) => (b.updated||0) - (a.updated||0));
  return list;
}
function catName(c){ return (CATS.find(x => x[0] === c) || [,"غير محدد"])[1]; }

function viewItems(){
  const list = filtered();
  const out = state.items.filter(x => x.stock <= 0).length;
  const low = state.items.filter(x => x.stock > 0 && x.stock <= state.settings.lowStock).length;
  return \`
  <div class="stats">
    <div class="stat"><b>\${state.items.length}</b><span>صنف</span></div>
    <div class="stat danger"><b>\${out}</b><span>خلص</span></div>
    <div class="stat warn"><b>\${low}</b><span>قرب يخلص</span></div>
    <div class="stat"><b>\${money(state.items.reduce((s,x)=>s+x.price*x.stock,0))}</b><span>قيمة المخزون</span></div>
  </div>
  <div class="card">
    <div class="row" style="margin-bottom:12px">
      <input id="q" placeholder="ابحث باسم الصنف أو الشركة…" value="\${esc(state.q)}" style="flex:1;min-width:180px">
      <select id="sort" style="width:auto"><option value="new">الأحدث</option><option value="name">الاسم</option><option value="low">الأقل مخزون</option><option value="price">الأغلى</option></select>
      <button class="btn" id="addItem">+ صنف جديد</button>
    </div>
    \${list.length ? \`<div style="overflow:auto"><table class="tbl">
      <thead><tr><th>الصنف</th><th class="hidem">القسم</th><th>السعر</th><th>المخزون</th><th></th></tr></thead>
      <tbody>\${list.map(x => \`<tr>
        <td><b>\${esc(x.name)}</b>\${x.rx?' <span class="pill p-rx">بوصفة</span>':''}<div class="muted">\${esc(x.size||"")} \${x.brand?"· "+esc(x.brand):""}</div></td>
        <td class="hidem muted">\${esc(catName(x.cat))}</td>
        <td>\${money(x.price)}</td>
        <td>\${x.stock<=0?'<span class="pill p-out">خلص</span>':x.stock<=state.settings.lowStock?'<span class="pill p-low">'+x.stock+'</span>':x.stock}</td>
        <td><div class="row" style="justify-content:flex-end"><button class="btn sm soft" data-edit="\${x.id}">تعديل</button><button class="btn sm danger" data-del="\${x.id}">حذف</button></div></td>
      </tr>\`).join("")}</tbody></table></div>\` : '<div class="empty">مفيش أصناف — اضغط «صنف جديد» أو استورد ملف.</div>'}
  </div>\`;
}

function viewLow(){
  const out = state.items.filter(x => x.stock <= 0);
  const low = state.items.filter(x => x.stock > 0 && x.stock <= state.settings.lowStock);
  const row = x => \`<div class="list-item"><div class="top"><b>\${esc(x.name)}</b>
    \${x.stock<=0?'<span class="pill p-out">خلص</span>':'<span class="pill p-low">باقي '+x.stock+'</span>'}
    <span class="sp"><button class="btn sm soft" data-stock="\${x.id}">تعديل الكمية</button></span></div>
    <div class="muted">\${esc(x.size||"")} · \${esc(catName(x.cat))}</div></div>\`;
  return \`<div class="card"><h2>النواقص</h2>
    <p class="muted">حد التنبيه الحالي: \${state.settings.lowStock} علبة — <a href="#" id="setLow">تغيير</a></p>
    <h3>خلص من المخزن (\${out.length})</h3>\${out.length?out.map(row).join(""):'<div class="empty">مفيش</div>'}
    <h3 style="margin-top:16px">آخر كام علبة (\${low.length})</h3>\${low.length?low.map(row).join(""):'<div class="empty">مفيش</div>'}
  </div>\`;
}

/* ---------- الطلبات ---------- */
const STATUSES = ["جديد","بيتجهز","في الطريق","تم التسليم"];
function stPill(s){
  const c = s === "جديد" ? "p-new" : s === "بيتجهز" ? "p-prep" : s === "في الطريق" ? "p-way" : "p-done";
  return '<span class="pill ' + c + '">' + esc(s || "جديد") + '</span>';
}
function viewOrders(){
  if (!state.orders.length) return '<div class="card"><h2>الطلبات</h2><div class="empty">مفيش طلبات لسه</div></div>';
  return '<div class="card"><h2>الطلبات (' + state.orders.length + ')</h2>' + state.orders.map(o => \`
    <div class="list-item">
      <div class="top"><b>\${esc(o.num)}</b> \${stPill(o.status)}
        <span class="sp"><button class="btn sm soft" data-order="\${esc(o.num)}">فتح</button></span></div>
      <div class="muted">\${esc(o.name||"")} · \${esc(o.phone||"")} · \${esc(o.area||"")} · \${money(o.total)}</div>
      \${(o.replies&&o.replies.length)?'<div class="muted" style="margin-top:6px">آخر رد: '+esc(o.replies[o.replies.length-1].text)+'</div>':''}
    </div>\`).join("") + '</div>';
}

function openOrder(num){
  const o = state.orders.find(x => x.num === num); if (!o) return;
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = \`<div class="box">
    <div class="row" style="justify-content:space-between"><h3 style="margin:0">طلب \${esc(o.num)}</h3><button class="btn sm ghost" id="closeM">إغلاق</button></div>
    <p class="muted" style="margin:6px 0 12px">\${esc(o.name||"")} · \${esc(o.phone||"")} · \${esc(o.area||"")} — \${esc(o.addr||"")}</p>
    <table class="tbl"><tbody>\${(o.items||[]).map(i=>\`<tr><td>\${esc(i.name)} × \${i.qty}</td><td style="text-align:left">\${money(i.price*i.qty)}</td></tr>\`).join("")}
      <tr><td><b>الإجمالي</b></td><td style="text-align:left"><b>\${money(o.total)}</b></td></tr></tbody></table>
    \${o.notes?'<p class="muted">ملاحظات الزبون: '+esc(o.notes)+'</p>':''}
    <h3 style="margin-top:14px">حالة الطلب</h3>
    <div class="row" id="stRow">\${STATUSES.map(s=>\`<button class="btn sm \${o.status===s?'':'ghost'}" data-setstatus="\${s}">\${s}</button>\`).join("")}</div>
    <h3 style="margin-top:14px">رد للزبون</h3>
    <textarea id="replyBox" placeholder="مثال: طلبك هيوصلك خلال ساعة إن شاء الله"></textarea>
    <div class="row" style="margin-top:8px"><button class="btn" id="sendReply">ابعت الرد</button></div>
    <h3 style="margin-top:16px">الردود السابقة</h3>
    \${(o.replies&&o.replies.length)?o.replies.map(r=>\`<div class="muted" style="border-bottom:1px dashed #eee;padding:6px 0">\${esc(r.text)} <span style="opacity:.6">— \${new Date(r.at).toLocaleString("ar-EG")}</span></div>\`).join(""):'<div class="muted">مفيش ردود</div>'}
  </div>\`;
  document.body.appendChild(m);
  m.querySelector("#closeM").onclick = () => m.remove();
  m.querySelectorAll("[data-setstatus]").forEach(b => b.onclick = async () => {
    try{ await api("/api/admin/orders/update", { method:"POST", body: JSON.stringify({ num: o.num, status: b.dataset.setstatus }) }); await loadAll(); m.remove(); render(); toast("اتغيرت الحالة","ok"); }
    catch(e){ toast(e.message,"err"); }
  });
  m.querySelector("#sendReply").onclick = async () => {
    const t = m.querySelector("#replyBox").value.trim(); if (!t) return;
    try{ await api("/api/admin/orders/update", { method:"POST", body: JSON.stringify({ num: o.num, reply: t }) }); await loadAll(); m.remove(); render(); toast("اتبعت الرد","ok"); }
    catch(e){ toast(e.message,"err"); }
  };
}

/* ---------- الروشتات ---------- */
function viewRx(){
  if (!state.rx.length) return '<div class="card"><h2>الروشتات</h2><div class="empty">مفيش روشتات لسه — أي روشتة تترفع من الموقع هتظهر هنا.</div></div>';
  return '<div class="card"><h2>الروشتات (' + state.rx.length + ')</h2>' + state.rx.map(r => \`
    <div class="list-item">
      <div class="top"><b>\${new Date(r.at).toLocaleString("ar-EG",{dateStyle:"short",timeStyle:"short"})}</b>
        <span class="pill \${r.status==='تمت الموافقة'?'p-done':'p-new'}">\${esc(r.status||'جديد')}</span>
        <span class="sp"><button class="btn sm soft" data-rx="\${r.id}">مراجعة</button></span></div>
      <div class="muted">\${(r.lines||[]).length} سطر · \${(r.lines||[]).filter(l=>l.status!=='confirmed').length} محتاج مراجعة</div>
    </div>\`).join("") + '</div>';
}

function openRx(id){
  const r = state.rx.find(x => x.id === id); if (!r) return;
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = \`<div class="box">
    <div class="row" style="justify-content:space-between"><h3 style="margin:0">روشتة \${new Date(r.at).toLocaleDateString("ar-EG")}</h3><button class="btn sm ghost" id="closeM">إغلاق</button></div>
    <div class="imgbox" style="margin:10px 0"><img src="\${r.image}" alt="الروشتة"></div>
    <div id="lines">\${(r.lines||[]).map((l,i)=>\`
      <div class="line \${l.status==='unreadable'?'bad':l.status==='mismatch'?'rev':''}">
        <div class="lh"><b>\${i+1}) \${esc(l.name||'—')}</b><span class="pill \${l.status==='confirmed'?'p-done':l.status==='unreadable'?'p-out':'p-low'}">\${l.status==='confirmed'?'مطابق':l.status==='unreadable'?'غير مقروء':'مراجعة'}</span></div>
        <div class="muted">الجرعة: \${esc(l.dose||'—')} · الكمية: \${esc(l.qty||'—')}</div>
        <div class="g2" style="margin-top:6px">
          <input value="\${esc(l.name||'')}" data-f="name" data-i="\${i}" placeholder="اسم الدوا">
          <input value="\${esc(l.dose||'')}" data-f="dose" data-i="\${i}" placeholder="الجرعة">
        </div>
        <div class="row" style="margin-top:6px"><button class="btn sm danger" data-wrong="\${i}">علّم السطر غلط</button></div>
      </div>\`).join("")}</div>
    <div class="row" style="margin-top:10px"><button class="btn" id="saveRx">حفظ</button><button class="btn soft" id="approveRx">موافقة نهائية</button></div>
  </div>\`;
  document.body.appendChild(m);
  const lines = JSON.parse(JSON.stringify(r.lines||[]));
  m.querySelector("#closeM").onclick = () => m.remove();
  m.querySelectorAll("[data-f]").forEach(inp => inp.oninput = () => { lines[Number(inp.dataset.i)][inp.dataset.f] = inp.value; });
  m.querySelectorAll("[data-wrong]").forEach(b => b.onclick = () => { const i = Number(b.dataset.wrong); lines[i].status = "unreadable"; lines[i].note = "الصيدلي علّم السطر كخطأ"; toast("اتعلّم كخطأ","ok"); });
  m.querySelector("#saveRx").onclick = async () => {
    try{ await api("/api/admin/rx/update", { method:"POST", body: JSON.stringify({ id: r.id, lines }) }); await loadAll(); m.remove(); render(); toast("اتحفظ","ok"); }
    catch(e){ toast(e.message,"err"); }
  };
  m.querySelector("#approveRx").onclick = async () => {
    try{ await api("/api/admin/rx/update", { method:"POST", body: JSON.stringify({ id: r.id, lines, status: "تمت الموافقة" }) }); await loadAll(); m.remove(); render(); toast("تمت الموافقة","ok"); }
    catch(e){ toast(e.message,"err"); }
  };
}

/* ---------- الاستيراد ---------- */
function viewImport(){
  return \`<div class="card">
    <h2>إضافة قاعدة بيانات</h2>
    <p class="muted">ارفع ملف CSV أو JSON فيه أصنافك. الذكاء الاصطناعي هيطابق الأعمدة ويوريك معاينة قبل الحفظ.</p>
    <input type="file" id="impFile" accept=".csv,.json,text/csv,application/json">
    <div id="impPreview" style="margin-top:14px"></div>
  </div>\`;
}

function parseCSV(txt){
  const rows = []; let cur = [], cell = "", q = false;
  for (let i = 0; i < txt.length; i++){
    const c = txt[i];
    if (q){ if (c === '"' && txt[i+1] === '"'){ cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ","){ cur.push(cell); cell = ""; }
    else if (c === "\\n"){ cur.push(cell); rows.push(cur); cur = []; cell = ""; }
    else if (c !== "\\r") cell += c;
  }
  if (cell || cur.length){ cur.push(cell); rows.push(cur); }
  const head = rows.shift() || [];
  return rows.filter(r => r.some(x => x.trim())).map(r => { const o = {}; head.forEach((h, i) => o[h.trim()] = (r[i] || "").trim()); return o; });
}

/* ---------- التقرير ---------- */
async function loadReport(){
  try{
    const d = await api("/api/admin/report");
    const r = d.report;
    $("#view").innerHTML = \`<div class="card">
      <h2>تقرير آخر اليوم</h2>
      <p class="muted">\${new Date().toLocaleString("ar-EG",{dateStyle:"full",timeStyle:"short"})}</p>
      <div class="stats">
        <div class="stat"><b>\${r.items}</b><span>صنف</span></div>
        <div class="stat danger"><b>\${r.out.length}</b><span>خلص</span></div>
        <div class="stat warn"><b>\${r.low.length}</b><span>قرب يخلص</span></div>
        <div class="stat"><b>\${r.ordersToday}</b><span>طلبات النهاردة</span></div>
      </div>
      <h3>خلص من المخزن</h3>\${r.out.length?r.out.map(x=>'<div class="muted">• '+esc(x.name)+' — '+esc(x.size||'')+'</div>').join(""):'<div class="muted">مفيش</div>'}
      <h3 style="margin-top:12px">آخر كام علبة</h3>\${r.low.length?r.low.map(x=>'<div class="muted">• '+esc(x.name)+' — باقي '+x.stock+'</div>').join(""):'<div class="muted">مفيش</div>'}
      <h3 style="margin-top:12px">اقتراحات</h3>\${r.suggestions.map(s=>'<div class="muted">• '+esc(s)+'</div>').join("")}
      <p class="muted" style="margin-top:12px">قيمة طلبات النهاردة: \${money(r.ordersValue)} · طلبات مفتوحة: \${r.openOrders}</p>
    </div>\`;
  }catch(e){ $("#view").innerHTML = '<div class="card"><div class="empty">' + esc(e.message) + '</div></div>'; }
}

/* ---------- ربط الأحداث ---------- */
function bind(){
  const q = $("#q"); if (q) q.oninput = () => { state.q = q.value; render(); $("#q").focus(); };
  const s = $("#sort"); if (s){ s.value = state.sort; s.onchange = () => { state.sort = s.value; render(); }; }
  const add = $("#addItem"); if (add) add.onclick = () => editItem(null);
  document.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => editItem(state.items.find(x => x.id === b.dataset.edit)));
  document.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
    if (!confirm("تحذف الصنف ده؟")) return;
    try{ await api("/api/admin/items/delete", { method:"POST", body: JSON.stringify({ id: b.dataset.del }) }); await loadAll(); render(); toast("اتحذف","ok"); }
    catch(e){ toast(e.message,"err"); }
  });
  document.querySelectorAll("[data-stock]").forEach(b => b.onclick = () => quickStock(state.items.find(x => x.id === b.dataset.stock)));
  document.querySelectorAll("[data-order]").forEach(b => b.onclick = () => openOrder(b.dataset.order));
  document.querySelectorAll("[data-rx]").forEach(b => b.onclick = () => openRx(b.dataset.rx));
  const sl = $("#setLow"); if (sl) sl.onclick = async (e) => {
    e.preventDefault(); const v = prompt("حد التنبيه (عدد العلب)", state.settings.lowStock); if (!v) return;
    try{ await api("/api/admin/settings", { method:"POST", body: JSON.stringify({ lowStock: Number(v) }) }); await loadAll(); render(); toast("اتحفظ","ok"); }
    catch(err){ toast(err.message,"err"); }
  };
  const f = $("#impFile"); if (f) f.onchange = () => importFile(f.files[0]);
}

function quickStock(item){
  if (!item) return;
  const v = prompt("الكمية الجديدة لـ " + item.name, item.stock);
  if (v === null) return;
  api("/api/admin/stock", { method:"POST", body: JSON.stringify({ id: item.id, stock: Number(v) }) })
    .then(async () => { await loadAll(); render(); toast("اتحدث المخزون","ok"); })
    .catch(e => toast(e.message, "err"));
}

function editItem(item){
  const it = item || { cat: "otc", stock: 0, price: 0, rx: false };
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = \`<div class="box">
    <div class="row" style="justify-content:space-between"><h3 style="margin:0">\${item?'تعديل صنف':'صنف جديد'}</h3><button class="btn sm ghost" id="closeM">إغلاق</button></div>
    <div class="field" style="margin-top:12px"><label>اسم الصنف *</label><input id="f_name" value="\${esc(it.name||'')}"></div>
    <div class="g2">
      <div class="field"><label>الاسم العلمي</label><input id="f_sci" value="\${esc(it.sci||'')}"></div>
      <div class="field"><label>الشركة</label><input id="f_brand" value="\${esc(it.brand||'')}"></div>
      <div class="field"><label>القسم</label><select id="f_cat">\${CATS.map(c=>\`<option value="\${c[0]}" \${it.cat===c[0]?'selected':''}>\${c[1]}</option>\`).join("")}</select></div>
      <div class="field"><label>الشكل</label><input id="f_form" value="\${esc(it.form||'')}" placeholder="أقراص / كريم…"></div>
      <div class="field"><label>العبوة</label><input id="f_size" value="\${esc(it.size||'')}" placeholder="٢٠ قرص"></div>
      <div class="field"><label>السعر (ج.م)</label><input id="f_price" type="number" min="0" step="1" value="\${it.price||0}"></div>
      <div class="field"><label>السعر قبل الخصم (اختياري)</label><input id="f_old" type="number" min="0" step="1" value="\${it.old||''}"></div>
      <div class="field"><label>الكمية</label><input id="f_stock" type="number" min="0" step="1" value="\${it.stock||0}"></div>
    </div>
    <div class="field"><label>الوصف</label><textarea id="f_desc">\${esc(it.desc||'')}</textarea></div>
    <label style="display:flex;gap:8px;align-items:center;margin-bottom:12px"><input type="checkbox" id="f_rx" \${it.rx?'checked':''} style="width:auto"> يصرف بوصفة طبية</label>
    <button class="btn" id="saveItem" style="width:100%">حفظ</button>
  </div>\`;
  document.body.appendChild(m);
  m.querySelector("#closeM").onclick = () => m.remove();
  m.querySelector("#saveItem").onclick = async () => {
    const body = {
      item: {
        id: it.id, name: m.querySelector("#f_name").value.trim(), sci: m.querySelector("#f_sci").value.trim(),
        brand: m.querySelector("#f_brand").value.trim(), cat: m.querySelector("#f_cat").value,
        form: m.querySelector("#f_form").value.trim(), size: m.querySelector("#f_size").value.trim(),
        price: Number(m.querySelector("#f_price").value) || 0,
        old: m.querySelector("#f_old").value ? Number(m.querySelector("#f_old").value) : null,
        stock: Number(m.querySelector("#f_stock").value) || 0,
        rx: m.querySelector("#f_rx").checked, desc: m.querySelector("#f_desc").value.trim()
      }
    };
    if (!body.item.name) return toast("اكتب اسم الصنف","err");
    try{ await api("/api/admin/items", { method:"POST", body: JSON.stringify(body) }); await loadAll(); m.remove(); render(); toast("اتحفظ","ok"); }
    catch(e){ toast(e.message,"err"); }
  };
}

async function importFile(file){
  if (!file) return;
  const txt = await file.text();
  let rows = [];
  if (file.name.toLowerCase().endsWith(".json")) { try { const d = JSON.parse(txt); rows = Array.isArray(d) ? d : (d.items || d.products || []); } catch(e) { return toast("ملف JSON غير صالح","err"); } }
  else rows = parseCSV(txt);
  if (!rows.length) return toast("الملف فاضي","err");
  const box = $("#impPreview");
  box.innerHTML = '<div class="muted">بحلل الأعمدة…</div>';
  try{
    const d = await api("/api/admin/import/preview", { method: "POST", body: JSON.stringify({ rows: rows.slice(0, 300) }) });
    const items = d.mapped.items || [];
    box.innerHTML = \`<div class="muted" style="margin-bottom:8px">اتعرف على \${items.length} صنف (المطابقة: \${d.mapped.source === 'ai' ? 'بالذكاء الاصطناعي' : 'بالأعمدة'}).</div>
      <div style="overflow:auto"><table class="tbl"><thead><tr><th>الاسم</th><th>السعر</th><th>الكمية</th><th>القسم</th></tr></thead>
      <tbody>\${items.slice(0,20).map(x=>\`<tr><td>\${esc(x.name)}</td><td>\${x.price}</td><td>\${x.stock}</td><td>\${esc(catName(x.cat))}</td></tr>\`).join("")}</tbody></table></div>
      <div class="row" style="margin-top:12px"><button class="btn" id="commitImp">احفظ \${items.length} صنف</button></div>\`;
    $("#commitImp").onclick = async () => {
      try{ const r = await api("/api/admin/import/commit", { method:"POST", body: JSON.stringify({ items }) }); await loadAll(); toast("اتحفظ " + r.count + " صنف","ok"); state.tab="items"; render(); }
      catch(e){ toast(e.message,"err"); }
    };
  }catch(e){ box.innerHTML = '<div class="muted">' + esc(e.message) + '</div>'; }
}

/* تشغيل */
if (state.token) start(); else $("#login").classList.remove("hide");
</script>
</body>
</html>`;
