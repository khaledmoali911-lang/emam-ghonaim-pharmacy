/* ============================================================
   لوحة الصيدلي + حالة النظام + التشغيل
   ============================================================ */

let adminTab = "items";

function viewAdmin(){
  if (!state.admin){
    return `<div class="empty" style="max-width:420px;margin:40px auto;background:#fff;border:1px solid var(--line);border-radius:20px">
      <div class="big">🔐</div><h2>لوحة الصيدلي</h2>
      <p>ادخل الكود عشان تعدّل الأسعار والكميات وتشوف تقرير آخر اليوم.</p>
      <div class="field" style="text-align:right"><label for="admCode">كود الدخول</label><input id="admCode" type="password" inputmode="numeric" placeholder="••••"></div>
      <button class="btn" id="admLogin" style="width:100%">دخول</button>
      <p class="muted" style="font-size:11.5px;margin-top:12px">في النسخة التجريبية الكود: ${esc(CONFIG.adminCode)}</p>
    </div>`;
  }
  const items = allProducts();
  const out = items.filter(p => p.stock <= 0);
  const low = items.filter(p => p.stock > 0 && p.stock <= 8);
  const val = items.reduce((s, p) => s + p.price * p.stock, 0);
  return `
  <div class="section-head"><h2>لوحة الصيدلي</h2>
    <button class="btn btn-sm btn-outline" id="admOut">خروج</button></div>
  <div class="stat-grid">
    <div class="stat"><b>${items.length}</b><span>صنف على الموقع</span></div>
    <div class="stat danger"><b>${out.length}</b><span>خلص من المخزن</span></div>
    <div class="stat warn"><b>${low.length}</b><span>آخر كام علبة</span></div>
    <div class="stat"><b>${money(val)}</b><span>قيمة المخزون</span></div>
  </div>
  <div class="tabs" id="admTabs">
    <button data-t="items" class="${adminTab === "items" ? "on" : ""}">الأصناف والأسعار</button>
    <button data-t="low" class="${adminTab === "low" ? "on" : ""}">الناقص (${out.length + low.length})</button>
    <button data-t="report" class="${adminTab === "report" ? "on" : ""}">تقرير آخر اليوم</button>
    <button data-t="bot" class="${adminTab === "bot" ? "on" : ""}">بوت تليجرام</button>
  </div>
  <div id="admBody">${adminBody()}</div>`;
}

