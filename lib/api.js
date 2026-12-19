/* BIJTO API logic (ported from the old Python server.py).
   Runs inside the Next.js catch-all route handler on Vercel. */
import crypto from "node:crypto";
import { getDb, hashPw, verifyPw } from "./db.js";

const CAT_MAP = {
  "Academic Tuition": "academic", "Exam Coaching": "exam", "IT Courses": "it",
  "Languages": "languages", "Music Classes": "music", "Dance Classes": "dance",
  "Arts & Hobbies": "hobby", "Sports & Fitness": "sports",
};
const EXP_MAP = { "Fresher": 0, "1-3 years": 1, "3-5 years": 3, "5-10 years": 5, "10+ years": 10 };
const MODE_MAP = {
  All: ["Home Tuition", "Online", "Institute"], Any: ["Home Tuition", "Online", "Institute"],
  "Home Tuition": ["Home Tuition"], Online: ["Online"], Institute: ["Institute"],
};

const err = (msg, status = 400) => ({ status, json: { error: msg } });
const ok = (json, cookie) => ({ status: 200, json, cookie });
const splitList = s => String(s || "").split(",").map(x => x.trim()).filter(Boolean);
const slugify = s => (String(s || "tutor").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "tutor");
const splitWhen = when => {
  when = String(when || "").trim();
  if (when.includes("T")) { const [d, t] = when.split("T"); return [d, (t || "").slice(0, 5)]; }
  if (when.includes(" ")) { const [d, t] = when.split(" "); return [d, (t || "").slice(0, 5)]; }
  return [when, ""];
};

const COMPANY_PHONE = "+919997737032";
const COMPANY_WA = "919997737032";

function meetingCodeFor(bookingId) {
  return "bijto-class-" + bookingId + "-" + crypto.createHash("sha1").update("bijto:"+bookingId).digest("hex").slice(0,8);
}
function meetingLinkFor(bookingId) { return "https://meet.jit.si/" + meetingCodeFor(bookingId); }

const MONTHLY_LEAD_CREDITS = 20;
function currentMonthStr(d = new Date()) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
function monthOf(v) {
  if (!v) return "";
  if (v instanceof Date) return v.getFullYear() + "-" + String(v.getMonth() + 1).padStart(2, "0");
  const m = String(v).match(/^\d{4}-\d{2}/); return m ? m[0] : String(v).slice(0, 7);
}
// Monthly lead-credit grant: free trial month on signup, then 20/month only
// on an active ₹99/month subscription (activated by admin). Legacy rows
// (credits_month empty) are stamped for the current month without wiping
// their existing balance.
async function ensureMonthlyCredits(db, userId) {
  const p = (await db.query("SELECT id, lead_credits, plan_name, plan_active, credits_month, created_at FROM teacher_profiles WHERE user_id=$1", [userId]))[0];
  if (!p) return null;
  const cur = currentMonthStr();
  const planActive = !!p.plan_active;
  let credits = Number(p.lead_credits || 0);
  if (!p.credits_month) {
    await db.query("UPDATE teacher_profiles SET credits_month=$1 WHERE id=$2", [cur, p.id]);
    p.credits_month = cur;
  } else if (p.credits_month !== cur) {
    const inTrialMonth = !planActive && monthOf(p.created_at) === cur;
    credits = (planActive || inTrialMonth) ? MONTHLY_LEAD_CREDITS : 0;
    await db.query("UPDATE teacher_profiles SET lead_credits=$1, credits_month=$2 WHERE id=$3", [credits, cur, p.id]);
    p.credits_month = cur;
    p.lead_credits = credits;
  }
  const trial = !planActive && monthOf(p.created_at) === cur;
  return { id: p.id, lead_credits: credits, plan_name: p.plan_name || "Free Trial", plan_active: planActive, credits_month: p.credits_month || cur, trial, monthly_grant: MONTHLY_LEAD_CREDITS };
}

function detectUnsafeContact(text) {
  const raw = String(text || "");
  const lower = raw.toLowerCase();
  const reasons = [];
  // obvious links / handles / emails
  if (/(https?:\/\/|www\.|\.com|\.in|\.io|\.me|t\.me|wa\.me)/i.test(lower)) reasons.push("link");
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(raw)) reasons.push("email");
  if (/@[a-z0-9_]{3,}/i.test(lower)) reasons.push("handle");
  // platform keywords
  const platforms = ["whatsapp","whatapp","whtsapp","telegram","instagram","insta","facebook","fb ","snapchat","signal","discord","imo","messenger","gmail","g mail","google pay","gpay","paytm","phonepe"];
  if (platforms.some(p => lower.includes(p))) reasons.push("platform");
  // phone number patterns: +91.., 10+ digits, spaced/dashed digits
  const digitsOnly = lower.replace(/[^0-9]/g, "");
  if (digitsOnly.length >= 10 && /[0-9][\s\-().]*[0-9][\s\-().]*[0-9][\s\-().]*[0-9][\s\-().]*[0-9][\s\-().]*[0-9][\s\-().]*[0-9][\s\-().]*[0-9][\s\-().]*[0-9]/.test(lower)) reasons.push("phone");
  // number words (english + hindi common)
  const numWords = ["zero","one","two","three","four","five","six","seven","eight","nine","oh","o\b","shunya","ek","do","teen","char","paanch","panch","chhe","chhah","saat","aath","nau","das","nine eight","double"];
  let wordHits = 0;
  for (const w of numWords) { if (new RegExp("\\b"+w+"\\b","i").test(lower)) wordHits++; }
  if (wordHits >= 5) reasons.push("phone-words");
  // call/contact intent + number
  if (/(call|ring|sms|text|dm|message me|contact me|mera number|my number|number hai|no\. hai|mobile|whats ?app)/i.test(lower) && (digitsOnly.length >= 6 || wordHits >= 3)) reasons.push("contact-intent");
  return { blocked: reasons.length > 0, reasons };
}

function safeMsgError() {
  return "This message was not sent. Sharing phone numbers or WhatsApp/Telegram/other platform contact details in chat is not allowed. Doing so may get your account banned.";
}

export function parseCookies(header) {
  const out = {};
  for (const part of String(header || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

function sessionCookie(token, maxAge = 2592000) {
  const secure = process.env.VERCEL ? "; Secure" : "";
  return `bijto_session=${token}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

async function sessionUser(db, cookieHeader) {
  const token = parseCookies(cookieHeader).bijto_session;
  if (!token) return null;
  const rows = await db.query(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = $1 AND s.expires_at > now()`, [token]);
  return rows[0] && rows[0].status === "active" ? rows[0] : null;
}

async function newSession(db, userId) {
  const token = crypto.randomBytes(32).toString("hex");
  await db.query("INSERT INTO sessions(token,user_id,expires_at) VALUES($1,$2,now() + interval '30 days')",
    [token, userId]);
  return sessionCookie(token);
}

const publicUser = u => ({ id: u.id, role: u.role, name: u.name, email: u.email, phone: u.phone || "", city: u.city || "", avatar: u.avatar || "" });

async function tryEmail(to, subject, text) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS || !to || !to.includes("@")) return false;
  try {
    const nodemailer = (await import("nodemailer")).default;
    const port = +(process.env.SMTP_PORT || 587);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST, port, secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transporter.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject: `BIJTO: ${subject}`, text });
    return true;
  } catch {
    return false;
  }
}

async function notify(db, userId, type, title, body = "", email = true) {
  let sent = 0;
  if (email) {
    const u = (await db.query("SELECT email FROM users WHERE id=$1", [userId]))[0];
    if (u && await tryEmail(u.email, title, `${title}\n\n${body}`)) sent = 1;
  }
  await db.query(
    "INSERT INTO notifications(user_id,type,title,body,email_sent) VALUES($1,$2,$3,$4,$5)",
    [userId, type, title, body, sent]);
}

