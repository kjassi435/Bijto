"use client";

import { useEffect } from "react";
import initStudentDash from "@/lib/dash-student.js";

export default function StudentDashboardClient() {
  useEffect(() => {
    initStudentDash();
  }, []);
  return (
    <>
<div className="dash-top"><div className="container dash-top-in">
  <a className="brand" href="/"><img src="images/logo.jpg" alt="BIJTO logo" width="57" height="52" /></a>
  <nav>
    <a className="btn btn-outline btn-sm" href="/find-tutors">Find Tutors</a>
    <a className="btn btn-outline btn-sm" href="/">Home</a>
    <a className="btn btn-outline btn-sm" href="#notifCard">🔔 Notifications <span id="bellCount">0</span></a>
    <span id="meChip" style={{fontWeight: "700", fontSize: ".9rem"}}></span>
    <button className="btn btn-primary btn-sm" id="logoutBtn" type="button">Logout</button>
  </nav>
</div></div>

<main className="dash-sec">
<div className="container">
  <h1 style={{fontSize: "clamp(1.6rem,3vw,2.2rem)"}}>Namaste, <span id="meName" className="grad-word">Student</span></h1>
  <p className="small-note" style={{marginTop: "6px"}}>Yahan aapki requirements, demo bookings, chat, notifications aur reviews — sab ek jagah.</p>

  <div className="stat-row">
    <div className="stat-card"><b id="stReq">–</b><span>Meri requirements</span></div>
    <div className="stat-card"><b id="stBook">–</b><span>Demo / class bookings</span></div>
    <div className="stat-card"><b id="stNotif">–</b><span>Unread notifications</span></div>
  </div>

  <div className="dash-card">
    <h2>Nayi learning requirement post karein (Free)</h2>
    <form id="reqForm">
      <div className="form-grid">
        <div className="field full"><label>Kya seekhna hai? <i>*</i></label><input name="what" required={true} placeholder="e.g. Class 10 Maths, Spoken English, Guitar..." /></div>
        <div className="field"><label>City <i>*</i></label><select name="city" required={true}>
          <option value="" disabled={true}>Select your city</option><option>Delhi</option><option>Noida</option><option>Gurugram</option><option>Faridabad</option><option>Ghaziabad</option></select></div>
        <div className="field"><label>Preferred Mode</label><select name="mode"><option>Any</option><option>Home Tuition</option><option>Online</option><option>Institute</option></select></div>
        <div className="field"><label>Budget per hour</label><select name="budget"><option>Not sure</option><option>Under ₹400</option><option>₹400-600</option><option>₹600-900</option><option>₹900+</option></select></div>
        <div className="field"><label>Preferred Date &amp; Time</label><input name="pref_when" type="datetime-local" /></div>
        <div className="field full"><label>Notes (timings, board, goals...)</label><textarea name="notes" placeholder="e.g. CBSE Class 10, evenings after 6 pm"></textarea></div>
      </div>
      <button className="btn btn-primary" type="submit" style={{marginTop: "16px"}}>Post Requirement — Free</button>
      <p className="small-note" style={{marginTop: "10px"}}>Post karte hi sab approved tutors ko lead notification jayegi. Jo tutor accept karega, usse yahan booking + chat shuru hoga.</p>
    </form>
  </div>

  <div className="dash-card">
    <h2>Meri Requirements</h2>
    <div id="reqList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Tutor Proposals <span className="badge-s pending" id="proposalCount">0</span></h2>
    <p className="small-note" style={{marginBottom: "12px"}}>Tutors ne aapki requirements par proposal bheje hain. Compare karke ek tutor ko accept karein.</p>
    <div id="proposalList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Meri Bookings (Demo / Classes)</h2>
    <p className="small-note" style={{marginBottom: "12px"}}>Har booking ki date/time yahan dikhti hai. Class khatam hone par “Completed” mark karke tutor ko review dein.</p>
    <div className="tabs" id="bookTabs">
      <button className="tab on" data-tab="active" type="button">Active</button>
      <button className="tab" data-tab="completed" type="button">Completed</button>
      <button className="tab" data-tab="cancelled" type="button">Cancelled</button>
      <button className="tab" data-tab="all" type="button">All</button>
    </div>
    <input id="bookSearch" className="list-search" placeholder="Tutor ya subject search karein..." />
    <div id="bookList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card" id="chatPanel" style={{display: "none"}}>
    <h2 id="chatTitle">Chat</h2>
    <div className="chat-box" id="chatMsgs"></div>
    <form id="chatForm" style={{display: "flex", gap: "8px", marginTop: "12px"}}>
      <input id="chatInput" required={true} placeholder="Message likhein..." style={{flex: "1", border: "1px solid var(--line-2)", borderRadius: "10px", padding: "11px 14px", font: "500 .92rem Inter,sans-serif"}} maxLength="2000" />
      <button className="btn btn-primary btn-sm" type="submit">Bhejein</button>
    </form>
    <p className="small-note" style={{marginTop: "8px"}}>Ye in-app chat hai. Phone number, WhatsApp/Telegram ya kisi aur platform ka contact share karna mana hai — aisa message block ho jayega aur warning milegi. Class ke liye “Join Live Class” button use karein.</p>
  </div>

  <div className="dash-card">
    <h2>Saved Tutors</h2>
    <p className="small-note" style={{marginBottom: "12px"}}>Tutor profile par “Save” dabao to tutor yahan aa jayega.</p>
    <div id="savedList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Messages Inbox</h2>
    <div id="inboxList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card" id="notifCard">
    <h2>Notifications <button className="btn btn-outline btn-sm" id="readAllBtn" type="button" style={{float: "right"}}>Sab read mark karein</button></h2>
    <div id="notifList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Mera Account</h2>
    <form id="accForm">
      <div className="form-grid">
        <div className="field"><label>Naam</label><input name="name" required={true} /></div>
        <div className="field"><label>Mobile</label><input name="phone" type="tel" /></div>
        <div className="field"><label>City</label><input name="city" /></div>
        <div className="field"><label>Email (login)</label><input name="email" disabled={true} /></div>
        <div className="field"><label>Profile Photo</label><input id="avatarInput" type="file" accept="image/*" /><img id="avatarPreview" alt="" style={{width: "64px", height: "64px", borderRadius: "50%", objectFit: "cover", marginTop: "8px"}} /></div>
      </div>
      <button className="btn btn-outline" type="submit" style={{marginTop: "14px"}}>Profile Save karein</button>
    </form>
    <form id="pwForm" style={{marginTop: "22px", borderTop: "1px solid var(--line)", paddingTop: "18px"}}>
      <h3 style={{fontSize: "1rem", marginBottom: "10px"}}>Password badlein</h3>
      <div className="form-grid">
        <div className="field"><label>Current password</label><input name="current" type="password" required={true} /></div>
        <div className="field"><label>Naya password</label><input name="password" type="password" required={true} minLength="6" /></div>
      </div>
      <button className="btn btn-outline btn-sm" type="submit" style={{marginTop: "12px"}}>Password Update karein</button>
    </form>
  </div>
</div>
</main>

<footer className="footer" style={{padding: "26px 0", textAlign: "center", fontSize: ".88rem"}}>
  <div className="container">© <span className="yr">2026</span> BIJTO PVT LTD · <a href="/" style={{color: "#fff"}}>Home</a> · <a href="/find-tutors" style={{color: "#fff"}}>Find Tutors</a></div>
</footer>
    </>
  );
}