function adminBody(){
  const items = allProducts();
  if (adminTab === "items"){
    return `<div class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap">
        <h3 style="margin:0">تعديل الأسعار والكميات</h3>
        <div style="display:flex;gap:8px">
          <button class="btn btn-sm btn-soft" id="admSave">حفظ التعديلات</button>
          <button class="btn btn-sm btn-outline" id="admExport">تنزيل JSON</button>
        </div>
      </div>
      <div class="notice notice-info" style="font-size:12.5px;margin-bottom:12px"><span>ℹ️</span>
        <div>التعديلات بتتحفظ على الجهاز ده في النسخة التجريبية. لما الخادم يتوصل، الحفظ هيروح للخادم ويظهر لكل الزوار.</div></div>
      <div style="overflow:auto"><table class="tbl">
        <thead><tr><th>الصنف</th><th>القسم</th><th>السعر</th><th>الكمية</th><th>الحالة</th></tr></thead>
        <tbody>
        ${items.map(p => `<tr>
          <td><b>${esc(p.name)}</b><div class="muted" style="font-size:11.5px">${esc(p.size)} · ${esc(p.id)}</div></td>
          <td class="muted">${esc(catName(p.cat))}</td>
          <td><input type="number" min="0" step="1" value="${p.price}" data-price="${p.id}"></td>
          <td><input type="number" min="0" step="1" value="${p.stock}" data-stock="${p.id}"></td>
          <td><span class="stock ${stockInfo(p).cls}">${esc(stockInfo(p).label)}</span></td>
        </tr>`).join("")}
        </tbody></table></div>
    </div>`;
  }
  if (adminTab === "low"){
    const out = items.filter(p => p.stock <= 0);
    const low = items.filter(p => p.stock > 0 && p.stock <= 8);
    const row = (p, cls) => `<tr><td><b>${esc(p.name)}</b><div class="muted" style="font-size:11.5px">${esc(p.brand)} · ${esc(p.size)}</div></td>
      <td>${p.stock <= 0 ? '<span class="status st-bad">خلص</span>' : `<span class="status st-review">${p.stock} علبة</span>`}</td>
      <td class="muted">${esc(catName(p.cat))}</td></tr>`;
    return `<div class="panel">
      <h3>خلص من المخزن (${out.length})</h3>
      ${out.length ? `<table class="tbl"><tbody>${out.map(p => row(p)).join("")}</tbody></table>` : '<p class="muted">مفيش أصناف خلصت.</p>'}
      <h3 style="margin-top:20px">آخر كام علبة (${low.length})</h3>
      ${low.length ? `<table class="tbl"><tbody>${low.map(p => row(p)).join("")}</tbody></table>` : '<p class="muted">مفيش أصناف قربت تخلص.</p>'}
    </div>`;
  }
  if (adminTab === "report"){
    const rep = dailyReport();
    return `<div class="panel">
      <h3>تقرير آخر اليوم</h3>
      <p class="muted" style="font-size:13px">ده الشكل اللي بيتبعت للصيدلية على تليجرام كل يوم الساعة ١٠ بالليل.</p>
      <pre id="repText" style="white-space:pre-wrap;background:#f7fbfa;border:1px solid var(--line);border-radius:14px;padding:16px;font-family:inherit;font-size:13.5px;line-height:1.9">${esc(rep)}</pre>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-sm btn-soft" id="repCopy">انسخ التقرير</button>
        <button class="btn btn-sm btn-outline" id="repSend">${isOnline() ? "ابعته على تليجرام" : "الإرسال محتاج توكن البوت"}</button>
      </div>
    </div>`;
  }
  return `<div class="panel">
    <h3>بوت تليجرام</h3>
    <table class="tbl">
      <tbody>
        <tr><td>حالة الخادم</td><td>${isOnline() ? '<span class="status st-ok">متوصل</span>' : '<span class="status st-review">مش متوصل</span>'}</td></tr>
        <tr><td>توكن البوت</td><td>${isOnline() ? '<span class="status st-ok">محفوظ على الخادم</span>' : '<span class="status st-bad">مطلوب من BotFather</span>'}</td></tr>
        <tr><td>شات الصيدلية</td><td>${isOnline() ? '<span class="status st-ok">مظبوط</span>' : '<span class="status st-review">محتاج رقم الشات</span>'}</td></tr>
      </tbody>
    </table>
    <div class="notice notice-info" style="font-size:13px;margin-top:14px"><span>🤖</span><div>
      البوت بيبعتلك: صورة الروشتة + التحليل + أزرار الموافقة والتعديل، وتقدر منه تعدّل الأسعار والكميات، وهو بيبعت تقرير الناقص آخر اليوم.
      اللي ناقص بس: توكن من BotFather وحطّه في الخادم.
    </div></div>
  </div>`;
}

function dailyReport(){
  const items = allProducts();
  const out = items.filter(p => p.stock <= 0);
  const low = items.filter(p => p.stock > 0 && p.stock <= 8);
  const fast = items.filter(p => p.hot);
  const lines = [];
  lines.push("📋 تقرير صيدلية ايمان غانم — " + new Date().toLocaleDateString("ar-EG"));
  lines.push("");
  lines.push("⛔ خلص من المخزن (" + out.length + "):");
  if (out.length) out.forEach(p => lines.push("• " + p.name + " — " + p.size));
  else lines.push("• مفيش");
  lines.push("");
  lines.push("⚠️ آخر كام علبة (" + low.length + "):");
  if (low.length) low.forEach(p => lines.push("• " + p.name + " — باقي " + p.stock));
  else lines.push("• مفيش");
  lines.push("");
  lines.push("💡 اقتراحات للعرض على الموقع:");
  if (out.length) lines.push("• اعمل قسم «بدائل متوفرة» بدل " + out.slice(0, 2).map(p => p.name).join(" و ") + " عشان العميل ما يمشيش فاضي.");
  lines.push("• ضيف عرض على " + (fast[0] ? fast[0].name : "الأصناف السريعة") + " — مبيعته عالية وبيشد الطلبات.");
  lines.push("• اربط الروشتة بالطلب: أي دوا بوصفة يتحوّل تلقائي لطلب بعد موافقة الصيدلي.");
  lines.push("• نضيف تذكير إعادة الشراء للعملاء اللي بيطلبوا أدوية مزمنة كل شهر.");
  return lines.join("\n");
}

