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
  const [st,teachers,users,reqs,books,revs,contacts,audit,reports]=await Promise.all([
    api("/api/admin/stats"),api("/api/admin/teachers"),api("/api/admin/users"),
    api("/api/admin/requirements"),api("/api/admin/bookings"),api("/api/admin/reviews"),api("/api/admin/contact"),api("/api/admin/audit"),api("/api/admin/reports").catch(()=>({reports:[]}))]);
  USERS=users.users; BOOKINGS=books.bookings;
  $("#statsRow").innerHTML=[
    [st.users,"Total Users"],[st.students,"Students"],[st.teachers,"Teachers"],[st.pending_teachers,"Pending Approvals"],
    [st.open_leads,"Open Leads"],[st.bookings,"Bookings"],[st.reviews,"Reviews"],[st.contact_messages,"Contact Messages"],
  ].map(x=>`<div class="stat-card"><b>${x[0]}</b><span>${x[1]}</span></div>`).join("");
  $("#emailNote").textContent = st.email_configured
    ? "✓ Email notifications ON hain (SMTP configured) — nayi lead/booking par email jayegi."
    : "Email notifications OFF hain (SMTP not configured) — abhi notifications sirf dashboards me dikhengi. Email ON karne ke liye Vercel me SMTP_* environment variables daalein (free Gmail app password bhi chalega).";
  const pending=teachers.teachers.filter(t=>t.status==="pending");
  $("#pendingCount").textContent=pending.length;
  const tRow=t=>`<div class="row-item"><b>${esc(t.name)}</b> ${badge(t.status)} <span class="small-note">${esc(t.cat)} · ${esc(t.city)} · ₹${esc(t.fee)}/hr · ${esc(t.subjects.join(", "))}</span>
    <div class="small-note">${esc(t.about||"")}</div>
    ${t.classes&&t.classes.length?`<div class="small-note">Classes: ${esc(t.classes.join(", "))}</div>`:""}
    ${t.boards&&t.boards.length?`<div class="small-note">Boards: ${esc(t.boards.join(", "))}</div>`:""}
    <div class="small-note"><b>Plan:</b> ${esc(t.plan_name||'Launch Free')} · <b>Lead credits:</b> ${esc(String(t.lead_credits ?? 0))}</div>
    ${t.id_doc?`<div class="small-note" style="margin-top:8px">ID Proof:</div><img class="doc-thumb" src="${t.id_doc}" alt="ID proof" />`:""}
    ${t.qual_doc?`<img class="doc-thumb" src="${t.qual_doc}" alt="Qualification certificate" />`:""}
    <div class="acts">
      ${t.status!=="approved"?`<button class="btn btn-primary btn-sm" data-tstatus="approved" data-id="${t.profile_id}" type="button">✓ Approve (Live karein)</button>`:""}
      ${t.status!=="rejected"?`<button class="btn btn-danger btn-sm" data-tstatus="rejected" data-id="${t.profile_id}" type="button">Reject</button>`:""}
      ${t.status!=="pending"?`<button class="btn btn-outline btn-sm" data-tstatus="pending" data-id="${t.profile_id}" type="button">Pending karein</button>`:""}
      <button class="btn btn-outline btn-sm" data-credits="${t.profile_id}" data-cur="${esc(String(t.lead_credits ?? 0))}" type="button">Credits/Plan dein</button>
    </div></div>`;
  $("#pendingList").innerHTML=pending.length?pending.map(tRow).join(""):`<p class="small-note">Koi pending teacher nahi hai. Naya teacher signup karega to yahan dikhega.</p>`;
  $("#teacherList").innerHTML=teachers.teachers.length?teachers.teachers.map(tRow).join(""):`<p class="small-note">Koi teacher profile nahi.</p>`;
  $("#userList").innerHTML=users.users.map(u=>`
    <div class="row-item"><b>${esc(u.name)}</b> ${badge(u.role)} ${badge(u.status)}
      <div class="small-note">${esc(u.email)} · ${esc(u.phone||"—")} · ${esc(u.city||"—")} · Joined: ${esc(u.created_at||"")}</div>
      ${u.id!==ME.id?`<div class="acts">
        ${u.status==="active"
        ?`<button class="btn btn-outline btn-sm" data-ustatus="disabled" data-id="${u.id}" type="button">Disable karein</button>`
        :`<button class="btn btn-primary btn-sm" data-ustatus="active" data-id="${u.id}" type="button">Enable karein</button>`}
        <button class="btn btn-outline btn-sm" data-uedit="${u.id}" data-name="${esc(u.name)}" data-phone="${esc(u.phone||"")}" data-city="${esc(u.city||"")}" type="button">Edit</button>
        <button class="btn btn-outline btn-sm" data-upass="${u.id}" type="button">Password reset</button>
      </div>`:`<div class="small-note" style="margin-top:6px">(Ye aapka admin account hai)</div>`}
    </div>`).join("");
  $("#reqList").innerHTML=reqs.requirements.length?reqs.requirements.map(r=>`
    <div class="row-item"><b>${esc(r.what)}</b> ${badge(r.status)}<div class="small-note">${esc(r.name||"")} · ${esc(r.city||"")} · ${esc(r.mode||"")} · Budget: ${esc(r.budget||"—")} · Phone: ${esc(r.phone||"—")}<br>${esc(r.notes||"")}</div></div>`).join("")
    :`<p class="small-note">Koi requirement nahi hai.</p>`;
  $("#bookList").innerHTML=books.bookings.length?books.bookings.map(b=>`
    <div class="row-item"><b>#${b.id} ${esc(b.subject||"Class")}</b> ${badge(b.status)}<div class="small-note">Student: ${esc(b.student_name)} · Teacher: ${esc(b.teacher_name)} · ${esc(b.date||"")} ${esc(b.time||"")} · ${esc(b.mode||"")}</div>
      ${b.status!=="cancelled"?`<div class="acts"><button class="btn btn-outline btn-sm" data-bcancel="${b.id}" type="button">Booking cancel karein</button></div>`:""}</div>`).join("")
    :`<p class="small-note">Koi booking nahi hai.</p>`;
  $("#reviewList").innerHTML=revs.reviews.length?revs.reviews.map(r=>`
    <div class="row-item"><b>${esc(r.student_name)}</b> → <b>${esc(r.teacher_name)}</b> <span class="stars">${"★".repeat(r.rating)}${"☆".repeat(5-r.rating)}</span>
      <div class="small-note">${esc(r.text||"")} · ${esc(r.created_at||"")}</div>
      <div class="acts"><button class="btn btn-outline btn-sm" data-revdel="${r.id}" type="button">Delete review</button></div>
    </div>`).join(""):`<p class="small-note">Abhi koi asal review nahi hai. Class complete hone par students review denge.</p>`;
  $("#contactList").innerHTML=contacts.messages.length?contacts.messages.map(m=>`
    <div class="row-item"><b>${esc(m.name)}</b> ${badge(m.status||"new")} <span class="small-note">(${esc(m.who||"")}) ${esc(m.created_at||"")}</span>
      <div class="small-note">${esc(m.email)} · ${esc(m.phone||"—")}<br>${esc(m.message||"")}</div>
      ${m.status!=="replied"?`<div class="acts"><button class="btn btn-outline btn-sm" data-cstatus="${m.id}" type="button">Mark replied</button></div>`:""}</div>`).join("")
    :`<p class="small-note">Koi contact message nahi hai.</p>`;
  const rep=reports.reports||[];
  const repEl=document.querySelector("#reportList");
  if(repEl) repEl.innerHTML=rep.length?rep.map(r=>`
    <div class="row-item"><b>${esc(r.reason||"Report")}</b> ${badge(r.status||"open")}
      <div class="small-note">Reporter: ${esc(r.reporter_name||"")} · Target: ${esc(r.target_name||"—")} · ${esc(r.created_at||"")}</div>
      <div class="small-note">${esc(r.details||"")}</div>
      ${r.status!=="closed"?`<div class="acts"><button class="btn btn-outline btn-sm" data-repclose="${r.id}" type="button">Close report</button></div>`:""}</div>`).join("")
    :`<p class="small-note">Koi report nahi hai.</p>`;
  $("#auditList").innerHTML=audit.audit.length?audit.audit.map(a=>`
    <div class="row-item"><b>${esc(a.action)}</b> <span class="small-note">${esc(a.admin_name||"admin")} · ${esc(a.created_at||"")}</span>
      <div class="small-note">${esc(a.details||"")}</div></div>`).join("")
    :`<p class="small-note">Abhi koi admin action log nahi hua.</p>`;
}
let USERS=[], BOOKINGS=[];
function csvText(rows, headers){
  const cell=c=>'"'+String(c??"").replace(/"/g,'""')+'"';
  return [headers.map(cell).join(","), ...rows.map(r=>headers.map(h=>cell(r[h])).join(","))].join("\n");
}
function download(name, text){
  const blob=new Blob([text],{type:"text/csv;charset=utf-8"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
document.addEventListener("click",async e=>{
  const tb=e.target.closest("[data-tstatus]"), ub=e.target.closest("[data-ustatus]"), rd=e.target.closest("[data-revdel]"),
    ue=e.target.closest("[data-uedit]"), up=e.target.closest("[data-upass]"), bc=e.target.closest("[data-bcancel]"), cs=e.target.closest("[data-cstatus]"),
    cr=e.target.closest("[data-credits]"), rp=e.target.closest("[data-repclose]");
  try{
    if(tb){ if(tb.dataset.tstatus==="rejected" && !confirm("Is teacher ko reject karna hai?")) return;
      await post("/api/admin/teachers/"+tb.dataset.id+"/status",{status:tb.dataset.tstatus}); toast2("Teacher status update ho gaya"); await loadAll(); }
    else if(ub){ if(ub.dataset.ustatus==="disabled" && !confirm("Is user ko disable karna hai?")) return;
      await post("/api/admin/users/"+ub.dataset.id+"/status",{status:ub.dataset.ustatus}); toast2("User status update ho gaya"); await loadAll(); }
    else if(rd){ if(confirm("Ye review delete kar dein?")){ await post("/api/admin/reviews/"+rd.dataset.revdel+"/delete",{}); toast2("Review delete ho gaya"); await loadAll(); } }
    else if(ue){
      const name=prompt("Naam:", ue.dataset.name); if(name===null) return;
      const phone=prompt("Mobile:", ue.dataset.phone||""); if(phone===null) return;
      const city=prompt("City:", ue.dataset.city||""); if(city===null) return;
      const d=await post("/api/admin/users/"+ue.dataset.uedit+"/update",{name,phone,city}); toast2(d.message); await loadAll();
    }
    else if(up){
      const pw=prompt("Naya password (min 6 characters):"); if(!pw) return;
      const d=await post("/api/admin/users/"+up.dataset.upass+"/password",{password:pw}); toast2(d.message); await loadAll();
    }
    else if(bc){ if(confirm("Booking #"+bc.dataset.bcancel+" cancel karni hai?")){ const d=await post("/api/admin/bookings/"+bc.dataset.bcancel+"/cancel",{}); toast2(d.message); await loadAll(); } }
    else if(cs){ await post("/api/admin/contact/"+cs.dataset.cstatus+"/status",{status:"replied"}); toast2("Marked replied"); await loadAll(); }
    else if(cr){
      const credits=prompt("Lead credits set karein (₹99 plan me 15-20). Abhi launch offer free hai:", cr.dataset.cur||"20"); if(credits===null) return;
      const plan=prompt("Plan name:", "Launch Free (₹99/month value)"); if(plan===null) return;
      const d=await post("/api/admin/teachers/"+cr.dataset.credits+"/credits",{credits:+credits, plan_name:plan}); toast2(d.message); await loadAll();
    }
    else if(rp){ await post("/api/admin/reports/"+rp.dataset.repclose+"/status",{status:"closed"}); toast2("Report closed"); await loadAll(); }
  }catch(err){ toast2(err.message); }
});
$("#exportUsers").addEventListener("click",()=>download("bijto-users.csv", csvText(USERS,["id","role","name","email","phone","city","status","created_at"])));
$("#exportBookings").addEventListener("click",()=>download("bijto-bookings.csv", csvText(BOOKINGS.map(b=>({...b,subjects:(b.subjects||[]).join("; ")})),["id","status","subject","student_name","teacher_name","date","time","mode","created_at"])));
$("#pwForm").addEventListener("submit",async e=>{
  e.preventDefault();
  try{ const d=await post("/api/auth/change-password",Object.fromEntries(new FormData(e.target).entries())); toast2(d.message); e.target.reset(); }catch(err){ toast2(err.message); }
});
$("#logoutBtn").addEventListener("click",async()=>{ try{ await post("/api/auth/logout",{}); }catch(_){} location.href="/login"; });
init().catch(()=>{ location.href="/login"; });

}
