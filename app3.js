/* ============================================================
   الروشتة: رفع الصورة → قراءة (نموذج ١) → مراجعة (نموذج ٢) → مراجعة بشرية
   القاعدة: مفيش اختراع ومفيش استنتاج. اللي مش مكتوب = «مش مكتوب»
   ============================================================ */

const RX_EMPTY = { image:null, mime:null, lines:[], stage:"idle", demo:false, approved:false, sent:false, error:null, models:null };

function viewRx(){
  const rx = state.rx || RX_EMPTY;
  const staff = state.admin;
  return `
  <div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <span>الروشتة</span></div>
  <div class="section-head">
    <h2>ابعت صورة الروشتة</h2>
    ${staff ? '<button class="btn btn-sm btn-soft" id="staffToggle">وضع الصيدلي: شغال</button>' : '<span class="muted" style="font-size:13px">المراجعة النهائية دايمًا بشر</span>'}
  </div>

  <div class="notice notice-warn" style="margin-bottom:16px">
    <span>⚠️</span>
    <div><b>اقرأ ده الأول.</b> الذكاء الاصطناعي بيقرأ الروشتة وبيستخرج اللي مكتوب فيها بالحرف. مش بيقترح دوا، مش بيظبط جرعة، ومش بيستنتج حاجة مش مكتوبة. أي خانة مش موجودة في الروشتة بتتكتب «مش مكتوب»، وأي سطر مش واضح بيتعلّم للمراجعة البشرية. الصيدلي هو اللي بيوافق في الآخر.</div>
  </div>

  ${!rx.image ? `
  <div class="rx-grid">
    <div class="drop" id="rxDrop">
      <div class="big">📄</div>
      <h4>صوّر الروشتة أو ارفع صورتها</h4>
      <p>صورة واضحة، الإضاءة كويسة، وكل السطور ظاهرة. JPG أو PNG — أقصى حجم ٦ ميجا.</p>
      <input type="file" id="rxFile" accept="image/*" capture="environment" hidden>
      <button class="btn" id="rxPick">اختار صورة</button>
      <button class="btn btn-outline" id="rxSample" style="margin-inline-start:8px">جرّب بروشتة تجريبية</button>
      <div class="hint muted" style="font-size:11.5px;margin-top:12px">الصورة بتتبعت للخادم للتحليل وبعدها بتتحفظ مع الطلب عند الصيدلي. مش بتتعرض لأي حد تاني.</div>
    </div>
    <div class="panel">
      <h3>إزاي بتشتغل؟</h3>
      <div class="stage"><span class="dot"></span><div><b>١. قراءة الصورة</b><div class="muted" style="font-size:12.5px">نموذج بيقرأ الصورة ويستخرج اسم الدوا والجرعة والكمية زي ما مكتوبين بالظبط.</div></div></div>
      <div class="stage"><span class="dot"></span><div><b>٢. مراجعة تانية</b><div class="muted" style="font-size:12.5px">نموذج تاني (أو مفتاح تاني) بيراجع كل سطر لوحده ويقارنه بالصورة.</div></div></div>
      <div class="stage"><span class="dot"></span><div><b>٣. مراجعة الصيدلي</b><div class="muted" style="font-size:12.5px">الصيدلي بيشوف الصورة والتحليل جنب بعض، يعدّل أو يعلّم سطر غلط، وبعدها يوافق.</div></div></div>
      <div class="notice notice-info" style="margin-top:12px;font-size:12.5px"><span>🔒</span><div>مفتاح الذكاء الاصطناعي محفوظ على الخادم، مش في الموقع.</div></div>
    </div>
  </div>` : `
  <div class="rx-grid">
    <div>
      <div class="rx-preview">
        <img id="rxImg" src="${rx.image}" alt="صورة الروشتة">
        <button class="zoom" id="rxZoom">🔍 تكبير</button>
      </div>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        <button class="btn btn-sm btn-outline" id="rxReset">صورة تانية</button>
        ${rx.lines.length ? `<button class="btn btn-sm btn-soft" id="rxRetry">أعد التحليل</button>` : ""}
      </div>
      ${rx.demo ? '<div class="notice notice-warn" style="margin-top:12px;font-size:12.5px"><span>🧪</span><div>التحليل اللي تحت <b>نموذج تجريبي</b> — الخادم مش متوصل لسه فمفيش قراءة حقيقية للصورة دي.</div></div>' : ""}
    </div>
    <div>
      <div id="rxStages">
        ${stageHtml(rx)}
      </div>
      <div id="rxResult">${rx.lines.length ? resultHtml(rx) : ""}</div>
    </div>
  </div>`}`;
}