function afterAdminRender(){
  const login = $("#admLogin");
  if (login){
    const go = () => {
      const v = ($("#admCode").value || "").trim();
      if (v === CONFIG.adminCode){ state.admin = true; sessionStorage.setItem(LS.admin, "1"); route(); toast("أهلاً يا دكتور", "ok"); }
      else toast("الكود غلط", "err");
    };
    login.addEventListener("click", go);
    $("#admCode").addEventListener("keydown", e => { if (e.key === "Enter") go(); });
    return;
  }
  const outBtn = $("#admOut");
  if (outBtn) outBtn.addEventListener("click", () => { state.admin = false; sessionStorage.removeItem(LS.admin); route(); });

  $$("#admTabs button").forEach(b => b.addEventListener("click", () => { adminTab = b.dataset.t; route(); }));

  const save = $("#admSave");
  if (save) save.addEventListener("click", () => {
    $$("[data-price]").forEach(inp => {
      const id = inp.dataset.price, price = Number(inp.value);
      const st = Number(($(`[data-stock="${id}"]`) || {}).value);
      state.overrides[id] = Object.assign({}, state.overrides[id], { price, stock: st });
    });
    write(LS.overrides, state.overrides); route(); toast("تم الحفظ", "ok");
  });
  const exp = $("#admExport");
  if (exp) exp.addEventListener("click", () => {
    const data = allProducts().map(p => ({ id:p.id, name:p.name, sci:p.sci, brand:p.brand, cat:p.cat, form:p.form, size:p.size, price:p.price, old:p.old || null, stock:p.stock, rx:p.rx, desc:p.desc }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type:"application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "products.json"; a.click();
    toast("اتنزّل ملف products.json", "ok");
  });
  const copy = $("#repCopy");
  if (copy) copy.addEventListener("click", async () => {
    try{ await navigator.clipboard.writeText(dailyReport()); toast("اتنسخ", "ok"); }catch(e){ toast("مش قدرنا ننسخ", "err"); }
  });
  const repSend = $("#repSend");
  if (repSend) repSend.addEventListener("click", async () => {
    if (!isOnline()) return toast("محتاج توكن البوت على الخادم الأول", "err");
    try{
      const r = await fetch(CONFIG.apiBase + "/api/report", { method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({ text: dailyReport() }) });
      if (!r.ok) throw new Error();
      toast("التقرير اتبعت", "ok");
    }catch(e){ toast("فشل الإرسال", "err"); }
  });
}

/* ---------- حالة النظام ---------- */
function viewStatus(){
  return `
  <div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <span>حالة النظام</span></div>
  <div class="section-head"><h2>حالة النظام</h2></div>
  <div class="panel">
    <table class="tbl"><tbody>
      <tr><td>الموقع (GitHub Pages)</td><td><span class="status st-ok">شغال</span></td></tr>
      <tr><td>خادم الذكاء الاصطناعي</td><td>${isOnline() ? '<span class="status st-ok">متوصل</span>' : '<span class="status st-review">مش متوصل — وضع تجريبي</span>'}</td></tr>
      <tr><td>مفاتيح Gemini (أساسي + احتياطي)</td><td>${isOnline() ? '<span class="status st-ok">محفوظة على الخادم</span>' : '<span class="status st-bad">مطلوبة</span>'}</td></tr>
      <tr><td>بوت تليجرام</td><td>${isOnline() ? '<span class="status st-ok">متوصل</span>' : '<span class="status st-bad">محتاج توكن BotFather</span>'}</td></tr>
      <tr><td>تقرير آخر اليوم</td><td>${isOnline() ? '<span class="status st-ok">مظبوط ١٠ م بتوقيت القاهرة</span>' : '<span class="status st-review">بيتظبط مع الخادم</span>'}</td></tr>
      <tr><td>مصدر البيانات</td><td><span class="status st-review">بيانات تجريبية</span></td></tr>
      <tr><td>إصدار الموقع</td><td class="muted">${esc(CONFIG.version)}</td></tr>
    </tbody></table>
    <div class="notice notice-info" style="font-size:13px;margin-top:14px"><span>ℹ️</span><div>
      لما الخادم يترفع ومفاتيح Gemini تتحدد، التحليل بيشتغل حقيقي. الموقع بيقرأ الرابط من <code>CONFIG.apiBase</code> في <code>assets/app.js</code>.
    </div></div>
  </div>`;
}

/* ---------- التشغيل ---------- */
document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  bindSearch();
  bindCart();
  syncCartBadge();
  renderDrawer();
  route();
  window.addEventListener("hashchange", route);
  loadRemoteItems().then(() => { if (state.remote) route(); });
  if (isOnline()){
    fetch(CONFIG.apiBase + "/api/health").then(r => r.json()).then(h => {
      if (!h || !h.ok) return;
      const el = document.querySelector('[data-nav="home"]');
      if (el && h.telegram) console.info("pharmacy api ok");
    }).catch(() => {});
  }
});