async function tutorShape(db, p, withDocs = false) {
  const u = (await db.query("SELECT name,phone,city,avatar FROM users WHERE id=$1", [p.user_id]))[0] || {};
  const revs = await db.query(
    `SELECT r.rating, r.text, r.created_at, us.name AS student_name FROM reviews r
     JOIN users us ON us.id = r.student_id WHERE r.teacher_id = $1 ORDER BY r.id DESC`, [p.user_id]);
  const baseN = p.base_reviews || 0;
  const totalR = revs.reduce((s, r) => s + r.rating, 0);
  const rating = revs.length || baseN
    ? Math.round((((p.base_rating || 0) * baseN + totalR) / (baseN + revs.length)) * 10) / 10 : (p.base_rating || 0);
  return {
    id: p.slug, profile_id: p.id, user_id: p.user_id, name: u.name || "",
    phone: u.phone || "", img: p.img || "images/tutor-m5.jpg", qual: p.qual || "",
    exp: p.exp, fee: p.fee, rating, reviews: baseN + revs.length, cat: p.category,
    subs: splitList(p.subs), subjects: splitList(p.subjects).length ? splitList(p.subjects) : splitList(p.subs),
    mode: splitList(p.mode).length ? splitList(p.mode) : ["Online"], city: u.city || "",
    boards: splitList(p.boards), classes: splitList(p.subs),
    locality: p.locality || "", verified: p.status === "approved", status: p.status,
    response: p.response_time || "24 hrs", demo: !!p.demo, about: p.about || "",
    highlights: String(p.highlights || "").split("\n").filter(h => h.trim()),
    avatar: u.avatar || "",
    lead_credits: Number(p.lead_credits || 0),
    plan_name: p.plan_name || "Free Trial",
    plan_active: !!p.plan_active,
    video_intro: p.video_intro || "",
    availability: p.availability || "",
    ...(withDocs ? { id_doc: p.id_doc || "", qual_doc: p.qual_doc || "" } : {}),
    real_reviews: revs.map(r => ({ rating: r.rating, text: r.text, student_name: r.student_name, created_at: r.created_at })),
  };
}

async function bookingShape(db, b, viewerRole) {
  const s = (await db.query("SELECT name,phone,email FROM users WHERE id=$1", [b.student_id]))[0] || {};
  const t = (await db.query("SELECT name,phone,email FROM users WHERE id=$1", [b.teacher_id]))[0] || {};
  const p = (await db.query("SELECT slug,category,subjects FROM teacher_profiles WHERE user_id=$1", [b.teacher_id]))[0];
  const hasReview = (await db.query("SELECT id FROM reviews WHERE booking_id=$1", [b.id]))[0];
  const meeting_code = b.meeting_code || meetingCodeFor(b.id);
  // ensure stored
  if (!b.meeting_code) {
    try { await db.query("UPDATE bookings SET meeting_code=$1 WHERE id=$2 AND (meeting_code IS NULL OR meeting_code='')", [meeting_code, b.id]); } catch {}
  }
  const isStudent = viewerRole === "student";
  const isTeacher = viewerRole === "teacher";
  return {
    id: b.id, student_id: b.student_id, teacher_id: b.teacher_id, requirement_id: b.requirement_id,
    subject: b.subject, date: b.booking_date, time: b.booking_time, mode: b.mode, note: b.note,
    status: b.status, created_at: b.created_at,
    student_name: s.name || "", 
    student_phone: (isTeacher ? "" : (s.phone || "")), // teacher does not get direct student phone
    teacher_name: t.name || "",
    teacher_phone: (isStudent ? "" : (t.phone || "")), // student does not get direct teacher phone
    company_phone: COMPANY_PHONE,
    meeting_code,
    meeting_link: meetingLinkFor(b.id),
    teacher_slug: p ? p.slug : "", category: p ? p.category : "",
    subjects: p ? splitList(p.subjects) : [], has_review: !!hasReview,
  };
}

/* ======================= main dispatcher ======================= */
export async function handleApi(method, path, qs, body, cookieHeader) {
  const db = await getDb();
  const parts = path.split("/").filter(Boolean);
  try {
    if (method === "GET") return await apiGet(db, path, qs, parts, cookieHeader);
    if (method === "POST") return await apiPost(db, path, parts, body, cookieHeader);
    return err("Method not allowed", 405);
  } catch (e) {
    console.error("API error", path, e);
    return err("Server error: " + (e && e.message ? e.message : "unknown"), 500);
  }
}