function stageHtml(rx){
  const s = rx.stage;
  const row = (n, t, d, done, on) => `<div class="stage ${done ? "done" : ""} ${on ? "on" : ""}">
      <span class="dot"></span><div><b>${n}. ${t}</b><div class="muted" style="font-size:12.5px">${d}</div></div>
      <span class="sp">${done ? "✓" : on ? "…" : ""}</span></div>`;
  return row("١", "قراءة الصورة", "استخراج الأسماء والجرعات والكميات زي ما هي مكتوبة", ["verify","done"].includes(s), s === "read")
    + row("٢", "مراجعة تانية", "مقارنة كل سطر بالصورة بمفتاح/نموذج تاني", s === "done", s === "verify")
    + (rx.error ? `<div class="notice notice-danger" style="font-size:13px"><span>⛔</span><div>${esc(rx.error)}</div></div>` : "")
    + (rx.stage === "idle" ? `<button class="btn btn-lg" id="rxRun" style="width:100%;margin-top:6px">حلّل الروشتة</button>` : "")
    + (s === "read" || s === "verify" ? `<div class="stage on" style="margin-top:8px"><span class="dot"></span><div><b>جاري التحليل…</b><div class="muted" style="font-size:12.5px">استنى ثواني</div></div></div>` : "");
}

const ST = {
  confirmed: { cls:"st-ok", label:"مطابق ✓" },
  mismatch: { cls:"st-review", label:"محتاج مراجعة" },
  unreadable: { cls:"st-bad", label:"غير مقروء — راجع الصورة" },
  missing: { cls:"st-missing", label:"مش مكتوب" }
};

function resultHtml(rx){
  const staff = state.admin;
  const bad = rx.lines.filter(l => l.status !== "confirmed").length;
  return `
  <div class="panel" style="margin-top:12px">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap">
      <h3 style="margin:0">السطور المستخرجة (${rx.lines.length})</h3>
      <span class="status ${bad ? "st-review" : "st-ok"}">${bad ? bad + " سطر محتاج مراجعة" : "كل السطور مطابقة"}</span>
    </div>
    ${rx.models ? `<div class="muted" style="font-size:11.5px;margin-bottom:10px">قراءة: ${esc(rx.models.read)} · مراجعة: ${esc(rx.models.verify)}</div>` : ""}
    ${rx.lines.map((l, i) => {
      const st = ST[l.status] || ST.missing;
      return `<div class="rx-line ${l.status === "unreadable" ? "bad" : l.status === "mismatch" ? "review" : ""}">
        <div class="rl-head">
          <span class="rl-num">${i + 1}</span>
          <span class="rl-name">${l.name && l.name !== "—" ? esc(l.name) : "«مش مكتوب»"}</span>
          <span class="status ${st.cls}">${st.label}</span>
        </div>
        <div class="rl-fields">
          <div><span>الجرعة / التعليمات كما هي مكتوبة</span>${l.dose && l.dose !== "—" ? esc(l.dose) : "«مش مكتوب»"}</div>
          <div><span>الكمية</span>${l.qty && l.qty !== "—" ? esc(l.qty) : "«مش مكتوب»"}</div>
        </div>
        ${l.note ? `<div class="muted" style="font-size:12px;margin-top:8px">🔎 ${esc(l.note)}</div>` : ""}
        ${staff ? `<div class="rx-edit">
            <input value="${esc(l.name === "—" ? "" : l.name)}" data-edit="${i}" data-f="name" placeholder="اسم الدوا">
            <input value="${esc(l.dose === "—" ? "" : l.dose)}" data-edit="${i}" data-f="dose" placeholder="الجرعة">
            <input value="${esc(l.qty === "—" ? "" : l.qty)}" data-edit="${i}" data-f="qty" placeholder="الكمية">
            <button class="btn btn-sm btn-warn" data-wrong="${i}">⚠️ السطر ده غلط</button>
          </div>` : ""}
      </div>`;
    }).join("")}
    <div class="notice notice-info" style="font-size:12.5px;margin:14px 0">
      <span>ℹ️</span><div>التحليل ده مساعدة للصيدلي مش بديل عنه. مفيش أي دوا أو جرعة أو بديل اتضاف من عند الذكاء الاصطناعي.</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn" id="rxSend" ${rx.sent ? "disabled" : ""}>${rx.sent ? "تم الإرسال ✓" : "📤 ابعت للصيدلية على تليجرام"}</button>
      ${staff ? `<button class="btn btn-outline" id="rxApprove" ${rx.approved ? "disabled" : ""}>${rx.approved ? "تمت الموافقة ✓" : "✅ موافقة الصيدلي"}</button>` : `<a class="btn btn-outline" href="#/admin">دخول الصيدلي</a>`}
    </div>
  </div>`;
}

