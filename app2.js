/* ============================================================
   السلة، الطلب، الطلبات
   ============================================================ */

/* ---------- درج السلة ---------- */
function openDrawer(){ $("#cartDrawer").classList.add("open"); $("#scrim").hidden = false; renderDrawer(); }
function closeDrawer(){ $("#cartDrawer").classList.remove("open"); $("#scrim").hidden = true; }

function renderDrawer(){
  const body = $("#drawerBody"), foot = $("#drawerFoot");
  if (!body) return;
  const items = Object.entries(state.cart).map(([id, q]) => ({ p: product(id), q })).filter(x => x.p);
  if (!items.length){
    body.innerHTML = `<div class="empty"><div class="big">🧺</div><p>السلة فاضية</p><a class="btn btn-soft" href="#/c/otc" onclick="closeDrawer()">ابدأ التسوق</a></div>`;
    foot.innerHTML = "";
    return;
  }
  body.innerHTML = items.map(({ p, q }) => `
    <div class="cart-row">
      <div class="cart-thumb">${art(p)}</div>
      <div class="ci"><b>${esc(p.name)}</b><small>${money(p.price)} × ${q} = ${money(p.price * q)}</small></div>
      <div class="qty" style="transform:scale(.86)">
        <button data-dq="${p.id}" data-d="-1">−</button><input value="${q}" readonly><button data-dq="${p.id}" data-d="1">+</button>
      </div>
    </div>`).join("");
  const total = cartTotal();
  const ship = total >= PHARMACY.freeDeliveryOver ? 0 : PHARMACY.deliveryFee;
  foot.innerHTML = `
    <div class="sum-row"><span>الإجمالي</span><b>${money(total)}</b></div>
    <div class="sum-row"><span>التوصيل</span><b>${ship ? money(ship) : "مجانًا"}</b></div>
    <a class="btn" style="width:100%;margin-top:10px" href="#/checkout" onclick="closeDrawer()">إتمام الطلب — ${money(total + ship)}</a>
    <a class="btn btn-outline" style="width:100%;margin-top:8px" href="#/cart" onclick="closeDrawer()">مراجعة السلة</a>`;
}

/* ---------- صفحة السلة ---------- */
function viewCart(){
  const items = Object.entries(state.cart).map(([id, q]) => ({ p: product(id), q })).filter(x => x.p);
  if (!items.length) return `<div class="empty"><div class="big">🧺</div><h2>السلة فاضية</h2><p>ضيف أصناف من المتجر أو ابعت روشتة للصيدلي.</p>
    <a class="btn" href="#/c/otc">ابدأ التسوق</a> <a class="btn btn-outline" href="#/rx">ابعت روشتة</a></div>`;
  const total = cartTotal();
  const ship = total >= PHARMACY.freeDeliveryOver ? 0 : PHARMACY.deliveryFee;
  return `
  <div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <span>السلة</span></div>
  <div class="section-head"><h2>سلة الطلب (${cartCount()} صنف)</h2></div>
  <div class="cart-layout">
    <div class="panel">
      ${items.map(({ p, q }) => `
        <div class="cart-row">
          <div class="cart-thumb">${art(p)}</div>
          <div class="ci"><b>${esc(p.name)}</b><small>${esc(p.size)} · ${money(p.price)}</small>
            ${p.rx ? '<small style="color:#3b4bab">يصرف بوصفة</small>' : ""}</div>
          <div class="qty"><button data-dq="${p.id}" data-d="-1">−</button><input value="${q}" readonly><button data-dq="${p.id}" data-d="1">+</button></div>
          <div style="font-weight:800;min-width:86px;text-align:left">${money(p.price * q)}</div>
          <button class="rm" data-rm="${p.id}" aria-label="احذف">✕</button>
        </div>`).join("")}
    </div>
    <div class="panel">
      <h3>ملخص الطلب</h3>
      <div class="sum-row"><span>إجمالي الأصناف</span><b>${money(total)}</b></div>
      <div class="sum-row"><span>التوصيل</span><b>${ship ? money(ship) : "مجانًا"}</b></div>
      ${ship ? `<div class="notice notice-info" style="font-size:12.5px;margin:8px 0"><span>🚚</span><div>التوصيل مجاني للطلبات فوق ${money(PHARMACY.freeDeliveryOver)}</div></div>` : ""}
      <div class="sum-row total"><span>الإجمالي</span><b>${money(total + ship)}</b></div>
      <a class="btn btn-lg" style="width:100%;margin-top:12px" href="#/checkout">كمّل الطلب</a>
      <a class="btn btn-outline" style="width:100%;margin-top:8px" href="#/c/otc">ضيف أصناف تانية</a>
    </div>
  </div>`;
}

