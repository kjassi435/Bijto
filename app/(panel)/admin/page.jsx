"use client";

import { useEffect } from "react";
import initAdmin from "@/lib/dash-admin.js";

export default function AdminClient() {
  useEffect(() => {
    initAdmin();
  }, []);
  return (
    <>
<div className="dash-top"><div className="container dash-top-in">
  <a className="brand" href="/"><img src="images/logo.jpg" alt="BIJTO logo" width="57" height="52" /></a>
  <nav>
    <a className="btn btn-outline btn-sm" href="/">Home</a>
    <span id="meChip" style={{fontWeight: "700", fontSize: ".9rem"}}></span>
    <button className="btn btn-primary btn-sm" id="logoutBtn" type="button">Logout</button>
  </nav>
</div></div>

<main className="dash-sec">
<div className="container">
  <h1 style={{fontSize: "clamp(1.6rem,3vw,2.2rem)"}}>Admin <span className="grad-word">Panel</span></h1>
  <p className="small-note" style={{marginTop: "6px"}}>Tutor approvals, users, leads, bookings, reviews aur contact messages — sab yahan manage karein. (Payment abhi nahi hai.)</p>

  <div className="stat-row" id="statsRow">
    <div className="stat-card"><b>…</b><span>Load ho raha hai</span></div>
  </div>
  <p className="small-note" id="emailNote" style={{margin: "-8px 0 20px"}}></p>

  <div className="dash-card">
    <h2>⏳ Pending Teacher Approvals <span className="badge-s pending" id="pendingCount">0</span></h2>
    <div id="pendingList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Sab Teachers (Profiles)</h2>
    <div id="teacherList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Sab Users (Students + Teachers + Admins) <button className="btn btn-outline btn-sm" id="exportUsers" type="button" style={{float: "right"}}>Export CSV</button></h2>
    <div id="userList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Sab Requirements / Leads</h2>
    <div id="reqList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Sab Bookings <button className="btn btn-outline btn-sm" id="exportBookings" type="button" style={{float: "right"}}>Export CSV</button></h2>
    <div id="bookList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Reviews <span className="small-note">(galat review delete kar sakte hain)</span></h2>
    <div id="reviewList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Contact Page Messages</h2>
    <div id="contactList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Reports / Abuse</h2>
    <div id="reportList"><p className="small-note">Load ho raha hai…</p></div>
  </div>
  <div className="dash-card">
    <h2>Audit Log <span className="small-note">(admin ne kya-kya kiya)</span></h2>
    <div id="auditList"><p className="small-note">Load ho raha hai…</p></div>
  </div>

  <div className="dash-card">
    <h2>Admin Password Badlein</h2>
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
  <div className="container">© <span className="yr">2026</span> BIJTO PVT LTD · Admin Panel</div>
</footer>
    </>
  );
}
