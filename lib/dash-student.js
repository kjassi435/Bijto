/* Student dashboard logic (Next.js client module). */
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

export default function initStudentDash() {
  ensureGlobals();
  if (typeof document === "undefined") return;
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  async function api(path, opts = {}) {
    const r = await fetch(path, { headers: { "Content-Type": "application/json" }, ...opts });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || "Galti ho gayi");
    return d;
  }
  const post = (path, data) => api(path, { method: "POST", body: JSON.stringify(data) });
  const waLink = (phone, text) => {
    let d = String(phone || "").replace(/\D/g, "");
    if (d.length === 10) d = "91" + d;
    return d ? "https://wa.me/" + d + "?text=" + encodeURIComponent(text || "Namaste, BIJTO booking ke baare me baat karni thi.") : "#";
  };
  const badge = s => `<span class="badge-s ${esc(s)}">${esc(s)}</span>`;
  const toast2 = m => { if (window.BIJTO && BIJTO.toast) BIJTO.toast(m); else alert(m); };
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
  let LAST_BOOKINGS = [], bookTab = "active", bookSearch = "";

  async function init() {
    const me = (await api("/api/auth/me").catch(() => ({}))).user;
    if (!me || me.role !== "student") { location.href = "/login"; return; }
    ME = me;
    $("#meName").textContent = me.name;
    $("#meChip").textContent = me.name + " (" + me.email + ")";
    const af = $("#accForm");
    af.name.value = me.name; af.phone.value = me.phone || ""; af.city.value = me.city || ""; af.email.value = me.email;
    if (me.avatar) $("#avatarPreview").src = me.avatar;
    await loadAll();
  }

  async function loadAll() {
    const [reqs, books, notifs, proposals, saved, inbox] = await Promise.all([
      api("/api/student/requirements"), api("/api/student/bookings"), api("/api/notifications"),
      api("/api/student/proposals"), api("/api/student/saved"), api("/api/messages/inbox"),
    ]);
    $("#stReq").textContent = reqs.requirements.length;
    $("#stBook").textContent = books.bookings.length;
    $("#stNotif").textContent = notifs.unread;
    $("#bellCount").textContent = notifs.unread;
    LAST_BOOKINGS = books.bookings;
    renderRequirements(reqs.requirements);
    renderBookings();
    renderProposals(proposals.proposals);
    renderSaved(saved.tutors);
    renderInbox(inbox.inbox);
    $("#notifList").innerHTML = notifs.notifications.length ? notifs.notifications.map(n => `
      <div class="row-item" style="${n.is_read ? "" : "border-color:var(--red-200)"}"><b>${esc(n.title)}</b> <span class="small-note">${esc(n.created_at || "")}</span><div class="small-note">${esc(n.body || "")}</div></div>`).join("")
      : `<p class="small-note">Koi notification nahi hai.</p>`;
  }

  function renderRequirements(list) {
    $("#reqList").innerHTML = list.length ? list.map(r => `
      <div class="row-item"><b>${esc(r.what)}</b> ${badge(r.status)}
        <div class="small-note">${esc(r.city || "")} · ${esc(r.mode || "")} · Budget: ${esc(r.budget || "—")}${r.pref_when ? " · Preferred: " + esc(r.pref_when) : ""}<br>${esc(r.notes || "")} · <span>${esc(r.created_at || "")}</span></div>
        ${(r.status === "open" || r.status === "matched") ? `<div class="acts"><button class="btn btn-outline btn-sm" data-cancelreq="${r.id}" type="button">Requirement Cancel karein</button></div>` : ""}
      </div>`).join("")
      : `<p class="small-note">Abhi koi requirement nahi hai. Upar se pehli requirement post karein — bilkul free.</p>`;
  }

  function renderBookings() {
    const q = bookSearch.toLowerCase();
    const list = LAST_BOOKINGS.filter(b => {
      const tabOk = bookTab === "all" ? true
        : bookTab === "completed" ? b.status === "completed"
        : bookTab === "cancelled" ? ["cancelled", "rejected", "declined"].includes(b.status)
        : ["pending", "accepted", "proposed"].includes(b.status);
      const qOk = !q || (b.teacher_name + " " + (b.subject || "")).toLowerCase().includes(q);
      return tabOk && qOk;
    });
    $("#bookList").innerHTML = list.length ? list.map(b => `
     <div class="row-item" data-id="${b.id}">
       <b>${esc(b.subject || "Demo Class")}</b> with ${esc(b.teacher_name)} ${badge(b.status)}
       <div class="small-note">${esc(b.date || "Date तय nahi")} ${esc(b.time || "")} · ${esc(b.mode || "")}</div>
       ${b.note ? `<div class="small-note">${esc(b.note)}</div>` : ""}
       <div class="small-note" style="margin-top:6px">Contact BIJTO ke through hota hai (teacher ka direct number share nahi hota).</div>
       <div class="acts">
         <button class="btn btn-primary btn-sm" data-chat="${b.id}" type="button">Chat</button>
         <a class="btn btn-green btn-sm" href="${esc(b.meeting_link||'#')}" target="_blank" rel="noopener">Join Live Class</a>
         <a class="btn btn-outline btn-sm" href="${waLink('919997737032', "Namaste BIJTO, mujhe booking #"+b.id+" ("+(b.teacher_name||"")+") ke baare me baat karni hai.")}" target="_blank" rel="noopener">WhatsApp BIJTO</a>
         <a class="btn btn-outline btn-sm" href="tel:+919997737032">Call BIJTO</a>
         ${b.status === "accepted" ? `<button class="btn btn-outline btn-sm" data-status="completed" data-id="${b.id}" type="button">Class Complete ✓</button>` : ""}
         ${(b.status === "pending" || b.status === "accepted" || b.status === "proposed") ? `<button class="btn btn-outline btn-sm" data-status="cancelled" data-id="${b.id}" type="button">Cancel</button>` : ""}
         ${b.status !== "cancelled" && b.status !== "declined" ? `<span style="display:inline-flex;gap:6px;align-items:center"><input type="date" data-rdate="${b.id}" style="border:1px solid var(--line-2);border-radius:8px;padding:8px" /><input type="time" data-rtime="${b.id}" style="border:1px solid var(--line-2);border-radius:8px;padding:8px" /><button class="btn btn-outline btn-sm" data-resched="${b.id}" type="button">Reschedule</button></span>` : ""}
       </div>
       ${b.status === "completed" && !b.has_review ? `
       <form data-review="${b.id}" style="margin-top:14px;border-top:1px solid var(--line);padding-top:12px">
         <b style="font-size:.92rem">Tutor ko review dein:</b>
         <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center">
           <select name="rating" required style="border:1px solid var(--line-2);border-radius:8px;padding:9px"><option value="5">★★★★★ (5)</option><option value="4">★★★★ (4)</option><option value="3">★★★ (3)</option><option value="2">★★ (2)</option><option value="1">★ (1)</option></select>
           <input name="text" placeholder="Experience likhein..." required style="flex:1;min-width:180px;border:1px solid var(--line-2);border-radius:8px;padding:9px" />
           <button class="btn btn-primary btn-sm" type="submit">Review Submit</button>
         </div>
       </form>` : ""}
       ${b.has_review ? `<div class="small-note" style="margin-top:8px">✓ Aap review de chuke hain. Dhanyavaad!</div>` : ""}
     </div>`).join("") : `<p class="small-note">Is tab me koi booking nahi hai. <a href="/find-tutors">Tutor dhoondh kar free demo book karein</a> ya upar se requirement post karein.</p>`;
  }

  function renderProposals(list) {
    $("#proposalCount").textContent = list.length;
    $("#proposalList").innerHTML = list.length ? list.map(p => `
      <div class="row-item">
        <b>${esc(p.teacher_name)}</b> ${badge("proposed")}
        <div class="small-note">Requirement: ${esc(p.requirement ? p.requirement.what : p.subject)} · City: ${esc(p.requirement ? p.requirement.city : "")}
        ${p.date ? " · Proposed: " + esc(p.date) + " " + esc(p.time || "") : ""}
        ${p.note ? "<br>" + esc(p.note) : ""}</div>
        <div class="small-note">Direct phone share nahi hota. Chat/meeting platform ke through hogi.</div>
        <div class="acts">
          <button class="btn btn-primary btn-sm" data-choose="accept" data-id="${p.id}" type="button">Accept karein</button>
          <button class="btn btn-outline btn-sm" data-choose="decline" data-id="${p.id}" type="button">Decline</button>
          <a class="btn btn-outline btn-sm" href="/tutor-profile?id=${encodeURIComponent(p.teacher_slug)}" target="_blank" rel="noopener">Profile dekhein</a>
          <a class="btn btn-outline btn-sm" href="${waLink('919997737032', "Namaste BIJTO, mujhe proposal #"+p.id+" ke baare me madad chahiye.")}" target="_blank" rel="noopener">WhatsApp BIJTO</a>
        </div>
      </div>`).join("") : `<p class="small-note">Abhi koi proposal nahi hai. Requirement post karne par tutors proposal bhejenge.</p>`;
  }

  function renderSaved(list) {
    $("#savedList").innerHTML = list.length ? list.map(t => `
      <div class="row-item"><b>${esc(t.name)}</b> <span class="small-note">${esc(t.subjects.join(", "))} · ${esc(t.city)} · ₹${esc(t.fee)}/hr · ${esc(t.rating)}★</span>
        <div class="acts"><a class="btn btn-outline btn-sm" href="/tutor-profile?id=${encodeURIComponent(t.id)}">Profile dekhein</a></div></div>`).join("")
      : `<p class="small-note">Abhi koi saved tutor nahi. Tutor profile par “Save” dabayein.</p>`;
  }

  function renderInbox(list) {
    $("#inboxList").innerHTML = list.length ? list.map(m => `
      <div class="row-item"><b>${esc(ME.id === m.sender_id ? "Aap" : m.sender_id ? (m.teacher_name || "Tutor") : "")}</b>
        <span class="small-note">Booking #${m.booking_id} · ${esc(m.last_at || "")} · ${m.msg_count} messages</span>
        <div class="small-note">${esc(m.last_message || "")}</div>
        <div class="acts"><button class="btn btn-outline btn-sm" data-chat="${m.booking_id}" type="button">Chat kholein</button></div>
      </div>`).join("") : `<p class="small-note">Abhi koi message nahi.</p>`;
  }

  /* ---------- events ---------- */
  $("#bookTabs").addEventListener("click", e => {
    const b = e.target.closest("[data-tab]"); if (!b) return;
    bookTab = b.dataset.tab;
    $$("#bookTabs .tab").forEach(x => x.classList.toggle("on", x === b));
    renderBookings();
  });
  $("#bookSearch").addEventListener("input", e => { bookSearch = e.target.value.trim(); renderBookings(); });

  document.addEventListener("click", async e => {
    const chatB = e.target.closest("[data-chat]"), stB = e.target.closest("[data-status]"),
      rsB = e.target.closest("[data-resched]"), chB = e.target.closest("[data-choose]"),
      crB = e.target.closest("[data-cancelreq]");
    try {
      if (chB) {
        if (!confirm(chB.dataset.choose === "accept" ? "Is tutor ka proposal accept karna hai?" : "Proposal decline karna hai?")) return;
        const d = await post("/api/bookings/" + chB.dataset.id + "/choose", { action: chB.dataset.choose });
        toast2(d.message); await loadAll(); return;
      }
      if (crB) {
        if (!confirm("Requirement cancel karni hai?")) return;
        const d = await post("/api/requirements/" + crB.dataset.cancelreq + "/cancel", {});
        toast2(d.message); await loadAll(); return;
      }
      if (chatB) { openChat(+chatB.dataset.chat); return; }
      if (stB) {
        if (stB.dataset.status === "cancelled" && !confirm("Booking cancel karni hai?")) return;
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

  $("#bookList").addEventListener("submit", async e => {
    const f = e.target.closest("[data-review]"); if (!f) return; e.preventDefault();
    try { const d = await post("/api/reviews", { booking_id: +f.dataset.review, rating: +f.rating.value, text: f.text.value }); toast2(d.message); await loadAll(); }
    catch (err) { toast2(err.message); }
  });

  async function openChat(id) {
    chatBooking = id;
    $("#chatPanel").style.display = "block";
    clearInterval(chatTimer);
    await loadMsgs();
    $("#chatPanel").scrollIntoView({ behavior: "smooth" });
    chatTimer = setInterval(loadMsgs, 5000);
  }
  async function loadMsgs() {
    if (!chatBooking) return;
    try {
      const d = await api("/api/bookings/" + chatBooking + "/messages");
      const bk = await api("/api/bookings/" + chatBooking).catch(() => ({}));
      if (bk.booking) $("#chatTitle").innerHTML = "Chat — " + esc(bk.booking.teacher_name) + " (" + esc(bk.booking.subject || "Class") + ") " + (bk.booking.meeting_link ? `<a class='btn btn-green btn-sm' style='margin-left:8px' href='${esc(bk.booking.meeting_link)}' target='_blank' rel='noopener'>Join Live Class</a>` : "");
      $("#chatMsgs").innerHTML = d.messages.length ? d.messages.map(m => `
        <div class="chat-msg ${m.sender_id === ME.id ? "mine" : "theirs"}">${esc(m.body)}<small>${esc(m.created_at || "")}</small></div>`).join("")
        : `<p class="small-note" style="text-align:center">Abhi koi message nahi. Pehla message bhejein!</p>`;
      const box = $("#chatMsgs"); box.scrollTop = box.scrollHeight;
    } catch (err) { /* ignore */ }
  }
  $("#chatForm").addEventListener("submit", async e => {
    e.preventDefault();
    const v = $("#chatInput").value.trim(); if (!v || !chatBooking) return;
    try { await post("/api/bookings/" + chatBooking + "/messages", { body: v }); $("#chatInput").value = ""; await loadMsgs(); }
    catch (err) { toast2(err.message); }
  });

  $("#reqForm").addEventListener("submit", async e => {
    e.preventDefault();
    try { const d = await post("/api/requirements", Object.fromEntries(new FormData(e.target).entries())); toast2(d.message); e.target.reset(); await loadAll(); }
    catch (err) { toast2(err.message); }
  });

  $("#accForm").addEventListener("submit", async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    const av = await readImg($("#avatarInput"));
    if (av) { data.avatar = av; $("#avatarPreview").src = av; }
    try { const d = await post("/api/auth/update-profile", data); toast2(d.message); }
    catch (err) { toast2(err.message); }
  });

  $("#pwForm").addEventListener("submit", async e => {
    e.preventDefault();
    try { const d = await post("/api/auth/change-password", Object.fromEntries(new FormData(e.target).entries())); toast2(d.message); e.target.reset(); }
    catch (err) { toast2(err.message); }
  });

  $("#readAllBtn").addEventListener("click", async () => { try { await post("/api/notifications/mark-read", {}); await loadAll(); } catch (err) { toast2(err.message); } });
  $("#logoutBtn").addEventListener("click", async () => { try { await post("/api/auth/logout", {}); } catch (_) {} location.href = "/login"; });

  init().catch(err => { console.error(err); location.href = "/login"; });
}
