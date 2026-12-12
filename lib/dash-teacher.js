/* Teacher dashboard logic (Next.js client module). */
import BIJTO from "./site-data.js";

function ensureGlobals() {
  if (typeof window === "undefined") return;
  window.BIJTO = window.BIJTO || BIJTO;
  if (!BIJTO.toast) {
    let el = null, timer = null;
    BIJTO.toast = msg => {
      if (!el) { el = document.createElement("div"); el.className = "toast"; document.body.appendChild(el); }
      el.textContent = msg; el.classList.add("show");
      clearTimeout(timer); timer = setTimeout(() => el.classList.remove("show"), 3400);
    };
  }
}

export default function initTeacherDash() {
  ensureGlobals();
  if (typeof document === "undefined") return;
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  async function api(p, o = {}) {
    const r = await fetch(p, { headers: { "Content-Type": "application/json" }, ...o });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || "Galti ho gayi");
    return d;
  }
  const post = (p, d) => api(p, { method: "POST", body: JSON.stringify(d) });
  const waLink = (phone, text) => {
    let d = String(phone || "").replace(/\D/g, "");
    if (d.length === 10) d = "91" + d;
    return d ? "https://wa.me/" + d + "?text=" + encodeURIComponent(text || "Namaste, BIJTO class ke baare me baat karni thi.") : "#";
  };
  const badge = s => `<span class="badge-s ${esc(s)}">${esc(s)}</span>`;
  const toast2 = m => { if (window.BIJTO && BIJTO.toast) BIJTO.toast(m); else alert(m); };
  const checkedVals = sel => $$(sel + " input:checked").map(i => i.value).join(", ");
  function readImg(input, max = 300, q = 0.8) {
    return new Promise(res => {
      const f = input && input.files && input.files[0];
      if (!f) return res("");
      const rd = new FileReader();
      rd.onload = () => {
        const im = new Image();
        im.onload = () => {
          const c = document.createElement("canvas");
          const s = Math.min(1, max / Math.max(im.width, im.height));
          c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          res(c.toDataURL("image/jpeg", q));
        };
        im.src = rd.result;
      };
      rd.readAsDataURL(f);
    });
  }

  let ME = null, chatBooking = null, chatTimer = null;
  let LEADS = [], BOOKINGS = [], bookTab = "active", bookSearch = "";
  let leadSearch = "", leadCity = "", leadSameCity = false;

  async function init() {
    const me = (await api("/api/auth/me").catch(() => ({}))).user;
    if (!me || me.role !== "teacher") { location.href = "/login"; return; }
    ME = me;
    $("#meName").textContent = me.name;
    $("#meChip").textContent = me.name + " (" + me.email + ")";
    await loadAll();
  }

  async function loadAll() {
    const [prof, leads, books, notifs, revs, inbox] = await Promise.all([
      api("/api/teacher/profile"), api("/api/teacher/leads"), api("/api/teacher/bookings"),
      api("/api/notifications"), api("/api/teacher/reviews"), api("/api/messages/inbox"),
    ]);
    const t = prof.tutor;
    $("#profStatus").innerHTML = t.status === "approved"
      ? `<div class="alert-box live">✓ Aapka profile <b>live</b> hai — students aapko search me dekh sakte hain. Public profile: <a href="/tutor-profile?id=${encodeURIComponent(t.id)}">dekhein</a></div>`
      : t.status === "rejected"
      ? `<div class="alert-box wait">✕ Aapka profile admin ne reject kiya hai. Karan ke liye support se sampark karein, phir profile edit karke dobara approval maangein.</div>`
      : `<div class="alert-box wait">⏳ Aapka profile <b>pending approval</b> hai. Admin ke approve karne ke baad hi aap students ko search me dikhenge. Profile neeche edit kar sakte hain.</div>`;
    LEADS = leads.leads; BOOKINGS = books.bookings;
    $("#stLeads").textContent = leads.leads.length;
    $("#stBook").textContent = books.bookings.length;
    $("#stRating").textContent = t.rating + "★";
    $("#stNotif").textContent = notifs.unread;
    $("#bellCount").textContent = notifs.unread;

    const f = $("#profForm");
    f.name.value = t.name || ME.name; f.phone.value = t.phone || ME.phone || "";
    if (t.city) f.city.value = t.city;
    f.category.value = t.cat; f.qual.value = t.qual || "";
    f.locality.value = t.locality || ""; f.exp.value = t.exp; f.fee.value = t.fee;
    f.mode.selectedIndex = (t.mode && t.mode.length >= 3) ? 0 : ["All", "Home Tuition", "Online", "Institute"].indexOf((t.mode || [])[0] || "All");
    if (f.mode.selectedIndex < 0) f.mode.selectedIndex = 0;
    f.demo.checked = !!t.demo; f.about.value = t.about || "";
    f.highlights.value = (t.highlights || []).join("\n");
    $$("#profSubjects input").forEach(i => i.checked = (t.subjects || []).includes(i.value));
    $$("#profClasses input").forEach(i => i.checked = (t.classes || []).includes(i.value));
    $$("#profBoards input").forEach(i => i.checked = (t.boards || []).includes(i.value));
    if (t.img && t.img.startsWith("data:")) $("#profPhotoPreview").src = t.img;
    if (t.id_doc) $("#profIdPreview").src = t.id_doc;
    if (t.qual_doc) $("#profQualPreview").src = t.qual_doc;

    renderLeads();
    renderBookings();
    renderInbox(inbox.inbox);
    $("#reviewList").innerHTML = revs.reviews.length ? revs.reviews.map(r => `
      <div class="row-item"><b>${esc(r.student_name)}</b> <span class="stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span> <span class="small-note">${esc(r.created_at || "")}</span><div class="small-note">${esc(r.text || "")}</div></div>`).join("")
      : `<p class="small-note">Abhi koi review nahi hai. Class complete hone par student review dega.</p>`;
    $("#notifList").innerHTML = notifs.notifications.length ? notifs.notifications.map(n => `
      <div class="row-item" style="${n.is_read ? "" : "border-color:var(--red-200)"}"><b>${esc(n.title)}</b> <span class="small-note">${esc(n.created_at || "")}</span><div class="small-note">${esc(n.body || "")}</div></div>`).join("")
      : `<p class="small-note">Koi notification nahi hai.</p>`;
  }

  function renderLeads() {
    const q = leadSearch.toLowerCase();
    const list = LEADS.filter(r => {
      if (leadCity && (r.city || "").toLowerCase() !== leadCity.toLowerCase()) return false;
      if (leadSameCity && !r.same_city) return false;
      if (q && !(r.what + " " + (r.name || "")).toLowerCase().includes(q)) return false;
      return true;
    });
    $("#leadList").innerHTML = list.length ? list.map(r => {
      const pre = r.pref_when ? String(r.pref_when).split("T") : ["", ""];
      return `
    <div class="row-item">
      <b>${esc(r.what)}</b> ${r.same_city ? `<span class="badge-s approved">Same City</span>` : ""} ${badge(r.status)}
      <div class="small-note">${esc(r.name || "Student")} · ${esc(r.city || "")} · Mode: ${esc(r.mode || "Any")} · Budget: ${esc(r.budget || "—")} · Mobile: ${esc(r.phone || "—")}<br>${esc(r.notes || "")}${r.pref_when ? "<br>Preferred: " + esc(r.pref_when) : ""}</div>
      <form data-accept="${r.id}" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center">
        <input type="date" name="date" value="${esc(pre[0] || "")}" style="border:1px solid var(--line-2);border-radius:8px;padding:9px" />
        <input type="time" name="time" value="${esc((pre[1] || "").slice(0, 5))}" style="border:1px solid var(--line-2);border-radius:8px;padding:9px" />
        <button class="btn btn-primary btn-sm" type="submit">Proposal Bhejein</button>
        <button class="btn btn-outline btn-sm" type="button" data-pass="${r.id}">Pass karein</button>
      </form>
    </div>`; }).join("") : `<p class="small-note">Abhi koi nayi lead nahi hai. Student requirement post karega to yahan dikhegi.</p>`;
  }

  function renderBookings() {
    const q = bookSearch.toLowerCase();
    const list = BOOKINGS.filter(b => {
      const tabOk = bookTab === "all" ? true
        : bookTab === "completed" ? b.status === "completed"
        : bookTab === "cancelled" ? ["cancelled", "rejected", "declined"].includes(b.status)
        : ["pending", "accepted", "proposed"].includes(b.status);
      return tabOk && (!q || (b.student_name + " " + (b.subject || "")).toLowerCase().includes(q));
    });
    $("#bookList").innerHTML = list.length ? list.map(b => `
   <div class="row-item">
     <b>${esc(b.subject || "Class")}</b> — ${esc(b.student_name)} ${badge(b.status)}
     <div class="small-note">${esc(b.date || "Date तय nahi")} ${esc(b.time || "")} · ${esc(b.mode || "")} · Student mobile: ${esc(b.student_phone || "—")}</div>
     <div class="acts">
       <button class="btn btn-primary btn-sm" data-chat="${b.id}" type="button">Chat</button>
       <a class="btn btn-outline btn-sm" href="${waLink(b.student_phone, "Namaste " + (b.student_name || "") + ", BIJTO class booking #" + b.id + " ke baare me...")}" target="_blank" rel="noopener">WhatsApp</a>
       <a class="btn btn-outline btn-sm" href="tel:${esc(b.student_phone || "")}">Call karein</a>
       ${b.status === "pending" ? `<button class="btn btn-primary btn-sm" data-status="accepted" data-id="${b.id}" type="button">Accept Demo</button><button class="btn btn-outline btn-sm" data-status="rejected" data-id="${b.id}" type="button">Reject</button>` : ""}
       ${b.status === "accepted" ? `<button class="btn btn-outline btn-sm" data-status="completed" data-id="${b.id}" type="button">Class Complete ✓</button>` : ""}
       ${(b.status === "pending" || b.status === "accepted" || b.status === "proposed") ? `<button class="btn btn-outline btn-sm" data-status="cancelled" data-id="${b.id}" type="button">Cancel</button>` : ""}
       ${["cancelled", "rejected", "declined"].includes(b.status) ? "" : `<span style="display:inline-flex;gap:6px;align-items:center"><input type="date" data-rdate="${b.id}" style="border:1px solid var(--line-2);border-radius:8px;padding:8px" /><input type="time" data-rtime="${b.id}" style="border:1px solid var(--line-2);border-radius:8px;padding:8px" /><button class="btn btn-outline btn-sm" data-resched="${b.id}" type="button">Reschedule</button></span>`}
     </div>
   </div>`).join("") : `<p class="small-note">Is tab me koi booking nahi hai.</p>`;
  }

  function renderInbox(list) {
    $("#inboxList").innerHTML = list.length ? list.map(m => `
      <div class="row-item"><b>${esc(m.student_name)}</b> <span class="small-note">Booking #${m.booking_id} · ${esc(m.last_at || "")} · ${m.msg_count} messages</span>
        <div class="small-note">${esc(m.last_message || "")}</div>
        <div class="acts"><button class="btn btn-outline btn-sm" data-chat="${m.booking_id}" type="button">Chat kholein</button></div>
      </div>`).join("") : `<p class="small-note">Abhi koi message nahi.</p>`;
  }

  /* ---------- events ---------- */
  $("#leadSearch").addEventListener("input", e => { leadSearch = e.target.value.trim(); renderLeads(); });
  $("#leadCity").addEventListener("change", e => { leadCity = e.target.value; renderLeads(); });
  $("#leadSameCity").addEventListener("change", e => { leadSameCity = e.target.checked; renderLeads(); });
  $("#bookTabs").addEventListener("click", e => {
    const b = e.target.closest("[data-tab]"); if (!b) return;
    bookTab = b.dataset.tab;
    $$("#bookTabs .tab").forEach(x => x.classList.toggle("on", x === b));
    renderBookings();
  });
  $("#bookSearch").addEventListener("input", e => { bookSearch = e.target.value.trim(); renderBookings(); });

  $("#leadList").addEventListener("submit", async e => {
    const f = e.target.closest("[data-accept]"); if (!f) return; e.preventDefault();
    try { const d = await post("/api/teacher/leads/" + f.dataset.accept + "/accept", { date: f.date.value, time: f.time.value }); toast2(d.message); await loadAll(); }
    catch (err) { toast2(err.message); }
  });
  $("#leadList").addEventListener("click", async e => {
    const p = e.target.closest("[data-pass]"); if (!p) return;
    try { await post("/api/teacher/leads/" + p.dataset.pass + "/pass", {}); toast2("Lead pass kar diya"); await loadAll(); }
    catch (err) { toast2(err.message); }
  });
  document.addEventListener("click", async e => {
    const chatB = e.target.closest("[data-chat]"), stB = e.target.closest("[data-status]"), rsB = e.target.closest("[data-resched]");
    try {
      if (chatB) { openChat(+chatB.dataset.chat); return; }
      if (stB) {
        if (["cancelled", "rejected"].includes(stB.dataset.status) && !confirm("Ye booking " + stB.dataset.status + " karni hai?")) return;
        await post("/api/bookings/" + stB.dataset.id + "/status", { status: stB.dataset.status });
        toast2("Booking update ho gayi"); await loadAll(); return;
      }
      if (rsB) {
        const id = rsB.dataset.resched;
        const d = document.querySelector(`[data-rdate="${id}"]`).value, t = document.querySelector(`[data-rtime="${id}"]`).value;
        if (!d) { toast2("Pehle nayi date chunein"); return; }
        await post("/api/bookings/" + id + "/reschedule", { date: d, time: t }); toast2("Reschedule ho gaya"); await loadAll();
      }
    } catch (err) { toast2(err.message); }
  });

  async function openChat(id) {
    chatBooking = id; $("#chatPanel").style.display = "block"; clearInterval(chatTimer);
    await loadMsgs(); $("#chatPanel").scrollIntoView({ behavior: "smooth" });
    chatTimer = setInterval(loadMsgs, 5000);
  }
  async function loadMsgs() {
    if (!chatBooking) return;
    try {
      const d = await api("/api/bookings/" + chatBooking + "/messages");
      const bk = await api("/api/bookings/" + chatBooking).catch(() => ({}));
      if (bk.booking) $("#chatTitle").textContent = "Chat — " + bk.booking.student_name + " (" + (bk.booking.subject || "Class") + ")";
      $("#chatMsgs").innerHTML = d.messages.length ? d.messages.map(m => `<div class="chat-msg ${m.sender_id === ME.id ? "mine" : "theirs"}">${esc(m.body)}<small>${esc(m.created_at || "")}</small></div>`).join("") : `<p class="small-note" style="text-align:center">Abhi koi message nahi. Pehla message bhejein!</p>`;
      const box = $("#chatMsgs"); box.scrollTop = box.scrollHeight;
    } catch (_) { /* ignore */ }
  }
  $("#chatForm").addEventListener("submit", async e => {
    e.preventDefault(); const v = $("#chatInput").value.trim(); if (!v || !chatBooking) return;
    try { await post("/api/bookings/" + chatBooking + "/messages", { body: v }); $("#chatInput").value = ""; await loadMsgs(); } catch (err) { toast2(err.message); }
  });

  $("#profForm").addEventListener("submit", async e => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target).entries());
    fd.demo = $("#profForm [name=demo]").checked ? 1 : 0;
    fd.subjects = checkedVals("#profSubjects");
    fd.classes = checkedVals("#profClasses");
    fd.boards = checkedVals("#profBoards");
    const img = await readImg($("#profPhoto"));
    if (img) fd.img = img;
    const idd = await readImg($("#profIdDoc"), 420, 0.6);
    if (idd) fd.id_doc = idd;
    const qd = await readImg($("#profQualDoc"), 420, 0.6);
    if (qd) fd.qual_doc = qd;
    try { const d = await post("/api/teacher/profile", fd); toast2(d.message); await loadAll(); } catch (err) { toast2(err.message); }
  });

  $("#pwForm").addEventListener("submit", async e => {
    e.preventDefault();
    try { const d = await post("/api/auth/change-password", Object.fromEntries(new FormData(e.target).entries())); toast2(d.message); e.target.reset(); } catch (err) { toast2(err.message); }
  });
  $("#readAllBtn").addEventListener("click", async () => { try { await post("/api/notifications/mark-read", {}); await loadAll(); } catch (err) { toast2(err.message); } });
  $("#logoutBtn").addEventListener("click", async () => { try { await post("/api/auth/logout", {}); } catch (_) {} location.href = "/login"; });

  init().catch(() => { location.href = "/login"; });
}
