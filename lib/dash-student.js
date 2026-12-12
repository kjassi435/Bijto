/* Ported from student-dashboard.html inline script. */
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
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(path,opts={}){ const r=await fetch(path,{headers:{"Content-Type":"application/json"},...opts}); const d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.error||"Galti ho gayi"); return d; }
function post(path,data){ return api(path,{method:"POST",body:JSON.stringify(data)}); }
function waLink(phone,text){ let d=String(phone||"").replace(/\D/g,""); if(d.length===10)d="91"+d; if(!d) return "#"; return "https://wa.me/"+d+"?text="+encodeURIComponent(text||"Namaste, BIJTO par aapki booking ke baare me baat karni thi."); }
function badge(s){ return `<span class="badge-s ${esc(s)}">${esc(s)}</span>`; }
let ME=null, chatBooking=null, chatTimer=null;

async function init(){
  const me=(await api("/api/auth/me").catch(()=>({}))).user;
  if(!me||me.role!=="student"){ location.href="/login"; return; }
  ME=me;
  $("#meName").textContent=me.name; $("#meChip").textContent=me.name+" ("+me.email+")";
  const af=$("#accForm"); af.name.value=me.name; af.phone.value=me.phone||""; af.city.value=me.city||""; af.email.value=me.email;
  await loadAll();
}
async function loadAll(){
  const [reqs,books,notifs]=await Promise.all([api("/api/student/requirements"),api("/api/student/bookings"),api("/api/notifications")]);
  $("#stReq").textContent=reqs.requirements.length;
  $("#stBook").textContent=books.bookings.length;
  $("#stNotif").textContent=notifs.unread;
  $("#reqList").innerHTML=reqs.requirements.length?reqs.requirements.map(r=>`
    <div class="row-item"><b>${esc(r.what)}</b> ${badge(r.status)}<div class="small-note">${esc(r.city||"")} · ${esc(r.mode||"")} · Budget: ${esc(r.budget||"—")}${r.pref_when?" · Preferred: "+esc(r.pref_when):""}<br>${esc(r.notes||"")} · <span>${esc(r.created_at||"")}</span></div></div>`).join("")
    :`<p class="small-note">Abhi koi requirement nahi hai. Upar se pehli requirement post karein — bilkul free.</p>`;
  renderBookings(books.bookings);
  $("#notifList").innerHTML=notifs.notifications.length?notifs.notifications.map(n=>`
    <div class="row-item" style="${n.is_read?"":"border-color:var(--red-200)"}"><b>${esc(n.title)}</b> <span class="small-note">${esc(n.created_at||"")}</span><div class="small-note">${esc(n.body||"")}</div></div>`).join("")
    :`<p class="small-note">Koi notification nahi hai.</p>`;
}
function renderBookings(list){
  $("#bookList").innerHTML=list.length?list.map(b=>`
   <div class="row-item" data-id="${b.id}">
     <b>${esc(b.subject||"Demo Class")}</b> with ${esc(b.teacher_name)} ${badge(b.status)}
     <div class="small-note">${esc(b.date||"Date तय nahi")} ${esc(b.time||"")} · ${esc(b.mode||"")} · Tutor: ${esc(b.teacher_phone||"—")}</div>
     ${b.note?`<div class="small-note">${esc(b.note)}</div>`:""}
     <div class="acts">
       <button class="btn btn-primary btn-sm" data-chat="${b.id}" type="button">Chat</button>
       <a class="btn btn-outline btn-sm" href="${waLink(b.teacher_phone,"Namaste "+(b.teacher_name||"")+", BIJTO booking #"+b.id+" ke baare me baat karni thi.")}" target="_blank" rel="noopener">WhatsApp</a>
       <a class="btn btn-outline btn-sm" href="tel:${esc(b.teacher_phone||"")}">Call karein</a>
       ${b.status==="accepted"?`<button class="btn btn-outline btn-sm" data-status="completed" data-id="${b.id}" type="button">Class Complete ✓</button>`:""}
       ${(b.status==="pending"||b.status==="accepted")?`<button class="btn btn-outline btn-sm" data-status="cancelled" data-id="${b.id}" type="button">Cancel</button>`:""}
       <span style="display:inline-flex;gap:6px;align-items:center"><input type="date" data-rdate="${b.id}" style="border:1px solid var(--line-2);border-radius:8px;padding:8px"><input type="time" data-rtime="${b.id}" style="border:1px solid var(--line-2);border-radius:8px;padding:8px"><button class="btn btn-outline btn-sm" data-resched="${b.id}" type="button">Reschedule</button></span>
     </div>
     ${b.status==="completed"&&!b.has_review?`
     <form data-review="${b.id}" style="margin-top:14px;border-top:1px solid var(--line);padding-top:12px">
       <b style="font-size:.92rem">Tutor ko review dein:</b>
       <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center">
         <select name="rating" required style="border:1px solid var(--line-2);border-radius:8px;padding:9px"><option value="5">★★★★★ (5)</option><option value="4">★★★★ (4)</option><option value="3">★★★ (3)</option><option value="2">★★ (2)</option><option value="1">★ (1)</option></select>
         <input name="text" placeholder="Experience likhein..." required style="flex:1;min-width:180px;border:1px solid var(--line-2);border-radius:8px;padding:9px">
         <button class="btn btn-primary btn-sm" type="submit">Review Submit</button>
       </div>
     </form>`:""}
     ${b.has_review?`<div class="small-note" style="margin-top:8px">✓ Aap review de chuke hain. Dhanyavaad!</div>`:""}
   </div>`).join(""):`<p class="small-note">Abhi koi booking nahi hai. <a href="/find-tutors">Tutor dhoondh kar free demo book karein</a> ya upar se requirement post karein.</p>`;
}
$("#bookList").addEventListener("click",async e=>{
  const chatB=e.target.closest("[data-chat]"), stB=e.target.closest("[data-status]"), rsB=e.target.closest("[data-resched]");
  try{
    if(chatB){ openChat(+chatB.dataset.chat); return; }
    if(stB){ await post("/api/bookings/"+stB.dataset.id+"/status",{status:stB.dataset.status}); toast2("Booking update ho gayi"); await loadAll(); return; }
    if(rsB){ const id=rsB.dataset.resched; const d=document.querySelector(`[data-rdate="${id}"]`).value, t=document.querySelector(`[data-rtime="${id}"]`).value;
      if(!d){ toast2("Pehle nayi date chunein"); return; }
      await post("/api/bookings/"+id+"/reschedule",{date:d,time:t}); toast2("Reschedule ho gaya"); await loadAll(); }
  }catch(err){ toast2(err.message); }
});
$("#bookList").addEventListener("submit",async e=>{
  const f=e.target.closest("[data-review]"); if(!f) return; e.preventDefault();
  try{ const d=await post("/api/reviews",{booking_id:+f.dataset.review,rating:+f.rating.value,text:f.text.value}); toast2(d.message); await loadAll(); }
  catch(err){ toast2(err.message); }
});
function toast2(m){ if(window.BIJTO&&BIJTO.toast) BIJTO.toast(m); else alert(m); }
async function openChat(id){
  chatBooking=id;
  $("#chatPanel").style.display="block";
  const titles={}; /* title set after fetch below */
  clearInterval(chatTimer);
  await loadMsgs();
  $("#chatPanel").scrollIntoView({behavior:"smooth"});
  chatTimer=setInterval(loadMsgs,5000);
}
async function loadMsgs(){
  if(!chatBooking) return;
  try{
    const d=await api("/api/bookings/"+chatBooking+"/messages");
    const bk=await api("/api/bookings/"+chatBooking).catch(()=>({}));
    if(bk.booking) $("#chatTitle").textContent="Chat — "+bk.booking.teacher_name+" ("+(bk.booking.subject||"Class")+")";
    $("#chatMsgs").innerHTML=d.messages.length?d.messages.map(m=>`
      <div class="chat-msg ${m.sender_id===ME.id?"mine":"theirs"}">${esc(m.body)}<small>${esc(m.created_at||"")}</small></div>`).join("")
      :`<p class="small-note" style="text-align:center">Abhi koi message nahi. Pehla message bhejein!</p>`;
    const box=$("#chatMsgs"); box.scrollTop=box.scrollHeight;
  }catch(err){ /* booking panel me error toast avoid */ }
}
$("#chatForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const v=$("#chatInput").value.trim(); if(!v||!chatBooking) return;
  try{ await post("/api/bookings/"+chatBooking+"/messages",{body:v}); $("#chatInput").value=""; await loadMsgs(); }
  catch(err){ toast2(err.message); }
});
$("#reqForm").addEventListener("submit",async e=>{
  e.preventDefault();
  try{ const d=await post("/api/requirements",Object.fromEntries(new FormData(e.target).entries())); toast2(d.message); e.target.reset(); await loadAll(); }
  catch(err){ toast2(err.message); }
});
$("#accForm").addEventListener("submit",async e=>{
  e.preventDefault();
  try{ const d=await post("/api/auth/update-profile",Object.fromEntries(new FormData(e.target).entries())); toast2(d.message); }
  catch(err){ toast2(err.message); }
});
$("#pwForm").addEventListener("submit",async e=>{
  e.preventDefault();
  try{ const d=await post("/api/auth/change-password",Object.fromEntries(new FormData(e.target).entries())); toast2(d.message); e.target.reset(); }
  catch(err){ toast2(err.message); }
});
$("#readAllBtn").addEventListener("click",async()=>{ try{ await post("/api/notifications/mark-read",{}); await loadAll(); }catch(err){ toast2(err.message); } });
$("#logoutBtn").addEventListener("click",async()=>{ try{ await post("/api/auth/logout",{}); }catch(_){} location.href="/login"; });
init().catch(err=>{ console.error(err); location.href="/login"; });

}
