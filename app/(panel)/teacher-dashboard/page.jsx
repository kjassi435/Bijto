"use client";

import { useEffect } from "react";
import initTeacherDash from "@/lib/dash-teacher.js";
import { SUBJECT_OPTIONS, CLASS_OPTIONS, BOARD_OPTIONS } from "@/lib/site-data.js";

export default function TeacherDashboardClient() {
  useEffect(() => {
    initTeacherDash();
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
  <h1 style={{fontSize: "clamp(1.6rem,3vw,2.2rem)"}}>Namaste, <span id="meName" className="grad-word">Teacher</span></h1>
  <div id="profStatus" style={{marginTop: "14px"}}></div>

  <div className="stat-row">
    <div className="stat-card"><b id="stLeads">–</b><span>Nayi leads (free)</span></div>
    <div className="stat-card"><b id="stBook">–</b><span>Meri bookings</span></div>
    <div className="stat-card"><b id="stRating">–</b><span>Meri rating</span></div>
    <div className="stat-card"><b id="stNotif">–</b><span>Unread notifications</span></div>
  </div>

  <div className="dash-card">
    <h2>Nayi Student Enquiries (Leads)</h2>
    <p className="small-note" style={{marginBottom: "8px"}}>Student ka direct contact nahi dikhta. Lead <b>Unlock</b> karne par naam/phone/details dikhenge (1 credit). Unlock ke baad hi proposal bhej sakte hain. Abhi launch offer free hai — BIJTO admin credits de sakta hai.</p>
    <div id="planInfo" className="alert-box wait" style={{marginBottom:"12px"}}>Plan load ho raha hai…</div>
    <div style={{display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px"}}>
      <input id="leadSearch" className="list-search" placeholder="Subject ya student search..." style={{margin: 0}} />
      <select id="leadCity" style={{border: "1px solid var(--line-2)", borderRadius: "10px", padding: "10px 14px"}}>
        <option value="">All cities</option><option>Delhi</option><option>Noida</option><option>Gurugram</option><option>Faridabad</option><option>Ghaziabad</option>
      </select>
      <label className="check-chip" style={{alignSelf: "center"}}><input type="checkbox" id="leadSameCity" /> Sirf same city</label>
    </div>
    <div id="leadList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Meri Bookings (Demo / Classes Calendar)</h2>
    <div className="tabs" id="bookTabs">
      <button className="tab on" data-tab="active" type="button">Active</button>
      <button className="tab" data-tab="completed" type="button">Completed</button>
      <button className="tab" data-tab="cancelled" type="button">All closed</button>
      <button className="tab" data-tab="all" type="button">All</button>
    </div>
    <input id="bookSearch" className="list-search" placeholder="Student ya subject search karein..." />
    <div id="bookList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card" id="chatPanel" style={{display: "none"}}>
    <h2 id="chatTitle">Chat</h2>
    <div className="chat-box" id="chatMsgs"></div>
    <form id="chatForm" style={{display: "flex", gap: "8px", marginTop: "12px"}}>
      <input id="chatInput" required={true} placeholder="Student ko message likhein..." style={{flex: "1", border: "1px solid var(--line-2)", borderRadius: "10px", padding: "11px 14px", font: "500 .92rem Inter,sans-serif"}} maxLength="2000" />
      <button className="btn btn-primary btn-sm" type="submit">Bhejein</button>
    </form>
    <p className="small-note" style={{marginTop: "8px"}}>Ye in-app chat hai. Phone number, WhatsApp/Telegram ya kisi aur platform ka contact share karna mana hai — aisa message block ho jayega aur warning milegi. Class ke liye “Join Live Class” button use karein.</p>
  </div>

  <div className="dash-card">
    <h2>Messages Inbox</h2>
    <div id="inboxList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Mera Tutor Profile — Edit karein</h2>
    <p className="small-note" style={{marginBottom: "14px"}}>Yehi details aapki public profile par dikhengi (jab admin approve kare). Highlights me ek line me ek point likhein.</p>
    <form id="profForm">
      <div className="form-grid">
        <div className="field"><label>Poora Naam</label><input name="name" /></div>
        <div className="field"><label>Mobile</label><input name="phone" type="tel" /></div>
        <div className="field"><label>City</label><select name="city"><option>Delhi</option><option>Noida</option><option>Gurugram</option><option>Faridabad</option><option>Ghaziabad</option></select></div>
        <div className="field"><label>Category</label><select name="category"><option value="academic">Academic Tuition</option><option value="exam">Exam Coaching</option><option value="it">IT Courses</option><option value="languages">Languages</option><option value="music">Music Classes</option><option value="dance">Dance Classes</option><option value="hobby">Arts &amp; Hobbies</option><option value="sports">Sports &amp; Fitness</option></select></div>
        <div className="field full"><label>Subjects you teach</label><div className="check-group" id="profSubjects">{SUBJECT_OPTIONS.map(s => <label className="check-chip" key={s}><input type="checkbox" name="profSub" value={s} /><span>{s}</span></label>)}</div></div>
        <div className="field full"><label>Classes you teach</label><div className="check-group" id="profClasses">{CLASS_OPTIONS.map(s => <label className="check-chip" key={s}><input type="checkbox" name="profClass" value={s} /><span>{s}</span></label>)}</div></div>
        <div className="field full"><label>Boards</label><div className="check-group" id="profBoards">{BOARD_OPTIONS.map(s => <label className="check-chip" key={s}><input type="checkbox" name="profBoard" value={s} /><span>{s}</span></label>)}</div></div>
        <div className="field"><label>Profile Photo</label><input id="profPhoto" type="file" accept="image/*" /><img id="profPhotoPreview" alt="" style={{width: "64px", height: "64px", borderRadius: "50%", objectFit: "cover", marginTop: "8px"}} /></div>
        <div className="field"><label>ID Proof (photo)</label><input id="profIdDoc" type="file" accept="image/*" /><img id="profIdPreview" className="doc-thumb" alt="" /></div>
        <div className="field"><label>Qualification Certificate (photo)</label><input id="profQualDoc" type="file" accept="image/*" /><img id="profQualPreview" className="doc-thumb" alt="" /></div>
        <div className="field"><label>Video intro link (YouTube)</label><input name="video_intro" placeholder="https://youtube.com/..." /></div>
        <div className="field"><label>Availability (slots)</label><input name="availability" placeholder="Mon-Sat 4pm-8pm" /></div>
        <div className="field"><label>Qualification</label><input name="qual" placeholder="e.g. M.Sc, B.Ed" /></div>
        <div className="field"><label>Locality / Area</label><input name="locality" /></div>
        <div className="field"><label>Experience (saal)</label><input name="exp" type="number" min="0" max="50" /></div>
        <div className="field"><label>Hourly Fee (₹)</label><input name="fee" type="number" min="100" step="50" /></div>
        <div className="field"><label>Teaching Mode</label><select name="mode"><option>All</option><option>Home Tuition</option><option>Online</option><option>Institute</option></select></div>
        <div className="field"><label><input type="checkbox" name="demo" value="1" style={{width: "auto"}} /> Free Demo available hai</label></div>
        <div className="field full"><label>About (aapke baare me)</label><textarea name="about"></textarea></div>
        <div className="field full"><label>Highlights (har line me ek point)</label><textarea name="highlights"></textarea></div>
      </div>
      <button className="btn btn-primary" type="submit" style={{marginTop: "16px"}}>Profile Save karein</button>
    </form>
  </div>

  <div className="dash-card">
    <h2>Mere Reviews</h2>
    <div id="reviewList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card" id="notifCard">
    <h2>Notifications <button className="btn btn-outline btn-sm" id="readAllBtn" type="button" style={{float: "right"}}>Sab read mark karein</button></h2>
    <div id="notifList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Password Badlein</h2>
    <form id="pwForm">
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
  <div className="container">© <span className="yr">2026</span> BIJTO PVT LTD · <a href="/" style={{color: "#fff"}}>Home</a> · <a href="/pricing" style={{color: "#fff"}}>Pricing</a></div>
</footer>
    </>
  );
}