async function apiGet(db, path, qs, parts, cookieHeader) {
  if (path === "/api/health") return ok({ ok: true, email_configured: !!(process.env.SMTP_HOST && process.env.SMTP_USER) });
  if (path === "/api/auth/me") {
    const u = await sessionUser(db, cookieHeader);
    return ok({ user: u ? publicUser(u) : null });
  }
  if (path === "/api/tutors") {
    const rows = await db.query("SELECT * FROM teacher_profiles WHERE status='approved'");
    let out = [];
    for (const r of rows) { const s = await tutorShape(db, r); s.phone = ""; s.company_phone = COMPANY_PHONE; out.push(s); }
    const q = (qs.q || "").toLowerCase();
    if (q) out = out.filter(t => (t.name + " " + t.subjects.join(" ") + " " + t.qual + " " + t.subs.join(" ") + " " + t.boards.join(" ")).toLowerCase().includes(q));
    if (qs.cat) out = out.filter(t => t.cat === qs.cat);
    if (qs.city) out = out.filter(t => t.city.toLowerCase() === qs.city.toLowerCase());
    if (qs.mode) out = out.filter(t => t.mode.some(m => m.toLowerCase().includes(qs.mode.toLowerCase())));
    if (qs.maxFee) out = out.filter(t => t.fee <= +qs.maxFee);
    if (qs.minRating) out = out.filter(t => +t.rating >= +qs.minRating);
    const sorters = {
      rating: (a, b) => b.rating - a.rating, reviews: (a, b) => b.reviews - a.reviews,
      feeLow: (a, b) => a.fee - b.fee, feeHigh: (a, b) => b.fee - a.fee, exp: (a, b) => b.exp - a.exp,
    };
    out.sort(sorters[qs.sort] || sorters.rating);
    return ok({ tutors: out });
  }
  if (parts[1] === "tutors" && parts[2]) {
    const key = decodeURIComponent(parts[2]);
    const p = (await db.query("SELECT * FROM teacher_profiles WHERE slug=$1", [key]))[0];
    if (!p) return err("Tutor not found", 404);
    if (parts[3] === "reviews") {
      const shape = await tutorShape(db, p);
      return ok({ reviews: shape.real_reviews });
    }
    if (p.status !== "approved") return err("Tutor not found", 404);
    const shape = await tutorShape(db, p);
    // hide direct teacher contact from public; route via BIJTO
    shape.phone = "";
    shape.company_phone = COMPANY_PHONE;
    shape.company_wa = COMPANY_WA;
    return ok({ tutor: shape });
  }
  if (path === "/api/notifications") {
    const u = await sessionUser(db, cookieHeader);
    if (!u) return err("Login required", 401);
    const rows = await db.query("SELECT * FROM notifications WHERE user_id=$1 ORDER BY id DESC LIMIT 100", [u.id]);
    return ok({ notifications: rows, unread: rows.filter(r => !r.is_read).length });
  }
  if (path === "/api/student/requirements") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "student") return err("Student login required", 401);
    return ok({ requirements: await db.query("SELECT * FROM requirements WHERE student_id=$1 ORDER BY id DESC", [u.id]) });
  }
  if (path === "/api/student/bookings") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "student") return err("Student login required", 401);
    const rows = await db.query("SELECT * FROM bookings WHERE student_id=$1 ORDER BY id DESC", [u.id]);
    const bookings = [];
    for (const b of rows) bookings.push(await bookingShape(db, b, "student"));
    return ok({ bookings });
  }
  if (path === "/api/teacher/profile") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "teacher") return err("Teacher login required", 401);
    const p = (await db.query("SELECT * FROM teacher_profiles WHERE user_id=$1", [u.id]))[0];
    if (!p) return err("Profile not found", 404);
    const shape = await tutorShape(db, p, true);
    shape.profile_row = p;
    return ok({ tutor: shape });
  }
  if (path === "/api/teacher/leads") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "teacher") return err("Teacher login required", 401);
    const prof = await ensureMonthlyCredits(db, u.id);
    const credits = prof ? prof.lead_credits : 0;
    const planActive = prof ? prof.plan_active : false;
    const rows = await db.query(
      `SELECT r.*,
              EXISTS(SELECT 1 FROM lead_unlocks lu WHERE lu.teacher_id=$2 AND lu.requirement_id=r.id) AS unlocked,
              EXISTS(SELECT 1 FROM bookings b WHERE b.teacher_id=$2 AND b.requirement_id=r.id AND b.status IN ('proposed','accepted','completed')) AS proposed
       FROM requirements r WHERE r.status='open' AND r.student_id != $1
       AND r.id NOT IN (SELECT requirement_id FROM lead_passes WHERE teacher_id=$2) ORDER BY r.id DESC`, [u.id, u.id]);
    const leads = rows.map(r => {
      const unlocked = !!r.unlocked || !!r.proposed;
      const base = { id: r.id, city: r.city, mode: r.mode, what: r.what, budget: r.budget, pref_when: r.pref_when, created_at: r.created_at,
        same_city: !!(u.city && r.city && u.city.toLowerCase() === r.city.toLowerCase()), unlocked, proposed: !!r.proposed };
      if (unlocked) {
        return { ...base, name: r.name, phone: r.phone, email: r.email, notes: r.notes, masked: false };
      }
      // masked preview
      const nm = String(r.name||"Student").trim();
      const maskedName = nm ? (nm[0] + "*** (student)") : "Student";
      return { ...base, name: maskedName, phone: "", email: "", notes: "", masked: true,
        preview: `A student has posted a requirement for '${r.what}'${r.city?" ("+r.city+")":""}. Unlock to see full details.` };
    });
    return ok({ leads, lead_credits: credits, plan_name: prof?.plan_name || "Free Trial", plan_active: planActive,
      trial: !!prof?.trial, credits_month: prof?.credits_month || "", monthly_grant: MONTHLY_LEAD_CREDITS,
      unlock_cost: 1 });
  }
  if (path === "/api/teacher/bookings") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "teacher") return err("Teacher login required", 401);
    const rows = await db.query("SELECT * FROM bookings WHERE teacher_id=$1 ORDER BY id DESC", [u.id]);
    const bookings = [];
    for (const b of rows) bookings.push(await bookingShape(db, b, "teacher"));
    return ok({ bookings });
  }
  if (path === "/api/teacher/reviews") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "teacher") return err("Teacher login required", 401);
    const p = (await db.query("SELECT * FROM teacher_profiles WHERE user_id=$1", [u.id]))[0];
    return ok({ reviews: p ? (await tutorShape(db, p)).real_reviews : [] });
  }
  if (parts[1] === "bookings" && parts[2] && !parts[3]) {
    const u = await sessionUser(db, cookieHeader);
    const b = (await db.query("SELECT * FROM bookings WHERE id=$1", [+parts[2]]))[0];
    if (!b || !u || ![b.student_id, b.teacher_id].includes(u.id)) return err("Booking not found", 404);
    const role = u.id === b.student_id ? "student" : (u.role === "admin" ? "admin" : "teacher");
    return ok({ booking: await bookingShape(db, b, role) });
  }
  if (parts[1] === "bookings" && parts[2] && parts[3] === "messages") {
    const u = await sessionUser(db, cookieHeader);
    const b = (await db.query("SELECT * FROM bookings WHERE id=$1", [+parts[2]]))[0];
    if (!b || !u || ![b.student_id, b.teacher_id].includes(u.id)) return err("Booking not found", 404);
    return ok({ messages: await db.query("SELECT * FROM messages WHERE booking_id=$1 ORDER BY id ASC", [b.id]) });
  }
  if (path === "/api/student/saved" || path === "/api/student/proposals" || path === "/api/messages/inbox") {
    const u = await sessionUser(db, cookieHeader);
    if (!u) return err("Login required", 401);
    if (path === "/api/student/saved") {
      if (u.role !== "student") return err("Student login required", 401);
      const rows = await db.query(
        `SELECT tp.* FROM saved_tutors st JOIN teacher_profiles tp ON tp.user_id = st.teacher_id
         WHERE st.student_id=$1 ORDER BY st.id DESC`, [u.id]);
      const tutors = [];
      for (const r of rows) tutors.push(await tutorShape(db, r));
      return ok({ tutors });
    }
    if (path === "/api/student/proposals") {
      if (u.role !== "student") return err("Student login required", 401);
      const rows = await db.query("SELECT * FROM bookings WHERE student_id=$1 AND status='proposed' ORDER BY id DESC", [u.id]);
      const proposals = [];
      for (const b of rows) {
        const shape = await bookingShape(db, b, "student");
        shape.requirement = (await db.query("SELECT what,city,notes,pref_when FROM requirements WHERE id=$1", [b.requirement_id]))[0] || null;
        proposals.push(shape);
      }
      return ok({ proposals });
    }
    const inbox = await db.query(
      `SELECT b.id booking_id, m.body last_message, m.created_at last_at, m.sender_id,
              us.name student_name, ut.name teacher_name,
              (SELECT COUNT(*)::int FROM messages m2 WHERE m2.booking_id=b.id) msg_count
       FROM bookings b
       JOIN messages m ON m.id = (SELECT MAX(m3.id) FROM messages m3 WHERE m3.booking_id=b.id)
       JOIN users us ON us.id=b.student_id JOIN users ut ON ut.id=b.teacher_id
       WHERE b.student_id=$1 OR b.teacher_id=$1 ORDER BY m.id DESC`, [u.id]);
    return ok({ inbox });
  }
  if (path === "/api/blog") {
    const rows = await db.query("SELECT id,slug,title,excerpt,category,created_at FROM blog_posts WHERE published=1 ORDER BY id DESC LIMIT 50");
    return ok({ posts: rows });
  }
  if (parts[1] === "blog" && parts[2]) {
    const p = (await db.query("SELECT * FROM blog_posts WHERE slug=$1 AND published=1", [decodeURIComponent(parts[2])]))[0];
    if (!p) return err("Post not found", 404);
    return ok({ post: p });
  }
  if (parts[1] === "admin") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    return adminGet(db, path);
  }
  return err("API not found", 404);
}