/* ---------- بيانات الزبون على الجهاز ---------- */
function deviceId(){
  let d = localStorage.getItem("ph_device");
  if (!d){ d = "dev-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); localStorage.setItem("ph_device", d); }
  return d;
}
function customer(){ return read("ph_customer_v1", {}) || {}; }
function saveCustomer(c){ write("ph_customer_v1", c); }

/* ---------- إتمام الطلب ---------- */
function viewCheckout(){
  const items = Object.entries(state.cart).map(([id, q]) => ({ p: product(id), q })).filter(x => x.p);
  if (!items.length) return viewCart();
  const total = cartTotal();
  const ship = total >= PHARMACY.freeDeliveryOver ? 0 : PHARMACY.deliveryFee;
  const hasRx = items.some(x => x.p.rx);
  const me = customer();
  return `
  <div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <a href="#/cart">السلة</a> <span>/</span> <span>إتمام الطلب</span></div>
  <div class="section-head"><h2>إتمام الطلب</h2></div>
  <div class="cart-layout">
    <form class="panel" id="checkoutForm">
      <h3>بيانات التوصيل</h3>
      <div class="field-row">
        <div class="field"><label for="cName">الاسم</label><input id="cName" required placeholder="اسمك بالكامل" value="${esc(me.name || "")}"></div>
        <div class="field"><label for="cPhone">الموبايل</label><input id="cPhone" required inputmode="tel" placeholder="01xxxxxxxxx" value="${esc(me.phone || "")}"><div class="hint">عشان الصيدلي يتواصل معاك</div></div>
      </div>
      <div class="field-row">
        <div class="field"><label for="cArea">المنطقة</label>
          <select id="cArea">${["سوهاج","طهطا","المراغة","جهينة","البلينا","أخرى"].map(a=>`<option ${me.area===a?"selected":""}>${a}</option>`).join("")}</select></div>
        <div class="field"><label for="cAddr">العنوان بالتفصيل</label><input id="cAddr" required placeholder="الشارع، رقم العمارة، الدور" value="${esc(me.addr || "")}"></div>
      </div>
      <div class="field"><label for="cNotes">ملاحظات للصيدلي (اختياري)</label><textarea id="cNotes" placeholder="مثال: بديل أرخص لو متاح، أو وقت مناسب للتوصيل"></textarea></div>
      <h3 style="margin-top:8px">طريقة الدفع</h3>
      <div class="radio-row">
        <label class="radio-card on"><input type="radio" name="pay" value="cod" checked><div><b>كاش عند الاستلام</b><br><small class="muted">تدفع للمندوب</small></div></label>
        <label class="radio-card"><input type="radio" name="pay" value="instapay"><div><b>إنستاباي</b><br><small class="muted">تحويل قبل التوصيل</small></div></label>
      </div>
      ${hasRx ? `<div class="notice notice-warn" style="margin-top:14px"><span>📄</span><div>في الطلب دوا بوصفة. الصيدلي هيتواصل معاك أو ابعت صورة الروشتة من <a href="#/rx">هنا</a> عشان يجهزه.</div></div>` : ""}
      <button class="btn btn-lg" style="width:100%;margin-top:16px" type="submit">تأكيد الطلب — ${money(total + ship)}</button>
      <p class="muted" style="font-size:12px;text-align:center;margin-top:10px">بالضغط على تأكيد الطلب أنت موافق على إن الصيدلي يتواصل معاك لتأكيد الطلب.</p>
    </form>
    <div class="panel">
      <h3>الطلب</h3>
      ${items.map(({ p, q }) => `<div class="sum-row"><span>${esc(p.name)} × ${q}</span><b>${money(p.price * q)}</b></div>`).join("")}
      <div class="sum-row" style="border-top:1px dashed var(--line);margin-top:8px;padding-top:12px"><span>التوصيل</span><b>${ship ? money(ship) : "مجانًا"}</b></div>
      <div class="sum-row total"><span>الإجمالي</span><b>${money(total + ship)}</b></div>
    </div>
  </div>`;
}

function submitOrder(form){
  const name = $("#cName").value.trim();
  const phone = $("#cPhone").value.trim();
  const addr = $("#cAddr").value.trim();
  const area = $("#cArea").value;
  const notes = $("#cNotes").value.trim();
  const pay = (form.querySelector('input[name="pay"]:checked') || {}).value || "cod";
  if (name.length < 3) return toast("اكتب الاسم", "err");
  if (!/^01[0-9]{9}$/.test(phone)) return toast("رقم الموبايل لازم ١١ رقم ويبدأ بـ 01", "err");
  if (addr.length < 5) return toast("اكتب العنوان بالتفصيل", "err");

  const items = Object.entries(state.cart).map(([id, q]) => ({ p: product(id), q })).filter(x => x.p);
  const total = cartTotal();
  const ship = total >= PHARMACY.freeDeliveryOver ? 0 : PHARMACY.deliveryFee;
  saveCustomer({ name, phone, area, addr, updated: new Date().toISOString() });
  const num = "SP-" + new Date().getFullYear() + "-" + String(state.orders.length + 1001).slice(-4);
  const order = {
    num, name, phone, area, addr, notes, pay, ship, device: deviceId(),
    total: total + ship,
    items: items.map(x => ({ id: x.p.id, name: x.p.name, price: x.p.price, qty: x.q, rx: !!x.p.rx })),
    status: "جديد", at: new Date().toISOString()
  };
  state.orders.unshift(order); write(LS.orders, state.orders);
  state.cart = {}; write(LS.cart, state.cart); syncCartBadge(); renderDrawer();

  if (isOnline()){
    fetch(CONFIG.apiBase + "/api/orders", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(order)
    }).catch(() => {});
  }
  location.hash = "#/orders?new=" + encodeURIComponent(num);
}