/* ---------- ضغط الصورة قبل الرفع ---------- */
function compressImage(file){
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 1600;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.86));
      };
      img.onerror = () => reject(new Error("الصورة مش مقروءة"));
      img.src = fr.result;
    };
    fr.onerror = () => reject(new Error("مش قدرنا نقرا الملف"));
    fr.readAsDataURL(file);
  });
}

/* ---------- التحليل ---------- */
async function runAnalysis(){
  const rx = state.rx;
  rx.stage = "read"; rx.error = null; rx.lines = []; rx.approved = false; rx.sent = false;
  paintRx();

  const finish = (lines, models, demo) => {
    rx.lines = lines; rx.models = models; rx.stage = "done"; rx.demo = demo;
    write(LS.rx, rx); paintRx();
  };

  if (!isOnline()){
    /* وضع تجريبي: نفس شكل النتيجة اللي جاية من الخادم */
    await sleep(900);
    rx.stage = "verify"; paintRx();
    await sleep(1100);
    const lines = SAMPLE_RX.stage1.map((l, i) => {
      const v = SAMPLE_RX.stage2[i];
      let status = "confirmed";
      if (!l.legible) status = "unreadable";
      else if (v && v.verdict === "mismatch") status = "mismatch";
      else if (!l.name || l.name === "—") status = "missing";
      return { name:l.name, dose:l.dose, qty:l.qty, status, note: v ? v.note : "" };
    });
    return finish(lines, { read:"نموذج تجريبي (مفيش خادم متوصل)", verify:"نموذج تجريبي" }, true);
  }

  try{
    const res = await fetch(CONFIG.apiBase + "/api/rx", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ image: rx.image, mime: "image/jpeg" })
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || ("الخادم رجّع خطأ " + res.status));
    const data = await res.json();
    finish(data.lines || [], data.models || null, false);
  }catch(e){
    rx.stage = "idle"; rx.error = "مش قدرنا نحلّل الصورة: " + (e.message || "خطأ غير معروف") + ". جرّب تاني أو ابعتها للصيدلي على طول.";
    paintRx();
  }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

function paintRx(){
  const wrap = $("#app");
  if (!location.hash.startsWith("#/rx")) return;
  wrap.innerHTML = viewRx();
  afterRxRender();
}