async function adminGet(db, path) {
  if (path === "/api/admin/stats") {
    const one = async q => (await db.query(q))[0].c;
    return ok({
      users: await one("SELECT COUNT(*)::int c FROM users"),
      students: await one("SELECT COUNT(*)::int c FROM users WHERE role='student'"),
      teachers: await one("SELECT COUNT(*)::int c FROM users WHERE role='teacher'"),
      pending_teachers: await one("SELECT COUNT(*)::int c FROM teacher_profiles WHERE status='pending'"),
      open_leads: await one("SELECT COUNT(*)::int c FROM requirements WHERE status='open'"),
      bookings: await one("SELECT COUNT(*)::int c FROM bookings"),
      reviews: await one("SELECT COUNT(*)::int c FROM reviews"),
      contact_messages: await one("SELECT COUNT(*)::int c FROM contact_messages"),
      reports: await one("SELECT COUNT(*)::int c FROM reports WHERE status='open'"),
      email_configured: !!(process.env.SMTP_HOST && process.env.SMTP_USER),
    });
  }
  if (path === "/api/admin/reports") {
    return ok({ reports: await db.query(`SELECT r.*, u1.name reporter_name, u2.name target_name
      FROM reports r LEFT JOIN users u1 ON u1.id=r.reporter_id LEFT JOIN users u2 ON u2.id=r.target_user_id
      ORDER BY r.id DESC LIMIT 200`) });
  }
  if (path === "/api/admin/blog") {
    return ok({ posts: await db.query("SELECT * FROM blog_posts ORDER BY id DESC") });
  }
  if (path === "/api/admin/users") {
    return ok({ users: await db.query("SELECT id,role,name,email,phone,city,status,created_at FROM users ORDER BY id DESC") });
  }
  if (path === "/api/admin/teachers") {
    const rows = await db.query("SELECT * FROM teacher_profiles ORDER BY id DESC");
    const teachers = [];
    for (const r of rows) teachers.push(await tutorShape(db, r, true));
    return ok({ teachers });
  }
  if (path === "/api/admin/requirements") return ok({ requirements: await db.query("SELECT * FROM requirements ORDER BY id DESC") });
  if (path === "/api/admin/bookings") {
    const rows = await db.query("SELECT * FROM bookings ORDER BY id DESC");
    const bookings = [];
    for (const b of rows) bookings.push(await bookingShape(db, b, "admin"));
    return ok({ bookings });
  }
  if (path === "/api/admin/reviews") {
    return ok({ reviews: await db.query(
      `SELECT r.*, us.name student_name, ut.name teacher_name FROM reviews r
       JOIN users us ON us.id=r.student_id JOIN users ut ON ut.id=r.teacher_id ORDER BY r.id DESC`) });
  }
  if (path === "/api/admin/contact") return ok({ messages: await db.query("SELECT * FROM contact_messages ORDER BY id DESC") });
  if (path === "/api/admin/audit") {
    return ok({ audit: await db.query(
      "SELECT a.*, u.name admin_name FROM audit_log a LEFT JOIN users u ON u.id=a.admin_id ORDER BY a.id DESC LIMIT 200") });
  }
  return err("API not found", 404);
}