/* ---------- الطلبات ---------- */
function viewOrders(){
  const q = new URLSearchParams((location.hash.split("?")[1] || ""));
  const isNew = q.get("new");
  const orders = state.orders;
  if (!orders.length) return `<div class="empty"><div class="big">📦</div><h2>مفيش طلبات لسه</h2>
    <p>لما تعمل طلب هيتسجل هنا وتقدر تتابع حالته.</p><a class="btn" href="#/c/otc">ابدأ التسوق</a></div>`;
  return `
  <div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <span>طلباتي</span></div>
  <div class="section-head"><h2>طلباتي</h2><span class="muted" style="font-size:13px">${orders.length} طلب</span></div>
  ${isNew ? `<div class="notice notice-ok" style="margin-bottom:16px"><span>✅</span><div><b>تم تسجيل طلبك ${esc(isNew)}.</b> الصيدلي هيتواصل معاك على ${esc(orders[0].phone)} لتأكيد التفاصيل ووقت التوصيل.</div></div>` : ""}
  ${orders.map(o => `
    <div class="panel" style="margin-bottom:14px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
        <div><b style="font-size:15px">طلب ${esc(o.num)}</b>
          <div class="muted" style="font-size:12px">${new Date(o.at).toLocaleString("ar-EG", { dateStyle:"medium", timeStyle:"short" })}</div></div>
        <span class="status ${o.status === "جديد" ? "st-review" : "st-ok"}">${esc(o.status)}</span>
      </div>
      ${o.items.map(i => `<div class="sum-row"><span>${esc(i.name)} × ${i.qty}${i.rx ? ' <small class="muted">(بوصفة)</small>' : ""}</span><b>${money(i.price * i.qty)}</b></div>`).join("")}
      <div class="sum-row" style="border-top:1px dashed var(--line);margin-top:8px;padding-top:10px"><span>الإجمالي (مع التوصيل)</span><b>${money(o.total)}</b></div>
      <div class="muted" style="font-size:12.5px;margin-top:8px">📍 ${esc(o.area)} — ${esc(o.addr)} · ${o.pay === "cod" ? "كاش عند الاستلام" : "إنستاباي"}</div>
      ${(o.replies && o.replies.length) ? `<div class="notice notice-ok" style="margin-top:10px;font-size:13px"><span>💬</span><div><b>رد الصيدلية:</b> ${esc(o.replies[o.replies.length - 1].text)}</div></div>` : ""}
    </div>`).join("")}`;
}

