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
    if (!r.ok) throw new Error(d.error || "Something went wrong");
    return d;
  }
  const post = (p, d) => api(p, { method: "POST", body: JSON.stringify(d) });
  const waLink = (phone, text) => {
    let d = String(phone || "").replace(/\D/g, "");
    if (d.length === 10) d = "91" + d;
    return d ? "https://wa.me/" + d + "?text=" + encodeURIComponent(text || "Hello, I want to talk about my BIJTO class.") : "#";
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
  let LEAD_CREDITS = 0, PLAN_NAME = "Free Trial", PLAN_ACTIVE = false, IS_TRIAL = true;

  async function init() {
    const me = (await api("/api/auth/me").catch(() => ({}))).user;
    if (!me || me.role !== "teacher") { location.href = "/login"; return; }
    ME = me;
    $("#meName").textContent = me.name;
    $("#meChip").textContent = me.name + " (" + me.email + ")";
    await loadAll();
    try {
      if (new URLSearchParams(location.search).get("subscribe") === "1" && (!PLAN_ACTIVE || PLAN_NAME !== "₹99/month Subscription") && !sessionStorage.getItem("bijto_sub_auto")) {
        sessionStorage.setItem("bijto_sub_auto", "1");
        startSubscription();
      }
    } catch (_) { /* ignore */ }
  }

  async function loadAll() {
    const [prof, leads, books, notifs, revs, inbox] = await Promise.all([
      api("/api/teacher/profile"), api("/api/teacher/leads"), api("/api/teacher/bookings"),
      api("/api/notifications"), api("/api/teacher/reviews"), api("/api/messages/inbox"),
    ]);
    const t = prof.tutor;
    $("#profStatus").innerHTML = t.status === "approved"
      ? `<div class="alert-box live">✓ Your profile is <b>live</b> — students can find you in search. Public profile: <a href="/tutor-profile?id=${encodeURIComponent(t.id)}">view</a></div>`
      : t.status === "rejected"
      ? `<div class="alert-box wait">✕ Your profile was rejected by admin. Please contact support for the reason, then edit your profile and request approval again.</div>`
      : `<div class="alert-box wait">⏳ Your profile is <b>pending approval</b>. Students will find you in search only after admin approval. You can edit your profile below.</div>`;
    LEADS = leads.leads; BOOKINGS = books.bookings;
    LEAD_CREDITS = Number(leads.lead_credits || 0);
    PLAN_NAME = leads.plan_name || "Free Trial";
    PLAN_ACTIVE = !!leads.plan_active;
    IS_TRIAL = !!leads.trial;
    $("#stLeads").textContent = leads.leads.length;
    $("#stBook").textContent = books.bookings.length;
    $("#stRating").textContent = t.rating + "★";
    $("#stNotif").textContent = notifs.unread;
    $("#bellCount").textContent = notifs.unread;
    const planEl = $("#planInfo");
    if (planEl) {
      planEl.innerHTML = (IS_TRIAL
        ? `<b>Plan:</b> Free Trial (Month 1) · <b>Lead credits:</b> ${LEAD_CREDITS} <span class="small-note">(20 free credits this month · 1 credit = 1 lead unlock. After the free month, subscribe for ₹99/month to get 20 leads every month.)</span>`
        : PLAN_ACTIVE
          ? `<b>Plan:</b> ${esc(PLAN_NAME)} · <b>Lead credits:</b> ${LEAD_CREDITS} <span class="small-note">(20 credits granted every month · 1 credit = 1 lead unlock.)</span>`
          : `<b>Plan:</b> No active plan · <b>Lead credits:</b> ${LEAD_CREDITS} <span class="small-note">(Your free trial month is over. Subscribe for ₹99/month to get 20 leads every month.)</span>`)
        + ((!PLAN_ACTIVE || PLAN_NAME !== "₹99/month Subscription") ? ` <button class="btn btn-primary btn-sm" type="button" data-pay="subscribe" style="margin-left:8px">Subscribe ₹99/month — Get 20 Leads</button>` : "");
    }

    const f = $("#profForm");
    f.name.value = t.name || ME.name; f.phone.value = t.phone || ME.phone || "";
    if (t.city) f.city.value = t.city;
    f.category.value = t.cat; f.qual.value = t.qual || "";
    f.locality.value = t.locality || ""; f.exp.value = t.exp; f.fee.value = t.fee;
    f.mode.selectedIndex = (t.mode && t.mode.length >= 3) ? 0 : ["All", "Home Tuition", "Online", "Institute"].indexOf((t.mode || [])[0] || "All");
    if (f.mode.selectedIndex < 0) f.mode.selectedIndex = 0;
    f.demo.checked = !!t.demo; f.about.value = t.about || "";
    f.highlights.value = (t.highlights || []).join("\n");
    if (f.video_intro) f.video_intro.value = t.video_intro || "";
    if (f.availability) f.availability.value = t.availability || "";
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
      : `<p class="small-note">No reviews yet. Students will review you after a completed class.</p>`;
    $("#notifList").innerHTML = notifs.notifications.length ? notifs.notifications.map(n => `
      <div class="row-item" style="${n.is_read ? "" : "border-color:var(--red-200)"}"><b>${esc(n.title)}</b> <span class="small-note">${esc(n.created_at || "")}</span><div class="small-note">${esc(n.body || "")}</div></div>`).join("")
      : `<p class="small-note">No notifications.</p>`;
  }

  function renderLeads() {
    const q = leadSearch.toLowerCase();
    const list = LEADS.filter(r => {
      if (leadCity && (r.city || "").toLowerCase() !== leadCity.toLowerCase()) return false;
      if (leadSameCity && !r.same_city) return false;
      if (q && !(r.what + " " + (r.name || "") + " " + (r.city||"")).toLowerCase().includes(q)) return false;
      return true;
    });
    $("#leadList").innerHTML = list.length ? list.map(r => {
      const pre = r.pref_when ? String(r.pref_when).split("T") : ["", ""];
      const locked = !r.unlocked;
      return `
    <div class="row-item" style="${locked ? 'opacity:.96' : ''}">
      <b>${esc(r.what)}</b> ${r.same_city ? `<span class="badge-s approved">Same City</span>` : ""} ${locked ? `<span class="badge-s pending">Locked lead</span>` : `<span class="badge-s approved">Unlocked</span>`}
      <div class="small-note">
        ${locked
          ? `<b>A student has posted a requirement in your category.</b><br>${esc(r.preview || "Student details will appear after unlocking.")}<br>City: ${esc(r.city || "—")} · Mode: ${esc(r.mode || "Any")} · Budget: ${esc(r.budget || "—")} · Preferred: ${esc(r.pref_when || "—")}`
          : `${esc(r.name || "Student")} · ${esc(r.city || "")} · Mode: ${esc(r.mode || "Any")} · Budget: ${esc(r.budget || "—")} · Mobile: ${esc(r.phone || "—")}<br>${esc(r.notes || "")}${r.pref_when ? "<br>Preferred: " + esc(r.pref_when) : ""}`
        }
      </div>
      ${locked ? `
        <div class="acts">
          <button class="btn btn-primary btn-sm" type="button" data-unlock="${r.id}">Unlock Lead (1 credit)</button>
          <button class="btn btn-outline btn-sm" type="button" data-pass="${r.id}">Pass</button>
        </div>
        <div class="small-note" style="margin-top:8px">Unlocking shows the student's name, phone and full details. Out of credits? Get the ₹99/month plan (20 leads/month) — contact BIJTO admin to activate. Free credits are available during the launch offer.</div>
      ` : `
      <form data-accept="${r.id}" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center">
        <input type="date" name="date" value="${esc(pre[0] || "")}" style="border:1px solid var(--line-2);border-radius:8px;padding:9px" />
        <input type="time" name="time" value="${esc((pre[1] || "").slice(0, 5))}" style="border:1px solid var(--line-2);border-radius:8px;padding:9px" />
        <button class="btn btn-primary btn-sm" type="submit">Send Proposal</button>
        <button class="btn btn-outline btn-sm" type="button" data-pass="${r.id}">Pass</button>
      </form>`}
    </div>`; }).join("") : `<p class="small-note">No new leads yet. When a student posts a requirement, it will appear here.</p>`;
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
     <div class="small-note">${esc(b.date || "Date not set")} ${esc(b.time || "")} · ${esc(b.mode || "")}</div>
     <div class="small-note">Student contact is managed through BIJTO. Use Chat / Join Live Class.</div>
     <div class="acts">
       <button class="btn btn-primary btn-sm" data-chat="${b.id}" type="button">Chat</button>
       <a class="btn btn-green btn-sm" href="${esc(b.meeting_link||'#')}" target="_blank" rel="noopener">Join Live Class</a>
       <a class="btn btn-outline btn-sm" href="${waLink('919997737032','Hello BIJTO, I need help with booking #'+b.id+' .')}" target="_blank" rel="noopener">WhatsApp BIJTO</a>
       ${b.status === "pending" ? `<button class="btn btn-primary btn-sm" data-status="accepted" data-id="${b.id}" type="button">Accept Demo</button><button class="btn btn-outline btn-sm" data-status="rejected" data-id="${b.id}" type="button">Reject</button>` : ""}
       ${b.status === "accepted" ? `<button class="btn btn-outline btn-sm" data-status="completed" data-id="${b.id}" type="button">Class Complete ✓</button>` : ""}
       ${(b.status === "pending" || b.status === "accepted" || b.status === "proposed") ? `<button class="btn btn-outline btn-sm" data-status="cancelled" data-id="${b.id}" type="button">Cancel</button>` : ""}
       ${["cancelled", "rejected", "declined"].includes(b.status) ? "" : `<span style="display:inline-flex;gap:6px;align-items:center"><input type="date" data-rdate="${b.id}" style="border:1px solid var(--line-2);border-radius:8px;padding:8px" /><input type="time" data-rtime="${b.id}" style="border:1px solid var(--line-2);border-radius:8px;padding:8px" /><button class="btn btn-outline btn-sm" data-resched="${b.id}" type="button">Reschedule</button></span>`}
     </div>
   </div>`).join("") : `<p class="small-note">No bookings in this tab.</p>`;
  }

  function renderInbox(list) {
    $("#inboxList").innerHTML = list.length ? list.map(m => `
      <div class="row-item"><b>${esc(m.student_name)}</b> <span class="small-note">Booking #${m.booking_id} · ${esc(m.last_at || "")} · ${m.msg_count} messages</span>
        <div class="small-note">${esc(m.last_message || "")}</div>
        <div class="acts"><button class="btn btn-outline btn-sm" data-chat="${m.booking_id}" type="button">Chat kholein</button></div>
      </div>`).join("") : `<p class="small-note">No messages yet.</p>`;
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

  document.addEventListener("click", async e => {
    const chatB = e.target.closest("[data-chat]"), stB = e.target.closest("[data-status]"), rsB = e.target.closest("[data-resched]");
    const unlockB = e.target.closest("[data-unlock]"), passB = e.target.closest("[data-pass]"), payB = e.target.closest("[data-pay]");
    try {
      if (payB) { await startSubscription(); return; }
      if (unlockB) {
        if (!confirm("Unlock this lead using 1 lead credit?")) return;
        const d = await post("/api/teacher/leads/" + unlockB.dataset.unlock + "/unlock", {});
        toast2(d.message); await loadAll(); return;
      }
      if (passB) {
        await post("/api/teacher/leads/" + passB.dataset.pass + "/pass", {});
        toast2("Lead passed"); await loadAll(); return;
      }
      if (chatB) { openChat(+chatB.dataset.chat); return; }
      if (stB) {
        if (["cancelled", "rejected"].includes(stB.dataset.status) && !confirm("Change this booking to " + stB.dataset.status + "?")) return;
        await post("/api/bookings/" + stB.dataset.id + "/status", { status: stB.dataset.status });
        toast2("Booking updated"); await loadAll(); return;
      }
      if (rsB) {
        const id = rsB.dataset.resched;
        const d = document.querySelector(`[data-rdate="${id}"]`).value, t = document.querySelector(`[data-rtime="${id}"]`).value;
        if (!d) { toast2("Please select a new date first"); return; }
        await post("/api/bookings/" + id + "/reschedule", { date: d, time: t }); toast2("Rescheduled"); await loadAll();
      }
    } catch (err) { toast2(err.message); }
  });

  async function startSubscription() {
    if (window.__rpLoading) return;
    window.__rpLoading = true;
    try {
      const data = await post("/api/razorpay/order", {});
      await new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "https://checkout.razorpay.com/v1/checkout.js";
        s.onload = resolve; s.onerror = reject;
        document.body.appendChild(s);
      });
      const rzp = new window.Razorpay({
        key: data.key_id,
        order_id: data.order_id,
        amount: data.amount,
        currency: data.currency,
        name: "BIJTO",
        description: "₹99/month Subscription — 20 Lead Credits",
        prefill: { name: ME.name, email: ME.email, contact: ME.phone || "" },
        theme: { color: "#E02234" },
        handler: async function (resp) {
          try {
            const v = await post("/api/razorpay/verify", resp);
            toast2(v.message);
            await loadAll();
          } catch (err) { toast2(err.message); }
        },
        modal: { ondismiss: function () { toast2("Payment cancelled."); } },
      });
      rzp.open();
    } catch (err) {
      toast2(err.message || "Could not start payment. Please try again.");
    } finally {
      window.__rpLoading = false;
    }
  }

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
      if (bk.booking) $("#chatTitle").innerHTML = "Chat — " + esc(bk.booking.student_name) + " (" + esc(bk.booking.subject || "Class") + ") " + (bk.booking.meeting_link ? `<a class='btn btn-green btn-sm' style='margin-left:8px' href='${esc(bk.booking.meeting_link)}' target='_blank' rel='noopener'>Join Live Class</a>` : "");
      $("#chatMsgs").innerHTML = d.messages.length ? d.messages.map(m => `<div class="chat-msg ${m.sender_id === ME.id ? "mine" : "theirs"}">${esc(m.body)}<small>${esc(m.created_at || "")}</small></div>`).join("") : `<p class="small-note" style="text-align:center">No messages yet. Send the first message!</p>`;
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