async function apiPost(db, path, parts, body, cookieHeader) {
  if (path === "/api/auth/register") return register(db, body);
  if (path === "/api/auth/login") return login(db, body);
  if (path === "/api/auth/logout") return ok({ ok: true }, sessionCookie("", 0));
  if (path === "/api/auth/change-password") {
    const u = await sessionUser(db, cookieHeader);
    if (!u) return err("Login required", 401);
    if (!verifyPw(body.current || "", u.pass_hash)) return err("Current password is incorrect");
    if (String(body.password || "").length < 6) return err("New password must be at least 6 characters");
    await db.query("UPDATE users SET pass_hash=$1 WHERE id=$2", [hashPw(body.password), u.id]);
    return ok({ ok: true, message: "Password badal gaya" });
  }
  if (path === "/api/auth/update-profile") {
    const u = await sessionUser(db, cookieHeader);
    if (!u) return err("Login required", 401);
    if (body.avatar && String(body.avatar).length > 500000) return err("Photo is too large (max ~350KB)");
    await db.query("UPDATE users SET name=$1,phone=$2,city=$3,avatar=$4 WHERE id=$5",
      [(body.name || u.name).trim(), (body.phone || u.phone || "").trim(), (body.city || u.city || "").trim(),
       body.avatar !== undefined ? body.avatar : (u.avatar || ""), u.id]);
    return ok({ ok: true, message: "Profile updated" });
  }
  if (path === "/api/contact") {
    const name = String(body.name || "").trim(), email = String(body.email || "").trim(), message = String(body.message || "").trim();
    if (!name || !email || !message) return err("Name, email and message are required");
    await db.query("INSERT INTO contact_messages(name,email,phone,who,message) VALUES($1,$2,$3,$4,$5)",
      [name, email, body.phone || "", body.who || "", message]);
    return ok({ ok: true, message: "Message sent! Our team will reply within 24 hours." });
  }
  if (path === "/api/requirements") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "student") return err("Please log in as a student to post a requirement", 401);
    return createRequirement(db, u, body, true);
  }
  if (path === "/api/bookings") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "student") return err("Please log in as a student to book a demo", 401);
    return createBooking(db, u, body);
  }
  if (path === "/api/reviews") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "student") return err("Student login required", 401);
    const b = (await db.query("SELECT * FROM bookings WHERE id=$1", [+body.booking_id]))[0];
    if (!b || b.student_id !== u.id) return err("Booking not found", 404);
    if (b.status !== "completed") return err("Reviews can only be given after a completed class/demo");
    const rating = parseInt(body.rating, 10) || 0;
    if (rating < 1 || rating > 5) return err("Rating must be between 1 and 5");
    if ((await db.query("SELECT id FROM reviews WHERE booking_id=$1", [b.id]))[0]) return err("A review has already been given for this booking");
    await db.query("INSERT INTO reviews(booking_id,student_id,teacher_id,rating,text) VALUES($1,$2,$3,$4,$5)",
      [b.id, u.id, b.teacher_id, rating, String(body.text || "").trim()]);
    await notify(db, b.teacher_id, "review", "Aapko naya review mila", `Student ne ${rating} star diye: ${body.text || ""}`);
    return ok({ ok: true, message: "Review submitted. Thank you!" });
  }
  if (path === "/api/notifications/mark-read") {
    const u = await sessionUser(db, cookieHeader);
    if (!u) return err("Login required", 401);
    if (body.id) await db.query("UPDATE notifications SET is_read=1 WHERE id=$1 AND user_id=$2", [+body.id, u.id]);
    else await db.query("UPDATE notifications SET is_read=1 WHERE user_id=$1", [u.id]);
    return ok({ ok: true });
  }
  if (parts[1] === "bookings" && parts[2] && parts[3] === "status") return bookingStatus(db, +parts[2], body, cookieHeader);
  if (parts[1] === "bookings" && parts[2] && parts[3] === "reschedule") {
    const u = await sessionUser(db, cookieHeader);
    const b = (await db.query("SELECT * FROM bookings WHERE id=$1", [+parts[2]]))[0];
    if (!b || !u || ![b.student_id, b.teacher_id].includes(u.id)) return err("Booking not found", 404);
    let [date, time] = splitWhen(body.when || "");
    if (body.date) date = body.date;
    if (body.time) time = body.time;
    if (!date) return err("Please select a new date");
    await db.query("UPDATE bookings SET booking_date=$1, booking_time=$2, updated_at=now() WHERE id=$3", [date, time, b.id]);
    await notify(db, u.id === b.student_id ? b.teacher_id : b.student_id, "booking", "Class rescheduled", `New date/time: ${date} ${time}`.trim());
    return ok({ ok: true, message: "Rescheduled" });
  }
  if (parts[1] === "bookings" && parts[2] && parts[3] === "messages") {
    const u = await sessionUser(db, cookieHeader);
    const b = (await db.query("SELECT * FROM bookings WHERE id=$1", [+parts[2]]))[0];
    if (!b || !u || ![b.student_id, b.teacher_id].includes(u.id)) return err("Booking not found", 404);
    // chat is only allowed when booking is active/proposed/accepted/completed? allow but safe
    const freshU = (await db.query("SELECT chat_warnings, chat_banned FROM users WHERE id=$1", [u.id]))[0] || {};
    if (freshU.chat_banned) return err("Your chat access has been blocked. Please contact BIJTO support.", 403);
    const text = String(body.body || "").trim().slice(0, 2000);
    if (!text) return err("Message khali hai");
    const safety = detectUnsafeContact(text);
    if (safety.blocked) {
      const warns = ((freshU.chat_warnings || 0) + 1);
      await db.query("UPDATE users SET chat_warnings=$1, chat_banned=$2 WHERE id=$3", [warns, warns >= 5 ? 1 : 0, u.id]);
      await logAudit(db, null, "chat_blocked", `User #${u.id} (${u.name}) blocked msg on booking #${b.id}: ${safety.reasons.join(",")} | ${text.slice(0,80)}`);
      return err(safeMsgError() + (warns >= 3 ? ` (Warning ${warns}/5)` : ""), 422);
    }
    await db.query("INSERT INTO messages(booking_id,sender_id,body) VALUES($1,$2,$3)", [b.id, u.id, text]);
    await notify(db, u.id === b.student_id ? b.teacher_id : b.student_id, "message", "New message received", text.slice(0, 120), false);
    return ok({ ok: true });
  }
  if (path === "/api/razorpay/order") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "teacher") return err("Teacher login required", 401);
    const keyId = process.env.RAZORPAY_KEY_ID, keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) return err("Online payments are not configured yet. Please contact BIJTO admin to activate the ₹99/month plan.", 503);
    try {
      const res = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Basic " + Buffer.from(keyId + ":" + keySecret).toString("base64") },
        body: JSON.stringify({ amount: 9900, currency: "INR", receipt: "bijto-sub-" + u.id + "-" + Date.now(), notes: { user_id: String(u.id), plan: "monthly_99", credits: "20" } }),
      });
      const order = await res.json().catch(() => ({}));
      if (!res.ok || !order.id) return err("Could not start payment. Please try again in a few minutes.", 502);
      return ok({ order_id: order.id, amount: 9900, currency: "INR", key_id: keyId });
    } catch { return err("Could not start payment. Please try again in a few minutes.", 502); }
  }
  if (path === "/api/razorpay/verify") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "teacher") return err("Teacher login required", 401);
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) return err("Online payments are not configured yet.", 503);
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) return err("Payment details are incomplete.", 400);
    const expected = crypto.createHmac("sha256", keySecret).update(razorpay_order_id + "|" + razorpay_payment_id).digest("hex");
    const expBuf = Buffer.from(expected, "hex"), sigBuf = Buffer.from(String(razorpay_signature), "hex");
    if (expBuf.length !== sigBuf.length || !crypto.timingSafeEqual(expBuf, sigBuf)) return err("Payment verification failed.", 400);
    try {
      const pr = await fetch("https://api.razorpay.com/v1/payments/" + razorpay_payment_id, { headers: { Authorization: "Basic " + Buffer.from((process.env.RAZORPAY_KEY_ID || "") + ":" + keySecret).toString("base64") } });
      const pay = await pr.json().catch(() => ({}));
      if (pr.ok && pay && pay.order_id === razorpay_order_id && pay.status && pay.status !== "captured" && pay.status !== "authorized")
        return err("Payment is not completed yet.", 400);
    } catch { /* signature already verified above */ }
    const cur = currentMonthStr();
    await db.query("UPDATE teacher_profiles SET plan_active=1, plan_name=$1, lead_credits=$2, credits_month=$3 WHERE user_id=$4", ["₹99/month Subscription", MONTHLY_LEAD_CREDITS, cur, u.id]);
    await notify(db, u.id, "plan", "Subscription activated", `Your ₹99/month subscription is active. 20 lead credits added for this month. Payment ID: ${razorpay_payment_id}`, false);
    await logAudit(db, u.id, "razorpay_subscription", `order=${razorpay_order_id} payment=${razorpay_payment_id}`);
    return ok({ ok: true, message: "Payment successful! ₹99/month subscription activated. 20 lead credits added.", lead_credits: MONTHLY_LEAD_CREDITS, plan_name: "₹99/month Subscription", plan_active: true });
  }
  if (parts[1] === "teacher" && parts[2] === "leads" && parts[3] && parts[4] === "unlock") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "teacher") return err("Teacher login required", 401);
    const reqId = +parts[3];
    const req = (await db.query("SELECT * FROM requirements WHERE id=$1 AND status='open'", [reqId]))[0];
    if (!req) return err("Lead not found", 404);
    const prof = await ensureMonthlyCredits(db, u.id);
    if (!prof) return err("Profile not found", 404);
    const already = (await db.query("SELECT id FROM lead_unlocks WHERE teacher_id=$1 AND requirement_id=$2", [u.id, reqId]))[0];
    if (already) return ok({ ok:true, message:"Lead is already unlocked", unlocked:true });
    const credits = Number(prof.lead_credits || 0);
    if (credits < 1) return err("No lead credits left this month. Subscribe to the ₹99/month plan to get 20 leads every month — ask BIJTO admin to activate your plan.", 402);
    await db.query("UPDATE teacher_profiles SET lead_credits = lead_credits - 1 WHERE user_id=$1 AND lead_credits > 0", [u.id]);
    await db.query("INSERT INTO lead_unlocks(teacher_id,requirement_id) VALUES($1,$2) ON CONFLICT DO NOTHING", [u.id, reqId]);
    await logAudit(db, null, "lead_unlock", `Teacher #${u.id} unlocked lead #${reqId}`);
    const left = Math.max(0, credits - 1);
    return ok({ ok:true, message:`Lead unlocked! (${left} credits left)`, unlocked:true, lead_credits:left });
  }
  if (parts[1] === "teacher" && parts[2] === "leads" && parts[3] && parts[4]) return teacherLeadAction(db, +parts[3], parts[4], body, cookieHeader);
  if (parts[1] === "requirements" && parts[2] && parts[3] === "cancel") {
    const u = await sessionUser(db, cookieHeader);
    const r = (await db.query("SELECT * FROM requirements WHERE id=$1", [+parts[2]]))[0];
    if (!u || !r || r.student_id !== u.id) return err("Requirement not found", 404);
    await db.query("UPDATE requirements SET status='cancelled' WHERE id=$1", [r.id]);
    await db.query("UPDATE bookings SET status='declined' WHERE requirement_id=$1 AND status='proposed'", [r.id]);
    return ok({ ok: true, message: "Requirement cancelled" });
  }
  if (path === "/api/student/saved") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "student") return err("Student login required", 401);
    const p = (await db.query("SELECT * FROM teacher_profiles WHERE slug=$1", [body.teacher_slug]))[0];
    if (!p) return err("Tutor not found", 404);
    const existing = (await db.query("SELECT id FROM saved_tutors WHERE student_id=$1 AND teacher_id=$2", [u.id, p.user_id]))[0];
    if (existing) {
      await db.query("DELETE FROM saved_tutors WHERE id=$1", [existing.id]);
      return ok({ ok: true, saved: false, message: "Saved list se hata diya" });
    }
    await db.query("INSERT INTO saved_tutors(student_id,teacher_id) VALUES($1,$2)", [u.id, p.user_id]);
    return ok({ ok: true, saved: true, message: "Tutor saved! Student panel me dekh sakte hain." });
  }
  if (parts[1] === "bookings" && parts[2] && parts[3] === "choose") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "student") return err("Student login required", 401);
    const b = (await db.query("SELECT * FROM bookings WHERE id=$1", [+parts[2]]))[0];
    if (!b || b.student_id !== u.id) return err("Booking not found", 404);
    if (b.status !== "proposed") return err("This proposal is no longer available");
    if (body.action === "accept") {
      await db.query("UPDATE bookings SET status='accepted', updated_at=now() WHERE id=$1", [b.id]);
      if (b.requirement_id) {
        await db.query("UPDATE requirements SET status='matched' WHERE id=$1", [b.requirement_id]);
        const others = await db.query("SELECT * FROM bookings WHERE requirement_id=$1 AND id!=$2 AND status='proposed'", [b.requirement_id, b.id]);
        for (const o of others) {
          await db.query("UPDATE bookings SET status='declined' WHERE id=$1", [o.id]);
          await notify(db, o.teacher_id, "booking", "Proposal not accepted", "The student chose another tutor.");
        }
      }
      await notify(db, b.teacher_id, "booking", "Your proposal was accepted!", `The student chose you (booking #${b.id}). Please connect via chat.`);
      return ok({ ok: true, message: "Proposal accepted! Chat with the tutor." });
    }
    if (body.action === "decline") {
      await db.query("UPDATE bookings SET status='declined' WHERE id=$1", [b.id]);
      await notify(db, b.teacher_id, "booking", "Proposal decline hui", `The student declined your proposal (booking #${b.id}).`);
      return ok({ ok: true, message: "Proposal declined" });
    }
    return err("Invalid action");
  }
  if (path === "/api/teacher/profile") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "teacher") return err("Teacher login required", 401);
    const p = (await db.query("SELECT * FROM teacher_profiles WHERE user_id=$1", [u.id]))[0];
    if (!p) return err("Profile not found", 404);
    const exp = body.exp !== undefined && String(body.exp).trim() !== "" ? (parseInt(body.exp, 10) || 0) : p.exp;
    const fee = body.fee ? (parseInt(body.fee, 10) || p.fee) : p.fee;
    let modeS = p.mode;
    if (Array.isArray(body.mode)) modeS = body.mode.join(",");
    else if (body.mode) modeS = (MODE_MAP[body.mode] || [body.mode]).join(",");
    const demo = body.demo === undefined ? p.demo : ([true, 1, "1", "on"].includes(body.demo) ? 1 : 0);
    await db.query(
      `UPDATE teacher_profiles SET category=$1,subjects=$2,qual=$3,exp=$4,fee=$5,mode=$6,locality=$7,
       about=$8,highlights=$9,demo=$10 WHERE user_id=$11`,
      [body.category || p.category, body.subjects || p.subjects,
       body.qual !== undefined ? body.qual : p.qual, exp, fee, modeS,
       body.locality !== undefined ? body.locality : p.locality,
       body.about !== undefined ? body.about : p.about,
       body.highlights !== undefined ? body.highlights : p.highlights, demo, u.id]);
    for (const [col, val] of [["boards", body.boards], ["subs", body.classes], ["img", body.img],
                             ["id_doc", body.id_doc], ["qual_doc", body.qual_doc], ["video_intro", body.video_intro], ["availability", body.availability]]) {
      if (val !== undefined && val !== null) {
        if (String(val).length > 500000) return err("File is too large (max ~350KB)");
        if (String(val) !== "") await db.query(`UPDATE teacher_profiles SET ${col}=$1 WHERE user_id=$2`, [val, u.id]);
      }
    }
    if (body.name || body.phone || body.city)
      await db.query("UPDATE users SET name=$1,phone=$2,city=$3 WHERE id=$4",
        [body.name || u.name, body.phone || u.phone, body.city || u.city, u.id]);
    return ok({ ok: true, message: "Profile updated" });
  }
  if (parts[1] === "admin" && parts[2] === "teachers" && parts[4] === "status") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    if (!["approved", "rejected", "pending"].includes(body.status)) return err("Galat status");
    const p = (await db.query("SELECT * FROM teacher_profiles WHERE id=$1", [+parts[3]]))[0];
    if (!p) return err("Teacher profile not found", 404);
    await db.query("UPDATE teacher_profiles SET status=$1 WHERE id=$2", [body.status, p.id]);
    if (body.status === "approved")
      await notify(db, p.user_id, "profile", "Your profile is now live!", "Admin has approved your tutor profile. You will now appear in search.");
    await logAudit(db, u.id, "teacher_status", `Profile #${p.id} -> ${body.status}`);
    return ok({ ok: true, message: `Teacher status: ${body.status}` });
  }
  if (parts[1] === "admin" && parts[2] === "users" && parts[4] === "update") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    await db.query("UPDATE users SET name=$1,phone=$2,city=$3 WHERE id=$4",
      [String(body.name || "").trim(), String(body.phone || "").trim(), String(body.city || "").trim(), +parts[3]]);
    await logAudit(db, u.id, "user_update", `User #${parts[3]}: ${body.name || ""}`);
    return ok({ ok: true, message: "User updated" });
  }
  if (parts[1] === "admin" && parts[2] === "users" && parts[4] === "password") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    if (String(body.password || "").length < 6) return err("Password kam se kam 6 characters");
    await db.query("UPDATE users SET pass_hash=$1 WHERE id=$2", [hashPw(body.password), +parts[3]]);
    await logAudit(db, u.id, "user_password_reset", `User #${parts[3]}`);
    return ok({ ok: true, message: "Password reset successful" });
  }
  if (parts[1] === "admin" && parts[2] === "bookings" && parts[4] === "cancel") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    const b = (await db.query("SELECT * FROM bookings WHERE id=$1", [+parts[3]]))[0];
    if (!b) return err("Booking not found", 404);
    await db.query("UPDATE bookings SET status='cancelled', updated_at=now() WHERE id=$1", [b.id]);
    await notify(db, b.student_id, "booking", "Booking cancelled by admin", `Booking #${b.id} was cancelled.`);
    await notify(db, b.teacher_id, "booking", "Booking cancelled by admin", `Booking #${b.id} was cancelled.`);
    await logAudit(db, u.id, "booking_cancel", `Booking #${b.id}`);
    return ok({ ok: true, message: "Booking cancelled" });
  }
  if (parts[1] === "admin" && parts[2] === "contact" && parts[4] === "status") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    await db.query("UPDATE contact_messages SET status=$1 WHERE id=$2", [body.status || "replied", +parts[3]]);
    await logAudit(db, u.id, "contact_status", `Message #${parts[3]} -> ${body.status}`);
    return ok({ ok: true });
  }
  if (parts[1] === "admin" && parts[2] === "users" && parts[4] === "status") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    if (!["active", "disabled"].includes(body.status)) return err("Galat status");
    await db.query("UPDATE users SET status=$1 WHERE id=$2", [body.status, +parts[3]]);
    await logAudit(db, u.id, "user_status", `User #${parts[3]} -> ${body.status}`);
    return ok({ ok: true });
  }
  if (parts[1] === "admin" && parts[2] === "reviews" && parts[4] === "delete") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    await db.query("DELETE FROM reviews WHERE id=$1", [+parts[3]]);
    await logAudit(db, u.id, "review_delete", `Review #${parts[3]}`);
    return ok({ ok: true });
  }
  if (parts[1] === "admin" && parts[2] === "teachers" && parts[4] === "credits") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    const credits = body.credits === undefined ? MONTHLY_LEAD_CREDITS : Math.max(0, parseInt(body.credits,10)||0);
    const plan = String(body.plan_name || "₹99/month Subscription");
    await db.query("UPDATE teacher_profiles SET lead_credits=$1, plan_name=$2, plan_active=1, credits_month=$3 WHERE id=$4", [credits, plan, currentMonthStr(), +parts[3]]);
    const p = (await db.query("SELECT user_id FROM teacher_profiles WHERE id=$1", [+parts[3]]))[0];
    if (p) await notify(db, p.user_id, "plan", "Your plan/credits were updated", `Plan: ${plan}, Lead credits: ${credits}. You can now unlock leads.`, false);
    await logAudit(db, u.id, "teacher_credits", `Profile #${parts[3]} credits=${credits} plan=${plan}`);
    return ok({ ok:true, message:`Credits updated (${credits})` });
  }
  if (parts[1] === "admin" && parts[2] === "reports" && parts[4] === "status") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    await db.query("UPDATE reports SET status=$1 WHERE id=$2", [body.status || "closed", +parts[3]]);
    await logAudit(db, u.id, "report_status", `Report #${parts[3]} -> ${body.status}`);
    return ok({ ok:true });
  }
  if (path === "/api/admin/blog") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    const title = String(body.title||"").trim(); const slug = slugify(body.slug || title);
    if (!title || !slug) return err("Title is required");
    const ex = (await db.query("SELECT id FROM blog_posts WHERE slug=$1", [slug]))[0];
    if (ex) {
      await db.query("UPDATE blog_posts SET title=$1,excerpt=$2,body=$3,category=$4,published=$5,updated_at=now() WHERE id=$6",
        [title, body.excerpt||"", body.body||"", body.category||"Guide", body.published?1:0, ex.id]);
      return ok({ ok:true, id: ex.id, message:"Blog post updated" });
    }
    const row = (await db.query("INSERT INTO blog_posts(slug,title,excerpt,body,category,published) VALUES($1,$2,$3,$4,$5,$6) RETURNING id",
      [slug, title, body.excerpt||"", body.body||"", body.category||"Guide", body.published===false?0:1]))[0];
    await logAudit(db, u.id, "blog_create", `Blog #${row.id} ${slug}`);
    return ok({ ok:true, id: row.id, message:"Blog post published" });
  }
  if (parts[1] === "admin" && parts[2] === "blog" && parts[4] === "delete") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    await db.query("DELETE FROM blog_posts WHERE id=$1", [+parts[3]]);
    await logAudit(db, u.id, "blog_delete", `Blog #${parts[3]}`);
    return ok({ ok:true });
  }
  if (path === "/api/report") {
    const u = await sessionUser(db, cookieHeader);
    if (!u) return err("Login required", 401);
    const reason = String(body.reason||"").trim();
    if (!reason) return err("Reason is required");
    await db.query("INSERT INTO reports(reporter_id,target_user_id,booking_id,reason,details) VALUES($1,$2,$3,$4,$5)",
      [u.id, body.target_user_id||null, body.booking_id||null, reason, String(body.details||"").slice(0,1000)]);
    const admins = await db.query("SELECT id FROM users WHERE role='admin'");
    for (const a of admins) await notify(db, a.id, "report", "New report received", `${u.name} reported: ${reason}`, false);
    return ok({ ok:true, message:"Report submitted. The BIJTO team will review it." });
  }
  if (path === "/api/auth/forgot-password") {
    const email = String(body.email||"").trim().toLowerCase();
    const u = (await db.query("SELECT * FROM users WHERE email=$1", [email]))[0];
    if (u) {
      const token = crypto.randomBytes(24).toString("hex");
      await db.query("INSERT INTO password_resets(token,user_id,expires_at) VALUES($1,$2,now() + interval '1 hour')", [token, u.id]);
      const base = process.env.NEXT_PUBLIC_BASE_URL || (process.env.VERCEL_URL ? "https://"+process.env.VERCEL_URL : "http://localhost:8000");
      const link = base + "/reset-password?token=" + token;
      const sent = await tryEmail(u.email, "BIJTO password reset", `Password reset link (valid for 1 hour):\n${link}\n\nIf you did not request this, please ignore it.`);
      if (!sent) {
        // no SMTP - still store token; show generic message but also return token hint for local/dev
        return ok({ ok:true, message:"Reset link generated. Email is not configured, so please ask an admin to reset your password or configure SMTP.", dev_token: process.env.NODE_ENV !== "production" ? token : undefined });
      }
    }
    return ok({ ok:true, message:"Agar email registered hai to reset link bhej diya gaya hai." });
  }
  if (path === "/api/auth/reset-password") {
    const token = String(body.token||"").trim();
    const pw = String(body.password||"");
    if (!token || pw.length < 6) return err("Token and new password (min 6 chars) are required");
    const row = (await db.query("SELECT * FROM password_resets WHERE token=$1 AND used=0 AND expires_at > now()", [token]))[0];
    if (!row) return err("Reset link is invalid or expired", 400);
    await db.query("UPDATE users SET pass_hash=$1 WHERE id=$2", [hashPw(pw), row.user_id]);
    await db.query("UPDATE password_resets SET used=1 WHERE token=$1", [token]);
    return ok({ ok:true, message:"Password reset successful. Please log in now." });
  }
  return err("API not found", 404);
}