/* ---------- مزامنة حالة الطلبات من الخادم ---------- */
async function syncOrders(){
  if (!isOnline() || !state.orders.length) return;
  try{
    const r = await fetch(CONFIG.apiBase + "/api/orders?device=" + encodeURIComponent(deviceId()), { cache: "no-store" });
    if (!r.ok) return;
    const d = await r.json();
    let changed = false;
    (d.orders || []).forEach(rem => {
      const o = state.orders.find(x => x.num === rem.num);
      if (o && (o.status !== rem.status || JSON.stringify(o.replies || []) !== JSON.stringify(rem.replies || []))){
        o.status = rem.status; o.replies = rem.replies; changed = true;
      }
    });
    if (changed){ write(LS.orders, state.orders); route(); }
  }catch(e){}
}

/* ---------- أحداث السلة ---------- */
function bindCart(){
  $("#scrim").addEventListener("click", closeDrawer);
  $("#drawerClose").addEventListener("click", closeDrawer);
  document.addEventListener("click", e => {
    const add = e.target.closest("[data-add]");
    if (add){
      const qtyEl = $("#pdpQty");
      addToCart(add.dataset.add, qtyEl && document.contains(qtyEl) ? Math.max(1, parseInt(qtyEl.value) || 1) : 1);
      return;
    }
    const dq = e.target.closest("[data-dq]");
    if (dq){
      const id = dq.dataset.dq, d = Number(dq.dataset.d);
      const p = product(id); if (!p) return;
      const next = (state.cart[id] || 0) + d;
      if (next <= 0) delete state.cart[id]; else state.cart[id] = Math.min(next, p.stock);
      write(LS.cart, state.cart); syncCartBadge(); renderDrawer();
      if (location.hash.startsWith("#/cart")) route();
      return;
    }
    const rm = e.target.closest("[data-rm]");
    if (rm){ delete state.cart[rm.dataset.rm]; write(LS.cart, state.cart); syncCartBadge(); renderDrawer(); route(); }
    const q = e.target.closest(".qty button[data-q]");
    if (q){
      const inp = $("#pdpQty");
      if (inp) inp.value = Math.max(1, (parseInt(inp.value) || 1) + Number(q.dataset.q));
    }
    const rc = e.target.closest(".radio-card");
    if (rc){ $$(".radio-card").forEach(x => x.classList.remove("on")); rc.classList.add("on"); }
  });
  document.addEventListener("change", e => {
    if (e.target.id === "sortSel"){ state.filter.sort = e.target.value; route(); }
  });
  document.addEventListener("submit", e => {
    if (e.target.id === "checkoutForm"){ e.preventDefault(); submitOrder(e.target); }
  });
}