function afterRxRender(){
  const rx = state.rx || RX_EMPTY;
  const pick = $("#rxPick"), file = $("#rxFile"), sample = $("#rxSample"), drop = $("#rxDrop");
  if (pick && file){
    pick.addEventListener("click", () => file.click());
    file.addEventListener("change", async () => {
      const f = file.files && file.files[0];
      if (!f) return;
      if (f.size > 12 * 1024 * 1024) return toast("الصورة كبيرة جدًا — اختار صورة أصغر", "err");
      try{
        const data = await compressImage(f);
        state.rx = Object.assign({}, RX_EMPTY, { image:data, mime:"image/jpeg" });
        write(LS.rx, state.rx); paintRx();
      }catch(e){ toast(e.message, "err"); }
    });
  }
  if (sample){
    sample.addEventListener("click", () => {
      state.rx = Object.assign({}, RX_EMPTY, { image:SAMPLE_RX.image, mime:"image/svg", sampleFile:true });
      write(LS.rx, state.rx); paintRx(); toast("روشتة تجريبية — اضغط «حلّل الروشتة»", "ok");
    });
  }
  if (drop){
    ["dragenter","dragover"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("hot"); }));
    ["dragleave","drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("hot"); }));
    drop.addEventListener("drop", async e => {
      const f = e.dataTransfer.files && e.dataTransfer.files[0];
      if (!f) return;
      const data = await compressImage(f);
      state.rx = Object.assign({}, RX_EMPTY, { image:data, mime:"image/jpeg" });
      write(LS.rx, state.rx); paintRx();
    });
  }
  const run = $("#rxRun"); if (run) run.addEventListener("click", runAnalysis);
  const retry = $("#rxRetry"); if (retry) retry.addEventListener("click", runAnalysis);
  const reset = $("#rxReset"); if (reset) reset.addEventListener("click", () => { state.rx = Object.assign({}, RX_EMPTY); write(LS.rx, state.rx); paintRx(); });
  const zoom = $("#rxZoom"); if (zoom) zoom.addEventListener("click", () => window.open(rx.image, "_blank"));

  $$("[data-edit]").forEach(inp => inp.addEventListener("change", () => {
    const i = Number(inp.dataset.edit), f = inp.dataset.f;
    if (!state.rx.lines[i]) return;
    state.rx.lines[i][f] = inp.value.trim() || "—";
    state.rx.lines[i].edited = true;
    write(LS.rx, state.rx);
  }));
  $$("[data-wrong]").forEach(b => b.addEventListener("click", () => {
    const i = Number(b.dataset.wrong);
    state.rx.lines[i].status = "unreadable";
    state.rx.lines[i].note = "الصيدلي علّم السطر ده كخطأ — يتأكد من الصورة";
    write(LS.rx, state.rx); paintRx(); toast("السطر اتعلّم كخطأ", "ok");
  }));
  const send = $("#rxSend"); if (send) send.addEventListener("click", sendRx);
  const appr = $("#rxApprove"); if (appr) appr.addEventListener("click", () => {
    state.rx.approved = true; write(LS.rx, state.rx); paintRx(); toast("تمت موافقة الصيدلي على التحليل", "ok");
  });
  const st = $("#staffToggle"); if (st) st.addEventListener("click", () => { sessionStorage.removeItem(LS.admin); state.admin = false; location.hash = "#/rx"; paintRx(); });
}

async function sendRx(){
  const rx = state.rx;
  if (!isOnline()){ toast("الإرسال لتليجرام محتاج توكن البوت — لسه مش متوصل", "err"); return; }
  try{
    const res = await fetch(CONFIG.apiBase + "/api/rx/send", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ image: rx.image, lines: rx.lines, demo: rx.demo })
    });
    if (!res.ok) throw new Error("فشل الإرسال");
    rx.sent = true; write(LS.rx, rx); paintRx();
    toast("اتبعتت للصيدلية على تليجرام", "ok");
  }catch(e){ toast("مش قدرنا نبعت: " + e.message, "err"); }
}