async function logAudit(db, adminId, action, details) {
  await db.query("INSERT INTO audit_log(admin_id,action,details) VALUES($1,$2,$3)",
    [adminId, action, details || ""]);
}

async function register(db, body) {
  const role = body.role;
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = body.password || "";
  const phone = String(body.phone || "").trim();
  const city = String(body.city || "").trim();
  if (!["student", "teacher"].includes(role)) return err("Role must be student or teacher");
  if (!name || !email.includes("@")) return err("Name and a valid email are required");
  if (String(password).length < 6) return err("Password must be at least 6 characters");
  if ((await db.query("SELECT id FROM users WHERE email=$1", [email]))[0])
    return err("An account with this email already exists. Please log in.");
  const u = (await db.query(
    "INSERT INTO users(role,name,email,pass_hash,phone,city) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",
    [role, name, email, hashPw(password), phone, city]))[0];
  let msg = "Account created!";
  if (role === "teacher") {
    const catName = body.category || "";
    let cat = CAT_MAP[catName] || body.category_id || "academic";
    if (!Object.values(CAT_MAP).includes(cat)) cat = "academic";
    const subjects = body.subjects || catName || "General";
    const classes = body.classes || "";
    const boards = body.boards || "";
    let exp = EXP_MAP[String(body.exp)];
    if (exp === undefined) exp = parseInt(body.exp, 10) || 0;
    const modeS = (MODE_MAP[body.mode] || [body.mode || "Online"]).join(",");
    const fee = parseInt(body.fee, 10) || 500;
    const slug = `${slugify(name)}-${u.id}`;
    await db.query(
      `INSERT INTO teacher_profiles(user_id,slug,category,subjects,subs,boards,qual,exp,fee,mode,locality,about,highlights,demo,status,lead_credits,plan_name,plan_active,credits_month)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,1,'pending',20,'Free Trial',0,$14)`,
      [u.id, slug, cat, subjects, classes, boards, body.qual || "", exp, fee, modeS,
       body.locality || "", body.about || "", body.highlights || "", currentMonthStr()]);
    const admins = await db.query("SELECT id FROM users WHERE role='admin'");
    for (const a of admins) await notify(db, a.id, "teacher_pending", "New tutor signup (pending approval)", `${name} has created a tutor account. Please approve from the Admin panel.`);
    msg = "Tutor account created! Your profile will go live after admin approval.";
  } else if (String(body.what || "").trim()) {
    await createRequirement(db, u, body, false);
    msg = "Account created and your requirement has been posted!";
  }
  const cookie = await newSession(db, u.id);
  return ok({ ok: true, message: msg, user: publicUser(u) }, cookie);
}

