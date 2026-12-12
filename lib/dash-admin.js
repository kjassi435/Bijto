/* Ported from admin.html inline script. */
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

export default function initAdmin() {
  ensureGlobals();
  if (typeof document === "undefined") return;
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(p,o={}){ const r=await fetch(p,{headers:{"Content-Type":"application/json"},...o}); const d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.error||"Galti ho gayi"); return d; }
function post(p,d){ return api(p,{method:"POST",body:JSON.stringify(d)}); }
function badge(s,t){ return `<span class="badge-s ${esc(s)}">${esc(t||s)}</span>`; }
function toast2(m){ if(window.BIJTO&&BIJTO.toast) BIJTO.toast(m); else alert(m); }
let ME=null;

async function init(){
  const me=(await api("/api/auth/me").catch(()=>({}))).user;
  if(!me||me.role!=="admin"){ location.href="/login"; return; }
  ME=me; $("#meChip").textContent=me.name+" ("+me.email+")";
  await loadAll();
}
async function loadAll(){
  const [st,teachers,users,reqs,books,revs,contacts]=await Promise.all([
    api("/api/admin/stats"),api("/api/admin/teachers"),api("/api/admin/users"),
    api("/api/admin/requirements"),api("/api/admin/bookings"),api("/api/admin/reviews"),api("/api/admin/contact")]);
  $("#statsRow").innerHTML=[
    [st.users,"Total Users"],[st.students,"Students"],[st.teachers,"Teachers"],[st.pending_teachers,"Pending Approvals"],
    [st.open_leads,"Open Leads"],[st.bookings,"Bookings"],[st.reviews,"Reviews"],[st.contact_messages,"Contact Messages"],
  ].map(x=>`<div class="stat-card"><b>${x[0]}</b><span>${x[1]}</span></div>`).join("");
  $("#emailNote").textContent = st.email_configured
    ? "✓ Email notifications ON hain (SMTP configured) — nayi lead/booking par email jayegi."
    : "Email notifications OFF hain (SMTP not configured) — abhi notifications sirf dashboards me dikhengi. Email ON karne ke liye server.py ke README section me diye env steps follow karein (free Gmail SMTP bhi chalega).";
  const pending=teachers.teachers.filter(t=>t.status==="pending");
  $("#pendingCount").textContent=pending.length;
  const tRow=t=>`<div class="row-item"><b>${esc(t.name)}</b> ${badge(t.status)} <span class="small-note">${esc(t.cat)} · ${esc(t.city)} · ₹${esc(t.fee)}/hr · ${esc(t.subjects.join(", "))}</span>
    <div class="small-note">${esc(t.about||"")}</div>
    <div class="acts">
      ${t.status!=="approved"?`<button class="btn btn-primary btn-sm" data-tstatus="approved" data-id="${t.profile_id}" type="button">✓ Approve (Live karein)</button>`:""}
      ${t.status!=="rejected"?`<button class="btn btn-outline btn-sm" data-tstatus="rejected" data-id="${t.profile_id}" type="button">✕ Reject karein</button>`:""}
      <a class="btn btn-outline btn-sm" href="/tutor-profile?id=${encodeURIComponent(t.id)}" target="_blank" rel="noopener">Profile dekhein</a>
      ${t.phone?`<a class="btn btn-outline btn-sm" href="tel:${esc(t.phone)}">Call</a>`:""}
    </div></div>`;
  $("#pendingList").innerHTML=pending.length?pending.map(tRow).join(""):`<p class="small-note">Koi pending teacher nahi hai. Naya teacher signup karega to yahan dikhega.</p>`;
  $("#teacherList").innerHTML=teachers.teachers.length?teachers.teachers.map(tRow).join(""):`<p class="small-note">Koi teacher profile nahi.</p>`;
  $("#userList").innerHTML=users.users.map(u=>`
    <div class="row-item"><b>${esc(u.name)}</b> ${badge(u.role)} ${badge(u.status)}
      <div class="small-note">${esc(u.email)} · ${esc(u.phone||"—")} · ${esc(u.city||"—")} · Joined: ${esc(u.created_at||"")}</div>
      ${u.id!==ME.id?`<div class="acts">${u.status==="active"
        ?`<button class="btn btn-outline btn-sm" data-ustatus="disabled" data-id="${u.id}" type="button">Disable karein</button>`
        :`<button class="btn btn-primary btn-sm" data-ustatus="active" data-id="${u.id}" type="button">Enable karein</button>`}</div>`:`<div class="small-note" style="margin-top:6px">(Ye aapka admin account hai)</div>`}
    </div>`).join("");
  $("#reqList").innerHTML=reqs.requirements.length?reqs.requirements.map(r=>`
    <div class="row-item"><b>${esc(r.what)}</b> ${badge(r.status)}<div class="small-note">${esc(r.name||"")} · ${esc(r.city||"")} · ${esc(r.mode||"")} · Budget: ${esc(r.budget||"—")} · Phone: ${esc(r.phone||"—")}<br>${esc(r.notes||"")}</div></div>`).join("")
    :`<p class="small-note">Koi requirement nahi hai.</p>`;
  $("#bookList").innerHTML=books.bookings.length?books.bookings.map(b=>`
    <div class="row-item"><b>#${b.id} ${esc(b.subject||"Class")}</b> ${badge(b.status)}<div class="small-note">Student: ${esc(b.student_name)} · Teacher: ${esc(b.teacher_name)} · ${esc(b.date||"")} ${esc(b.time||"")} · ${esc(b.mode||"")}</div></div>`).join("")
    :`<p class="small-note">Koi booking nahi hai.</p>`;
  $("#reviewList").innerHTML=revs.reviews.length?revs.reviews.map(r=>`
    <div class="row-item"><b>${esc(r.student_name)}</b> → <b>${esc(r.teacher_name)}</b> <span class="stars">${"★".repeat(r.rating)}${"☆".repeat(5-r.rating)}</span>
      <div class="small-note">${esc(r.text||"")} · ${esc(r.created_at||"")}</div>
      <div class="acts"><button class="btn btn-outline btn-sm" data-revdel="${r.id}" type="button">Delete review</button></div>
    </div>`).join(""):`<p class="small-note">Abhi koi asal review nahi hai. Class complete hone par students review denge.</p>`;
  $("#contactList").innerHTML=contacts.messages.length?contacts.messages.map(m=>`
    <div class="row-item"><b>${esc(m.name)}</b> <span class="small-note">(${esc(m.who||"")}) ${esc(m.created_at||"")}</span>
      <div class="small-note">${esc(m.email)} · ${esc(m.phone||"—")}<br>${esc(m.message||"")}</div></div>`).join("")
    :`<p class="small-note">Koi contact message nahi hai.</p>`;
}
document.addEventListener("click",async e=>{
  const tb=e.target.closest("[data-tstatus]"), ub=e.target.closest("[data-ustatus]"), rd=e.target.closest("[data-revdel]");
  try{
    if(tb){ await post("/api/admin/teachers/"+tb.dataset.id+"/status",{status:tb.dataset.tstatus}); toast2("Teacher status update ho gaya"); await loadAll(); }
    else if(ub){ await post("/api/admin/users/"+ub.dataset.id+"/status",{status:ub.dataset.ustatus}); toast2("User status update ho gaya"); await loadAll(); }
    else if(rd){ if(confirm("Ye review delete kar dein?")){ await post("/api/admin/reviews/"+rd.dataset.revdel+"/delete",{}); toast2("Review delete ho gaya"); await loadAll(); } }
  }catch(err){ toast2(err.message); }
});
$("#pwForm").addEventListener("submit",async e=>{
  e.preventDefault();
  try{ const d=await post("/api/auth/change-password",Object.fromEntries(new FormData(e.target).entries())); toast2(d.message); e.target.reset(); }catch(err){ toast2(err.message); }
});
$("#logoutBtn").addEventListener("click",async()=>{ try{ await post("/api/auth/logout",{}); }catch(_){} location.href="/login"; });
init().catch(()=>{ location.href="/login"; });

}