async function login(db, body) {
  const email = String(body.email || "").trim().toLowerCase();
  const u = (await db.query("SELECT * FROM users WHERE email=$1", [email]))[0];
  if (!u || !verifyPw(body.password || "", u.pass_hash)) return err("Incorrect email or password", 401);
  if (u.status !== "active") return err("This account is disabled. Please contact admin.", 403);
  return ok({ ok: true, user: publicUser(u) }, await newSession(db, u.id));
}

async function createRequirement(db, u, body, notifyTeachers) {
  const what = String(body.what || "").trim();
  if (!what) return err("What to learn (subject) is required");
  const row = (await db.query(
    `INSERT INTO requirements(student_id,name,phone,email,city,mode,what,budget,notes,pref_when)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [u.id, body.name || u.name, body.phone || u.phone || "", body.email || u.email || "",
     body.city || u.city || "", body.mode || "Any", what, body.budget || "", body.notes || "", body.pref_when || ""]))[0];
  if (notifyTeachers) {
    // auto-match: notify same-city teachers first; fallback to all approved
    const city = String(body.city || u.city || "").trim().toLowerCase();
    let teachers = [];
    if (city) teachers = await db.query("SELECT tp.user_id FROM teacher_profiles tp JOIN users uu ON uu.id=tp.user_id WHERE tp.status='approved' AND lower(uu.city)=$1", [city]);
    if (!teachers.length) teachers = await db.query("SELECT user_id FROM teacher_profiles WHERE status='approved'");
    for (const t of teachers)
      await notify(db, t.user_id, "lead", "New student requirement received", `${what} — ${body.city || u.city || ""}. Unlock it in the Teacher panel to see details.`);
    // admin visibility
    const admins = await db.query("SELECT id FROM users WHERE role='admin'");
    for (const a of admins) await notify(db, a.id, "lead", "New student requirement", `${u.name}: ${what} (${body.city||u.city||""})`, false);
    return ok({ ok: true, id: row.id, message: "Requirement posted! Matching tutors ko notify kar diya gaya hai." });
  }
  return row.id;
}

async function createBooking(db, u, body) {
  let p = null;
  if (body.teacher_slug) p = (await db.query("SELECT * FROM teacher_profiles WHERE slug=$1 AND status='approved'", [body.teacher_slug]))[0];
  if (!p && body.teacher_id) p = (await db.query("SELECT * FROM teacher_profiles WHERE user_id=$1 AND status='approved'", [+body.teacher_id]))[0];
  if (!p) return err("Tutor not found or not approved", 404);
  let [date, time] = splitWhen(body.when || "");
  if (body.date) date = body.date;
  if (body.time) time = body.time;
  const tuser = (await db.query("SELECT name FROM users WHERE id=$1", [p.user_id]))[0];
  const subject = body.subject || splitList(p.subjects)[0] || "Demo class";
  const meeting_code = "bijto-class-pending-" + crypto.randomBytes(4).toString("hex");
  const row = (await db.query(
    `INSERT INTO bookings(student_id,teacher_id,subject,booking_date,booking_time,mode,note,status,meeting_code)
     VALUES($1,$2,$3,$4,$5,$6,$7,'pending',$8) RETURNING id`,
    [u.id, p.user_id, subject, date || "", time || "", body.mode || "", body.note || "Free demo class request", meeting_code]))[0];
  // set proper deterministic meeting code
  await db.query("UPDATE bookings SET meeting_code=$1 WHERE id=$2", [meetingCodeFor(row.id), row.id]);
  // notify teacher (no student phone shared)
  await notify(db, p.user_id, "booking", "New demo booking request received",
    `A student has sent you a demo request. Subject: ${subject}. Date: ${date || "-"} ${time || ""}. Please accept/reject in the Teacher panel. (Student contact is managed through BIJTO)`);
  // notify admins/company
  const admins = await db.query("SELECT id FROM users WHERE role='admin'");
  for (const a of admins) await notify(db, a.id, "booking", "New demo booking request (admin)", `${u.name} (${u.phone||u.email}) sent a demo request to ${tuser ? tuser.name : "tutor"}. Booking #${row.id}.`, false);
  return ok({ ok: true, id: row.id, message: `Demo request bhej di gayi! BIJTO team/tutor confirm karega. Booking #${row.id}` });
}

async function teacherLeadAction(db, reqId, action, body, cookieHeader) {
  const u = await sessionUser(db, cookieHeader);
  if (!u || u.role !== "teacher") return err("Teacher login required", 401);
  const req = (await db.query("SELECT * FROM requirements WHERE id=$1", [reqId]))[0];
  if (!req || req.status !== "open") return err("This lead is no longer available", 404);
  if (action === "pass") {
    await db.query("INSERT INTO lead_passes(requirement_id,teacher_id) VALUES($1,$2) ON CONFLICT DO NOTHING", [reqId, u.id]);
    return ok({ ok: true, message: "Lead passed. No charge." });
  }
  if (action === "accept") {
    const unlocked = (await db.query("SELECT id FROM lead_unlocks WHERE teacher_id=$1 AND requirement_id=$2", [u.id, reqId]))[0];
    if (!unlocked) {
      const prof = await ensureMonthlyCredits(db, u.id);
      const credits = Number(prof?.lead_credits || 0);
      if (credits < 1) return err("Unlock the lead first. No lead credits left this month — subscribe to the ₹99/month plan (20 leads/month) via BIJTO admin activation.", 402);
      await db.query("UPDATE teacher_profiles SET lead_credits = lead_credits - 1 WHERE user_id=$1 AND lead_credits > 0", [u.id]);
      await db.query("INSERT INTO lead_unlocks(teacher_id,requirement_id) VALUES($1,$2) ON CONFLICT DO NOTHING", [u.id, reqId]);
    }
    let [date, time] = splitWhen(body.when || req.pref_when || "");
    if (body.date) date = body.date;
    if (body.time) time = body.time;
    const existing = (await db.query(
      "SELECT id FROM bookings WHERE teacher_id=$1 AND requirement_id=$2 AND status IN ('proposed','accepted')",
      [u.id, reqId]))[0];
    if (existing) return err("You have already sent a proposal for this requirement");
    const row = (await db.query(
      `INSERT INTO bookings(student_id,teacher_id,requirement_id,subject,booking_date,booking_time,mode,note,status)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,'proposed') RETURNING id`,
      [req.student_id, u.id, req.id, req.what, date || "", time || "", req.mode || "",
       req.notes || "Tutor proposal"]))[0];
    await notify(db, req.student_id, "booking", "A tutor sent a proposal for your requirement",
      `${u.name} has sent a proposal for '${req.what}'. Please accept or decline it in the Student dashboard.`);
    const admins = await db.query("SELECT id FROM users WHERE role='admin'");
    for (const a of admins) await notify(db, a.id, "lead", "Tutor sent a proposal on a lead", `${u.name} sent a proposal on requirement #${req.id} (${req.what}).`, false);
    return ok({ ok: true, id: row.id, message: "Proposal sent! The booking will be confirmed once the student accepts." });
  }
  return err("Invalid action", 400);
}

async function bookingStatus(db, id, body, cookieHeader) {
  const u = await sessionUser(db, cookieHeader);
  if (!u) return err("Login required", 401);
  const b = (await db.query("SELECT * FROM bookings WHERE id=$1", [id]))[0];
  if (!b || ![b.student_id, b.teacher_id].includes(u.id)) return err("Booking not found", 404);
  const target = body.status;
  let allowed = [];
  if (u.role === "teacher") allowed = [["pending", "accepted"], ["pending", "rejected"], ["accepted", "completed"], ["accepted", "cancelled"], ["pending", "cancelled"], ["proposed", "cancelled"]];
  else if (u.role === "student") allowed = [["accepted", "completed"], ["pending", "cancelled"], ["accepted", "cancelled"]];
  if (!allowed.some(([from, to]) => from === b.status && to === target))
    return err(`Status cannot be changed from '${b.status}' to '${target}'`);
  await db.query("UPDATE bookings SET status=$1, updated_at=now() WHERE id=$2", [target, b.id]);
  await notify(db, u.id === b.student_id ? b.teacher_id : b.student_id, "booking", "Booking update", `Booking #${b.id} status changed to '${target}'.`);
  return ok({ ok: true, message: `Booking updated to ${target}` });
}
