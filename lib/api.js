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
    ...(withDocs ? { id_doc: p.id_doc || "", qual_doc: p.qual_doc || "" } : {}),
    real_reviews: revs.map(r => ({ rating: r.rating, text: r.text, student_name: r.student_name, created_at: r.created_at })),
  };
}

async function bookingShape(db, b) {
  const s = (await db.query("SELECT name,phone,email FROM users WHERE id=$1", [b.student_id]))[0] || {};
  const t = (await db.query("SELECT name,phone,email FROM users WHERE id=$1", [b.teacher_id]))[0] || {};
  const p = (await db.query("SELECT slug,category,subjects FROM teacher_profiles WHERE user_id=$1", [b.teacher_id]))[0];
  const hasReview = (await db.query("SELECT id FROM reviews WHERE booking_id=$1", [b.id]))[0];
  return {
    id: b.id, student_id: b.student_id, teacher_id: b.teacher_id, requirement_id: b.requirement_id,
    subject: b.subject, date: b.booking_date, time: b.booking_time, mode: b.mode, note: b.note,
    status: b.status, created_at: b.created_at,
    student_name: s.name || "", student_phone: s.phone || "", teacher_name: t.name || "",
    teacher_phone: t.phone || "", teacher_slug: p ? p.slug : "", category: p ? p.category : "",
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
    for (const r of rows) out.push(await tutorShape(db, r));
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
    return ok({ tutor: await tutorShape(db, p) });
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
    for (const b of rows) bookings.push(await bookingShape(db, b));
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
    const rows = await db.query(
      `SELECT * FROM requirements WHERE status='open' AND student_id != $1
       AND id NOT IN (SELECT requirement_id FROM lead_passes WHERE teacher_id=$2) ORDER BY id DESC`, [u.id, u.id]);
    return ok({ leads: rows.map(r => ({ ...r, same_city: !!(u.city && r.city && u.city.toLowerCase() === r.city.toLowerCase()) })) });
  }
  if (path === "/api/teacher/bookings") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "teacher") return err("Teacher login required", 401);
    const rows = await db.query("SELECT * FROM bookings WHERE teacher_id=$1 ORDER BY id DESC", [u.id]);
    const bookings = [];
    for (const b of rows) bookings.push(await bookingShape(db, b));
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
    return ok({ booking: await bookingShape(db, b) });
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
        const shape = await bookingShape(db, b);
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
      email_configured: !!(process.env.SMTP_HOST && process.env.SMTP_USER),
    });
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
    for (const b of rows) bookings.push(await bookingShape(db, b));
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
    if (!verifyPw(body.current || "", u.pass_hash)) return err("Current password galat hai");
    if (String(body.password || "").length < 6) return err("Naya password kam se kam 6 characters ka hona chahiye");
    await db.query("UPDATE users SET pass_hash=$1 WHERE id=$2", [hashPw(body.password), u.id]);
    return ok({ ok: true, message: "Password badal gaya" });
  }
  if (path === "/api/auth/update-profile") {
    const u = await sessionUser(db, cookieHeader);
    if (!u) return err("Login required", 401);
    if (body.avatar && String(body.avatar).length > 500000) return err("Photo bahut badi hai (max ~350KB)");
    await db.query("UPDATE users SET name=$1,phone=$2,city=$3,avatar=$4 WHERE id=$5",
      [(body.name || u.name).trim(), (body.phone || u.phone || "").trim(), (body.city || u.city || "").trim(),
       body.avatar !== undefined ? body.avatar : (u.avatar || ""), u.id]);
    return ok({ ok: true, message: "Profile update ho gaya" });
  }
  if (path === "/api/contact") {
    const name = String(body.name || "").trim(), email = String(body.email || "").trim(), message = String(body.message || "").trim();
    if (!name || !email || !message) return err("Name, email aur message zaroori hain");
    await db.query("INSERT INTO contact_messages(name,email,phone,who,message) VALUES($1,$2,$3,$4,$5)",
      [name, email, body.phone || "", body.who || "", message]);
    return ok({ ok: true, message: "Message sent! Our team will reply within 24 hours." });
  }
  if (path === "/api/requirements") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "student") return err("Requirement post karne ke liye student login karein", 401);
    return createRequirement(db, u, body, true);
  }
  if (path === "/api/bookings") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "student") return err("Demo book karne ke liye student login karein", 401);
    return createBooking(db, u, body);
  }
  if (path === "/api/reviews") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "student") return err("Student login required", 401);
    const b = (await db.query("SELECT * FROM bookings WHERE id=$1", [+body.booking_id]))[0];
    if (!b || b.student_id !== u.id) return err("Booking nahi mili", 404);
    if (b.status !== "completed") return err("Review sirf completed class/demo ke baad diya ja sakta hai");
    const rating = parseInt(body.rating, 10) || 0;
    if (rating < 1 || rating > 5) return err("Rating 1 se 5 ke beech honi chahiye");
    if ((await db.query("SELECT id FROM reviews WHERE booking_id=$1", [b.id]))[0]) return err("Is booking par review pehle hi diya ja chuka hai");
    await db.query("INSERT INTO reviews(booking_id,student_id,teacher_id,rating,text) VALUES($1,$2,$3,$4,$5)",
      [b.id, u.id, b.teacher_id, rating, String(body.text || "").trim()]);
    await notify(db, b.teacher_id, "review", "Aapko naya review mila", `Student ne ${rating} star diye: ${body.text || ""}`);
    return ok({ ok: true, message: "Review submit ho gaya. Dhanyavaad!" });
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
    if (!b || !u || ![b.student_id, b.teacher_id].includes(u.id)) return err("Booking nahi mili", 404);
    let [date, time] = splitWhen(body.when || "");
    if (body.date) date = body.date;
    if (body.time) time = body.time;
    if (!date) return err("Nayi date chunein");
    await db.query("UPDATE bookings SET booking_date=$1, booking_time=$2, updated_at=now() WHERE id=$3", [date, time, b.id]);
    await notify(db, u.id === b.student_id ? b.teacher_id : b.student_id, "booking", "Class reschedule hui", `Nayi date/time: ${date} ${time}`.trim());
    return ok({ ok: true, message: "Reschedule ho gaya" });
  }
  if (parts[1] === "bookings" && parts[2] && parts[3] === "messages") {
    const u = await sessionUser(db, cookieHeader);
    const b = (await db.query("SELECT * FROM bookings WHERE id=$1", [+parts[2]]))[0];
    if (!b || !u || ![b.student_id, b.teacher_id].includes(u.id)) return err("Booking nahi mili", 404);
    const text = String(body.body || "").trim().slice(0, 2000);
    if (!text) return err("Message khali hai");
    await db.query("INSERT INTO messages(booking_id,sender_id,body) VALUES($1,$2,$3)", [b.id, u.id, text]);
    await notify(db, u.id === b.student_id ? b.teacher_id : b.student_id, "message", "Naya message mila", text.slice(0, 120), false);
    return ok({ ok: true });
  }
  if (parts[1] === "teacher" && parts[2] === "leads" && parts[3] && parts[4]) return teacherLeadAction(db, +parts[3], parts[4], body, cookieHeader);
  if (parts[1] === "requirements" && parts[2] && parts[3] === "cancel") {
    const u = await sessionUser(db, cookieHeader);
    const r = (await db.query("SELECT * FROM requirements WHERE id=$1", [+parts[2]]))[0];
    if (!u || !r || r.student_id !== u.id) return err("Requirement nahi mili", 404);
    await db.query("UPDATE requirements SET status='cancelled' WHERE id=$1", [r.id]);
    await db.query("UPDATE bookings SET status='declined' WHERE requirement_id=$1 AND status='proposed'", [r.id]);
    return ok({ ok: true, message: "Requirement cancel ho gayi" });
  }
  if (path === "/api/student/saved") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "student") return err("Student login required", 401);
    const p = (await db.query("SELECT * FROM teacher_profiles WHERE slug=$1", [body.teacher_slug]))[0];
    if (!p) return err("Tutor nahi mila", 404);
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
    if (!b || b.student_id !== u.id) return err("Booking nahi mili", 404);
    if (b.status !== "proposed") return err("Ye proposal ab available nahi hai");
    if (body.action === "accept") {
      await db.query("UPDATE bookings SET status='accepted', updated_at=now() WHERE id=$1", [b.id]);
      if (b.requirement_id) {
        await db.query("UPDATE requirements SET status='matched' WHERE id=$1", [b.requirement_id]);
        const others = await db.query("SELECT * FROM bookings WHERE requirement_id=$1 AND id!=$2 AND status='proposed'", [b.requirement_id, b.id]);
        for (const o of others) {
          await db.query("UPDATE bookings SET status='declined' WHERE id=$1", [o.id]);
          await notify(db, o.teacher_id, "booking", "Proposal accept nahi hui", "Student ne kisi aur tutor ko choose kiya.");
        }
      }
      await notify(db, b.teacher_id, "booking", "Aapka proposal accept ho gaya!", `Student ne aapko choose kiya (booking #${b.id}). Chat se sampark karein.`);
      return ok({ ok: true, message: "Proposal accept ho gaya! Tutor se chat karein." });
    }
    if (body.action === "decline") {
      await db.query("UPDATE bookings SET status='declined' WHERE id=$1", [b.id]);
      await notify(db, b.teacher_id, "booking", "Proposal decline hui", `Student ne aapka proposal decline kiya (booking #${b.id}).`);
      return ok({ ok: true, message: "Proposal decline ho gaya" });
    }
    return err("Galat action");
  }
  if (path === "/api/teacher/profile") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "teacher") return err("Teacher login required", 401);
    const p = (await db.query("SELECT * FROM teacher_profiles WHERE user_id=$1", [u.id]))[0];
    if (!p) return err("Profile nahi mila", 404);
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
                             ["id_doc", body.id_doc], ["qual_doc", body.qual_doc]]) {
      if (val !== undefined && val !== null) {
        if (String(val).length > 500000) return err("File bahut badi hai (max ~350KB)");
        if (String(val) !== "") await db.query(`UPDATE teacher_profiles SET ${col}=$1 WHERE user_id=$2`, [val, u.id]);
      }
    }
    if (body.name || body.phone || body.city)
      await db.query("UPDATE users SET name=$1,phone=$2,city=$3 WHERE id=$4",
        [body.name || u.name, body.phone || u.phone, body.city || u.city, u.id]);
    return ok({ ok: true, message: "Profile update ho gaya" });
  }
  if (parts[1] === "admin" && parts[2] === "teachers" && parts[4] === "status") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    if (!["approved", "rejected", "pending"].includes(body.status)) return err("Galat status");
    const p = (await db.query("SELECT * FROM teacher_profiles WHERE id=$1", [+parts[3]]))[0];
    if (!p) return err("Teacher profile nahi mila", 404);
    await db.query("UPDATE teacher_profiles SET status=$1 WHERE id=$2", [body.status, p.id]);
    if (body.status === "approved")
      await notify(db, p.user_id, "profile", "Aapka profile live ho gaya!", "Admin ne aapka tutor profile approve kar diya hai. Ab aap search me dikhenge.");
    await logAudit(db, u.id, "teacher_status", `Profile #${p.id} -> ${body.status}`);
    return ok({ ok: true, message: `Teacher status: ${body.status}` });
  }
  if (parts[1] === "admin" && parts[2] === "users" && parts[4] === "update") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    await db.query("UPDATE users SET name=$1,phone=$2,city=$3 WHERE id=$4",
      [String(body.name || "").trim(), String(body.phone || "").trim(), String(body.city || "").trim(), +parts[3]]);
    await logAudit(db, u.id, "user_update", `User #${parts[3]}: ${body.name || ""}`);
    return ok({ ok: true, message: "User update ho gaya" });
  }
  if (parts[1] === "admin" && parts[2] === "users" && parts[4] === "password") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    if (String(body.password || "").length < 6) return err("Password kam se kam 6 characters");
    await db.query("UPDATE users SET pass_hash=$1 WHERE id=$2", [hashPw(body.password), +parts[3]]);
    await logAudit(db, u.id, "user_password_reset", `User #${parts[3]}`);
    return ok({ ok: true, message: "Password reset ho gaya" });
  }
  if (parts[1] === "admin" && parts[2] === "bookings" && parts[4] === "cancel") {
    const u = await sessionUser(db, cookieHeader);
    if (!u || u.role !== "admin") return err("Admin login required", 401);
    const b = (await db.query("SELECT * FROM bookings WHERE id=$1", [+parts[3]]))[0];
    if (!b) return err("Booking nahi mili", 404);
    await db.query("UPDATE bookings SET status='cancelled', updated_at=now() WHERE id=$1", [b.id]);
    await notify(db, b.student_id, "booking", "Booking admin ne cancel ki", `Booking #${b.id} cancel ho gayi.`);
    await notify(db, b.teacher_id, "booking", "Booking admin ne cancel ki", `Booking #${b.id} cancel ho gayi.`);
    await logAudit(db, u.id, "booking_cancel", `Booking #${b.id}`);
    return ok({ ok: true, message: "Booking cancel ho gayi" });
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
  if (!["student", "teacher"].includes(role)) return err("Role student ya teacher hona chahiye");
  if (!name || !email.includes("@")) return err("Naam aur sahi email zaroori hain");
  if (String(password).length < 6) return err("Password kam se kam 6 characters ka rakhein");
  if ((await db.query("SELECT id FROM users WHERE email=$1", [email]))[0])
    return err("Is email se account pehle se bana hai. Login karein.");
  const u = (await db.query(
    "INSERT INTO users(role,name,email,pass_hash,phone,city) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",
    [role, name, email, hashPw(password), phone, city]))[0];
  let msg = "Account ban gaya!";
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
      `INSERT INTO teacher_profiles(user_id,slug,category,subjects,subs,boards,qual,exp,fee,mode,locality,about,highlights,demo,status)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,1,'pending')`,
      [u.id, slug, cat, subjects, classes, boards, body.qual || "", exp, fee, modeS,
       body.locality || "", body.about || "", body.highlights || ""]);
    const admins = await db.query("SELECT id FROM users WHERE role='admin'");
    for (const a of admins) await notify(db, a.id, "teacher_pending", "Naya tutor signup (pending approval)", `${name} ne tutor account banaya hai. Admin panel se approve karein.`);
    msg = "Tutor account ban gaya! Profile admin approval ke baad live hoga.";
  } else if (String(body.what || "").trim()) {
    await createRequirement(db, u, body, false);
    msg = "Account ban gaya aur aapki requirement post ho gayi!";
  }
  const cookie = await newSession(db, u.id);
  return ok({ ok: true, message: msg, user: publicUser(u) }, cookie);
}

async function login(db, body) {
  const email = String(body.email || "").trim().toLowerCase();
  const u = (await db.query("SELECT * FROM users WHERE email=$1", [email]))[0];
  if (!u || !verifyPw(body.password || "", u.pass_hash)) return err("Email ya password galat hai", 401);
  if (u.status !== "active") return err("Ye account disabled hai. Admin se sampark karein.", 403);
  return ok({ ok: true, user: publicUser(u) }, await newSession(db, u.id));
}

async function createRequirement(db, u, body, notifyTeachers) {
  const what = String(body.what || "").trim();
  if (!what) return err("Kya seekhna hai (subject) zaroori hai");
  const row = (await db.query(
    `INSERT INTO requirements(student_id,name,phone,email,city,mode,what,budget,notes,pref_when)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [u.id, body.name || u.name, body.phone || u.phone || "", body.email || u.email || "",
     body.city || u.city || "", body.mode || "Any", what, body.budget || "", body.notes || "", body.pref_when || ""]))[0];
  if (notifyTeachers) {
    const teachers = await db.query("SELECT user_id FROM teacher_profiles WHERE status='approved'");
    for (const t of teachers)
      await notify(db, t.user_id, "lead", "Nayi student requirement mili", `${what} — ${body.city || u.city || ""}. Teacher panel me enquiry accept karein.`);
    return ok({ ok: true, id: row.id, message: "Requirement posted!" });
  }
  return row.id;
}

async function createBooking(db, u, body) {
  let p = null;
  if (body.teacher_slug) p = (await db.query("SELECT * FROM teacher_profiles WHERE slug=$1 AND status='approved'", [body.teacher_slug]))[0];
  if (!p && body.teacher_id) p = (await db.query("SELECT * FROM teacher_profiles WHERE user_id=$1 AND status='approved'", [+body.teacher_id]))[0];
  if (!p) return err("Tutor nahi mila ya approved nahi hai", 404);
  let [date, time] = splitWhen(body.when || "");
  if (body.date) date = body.date;
  if (body.time) time = body.time;
  const tuser = (await db.query("SELECT name FROM users WHERE id=$1", [p.user_id]))[0];
  const subject = body.subject || splitList(p.subjects)[0] || "Demo class";
  const row = (await db.query(
    `INSERT INTO bookings(student_id,teacher_id,subject,booking_date,booking_time,mode,note,status)
     VALUES($1,$2,$3,$4,$5,$6,$7,'pending') RETURNING id`,
    [u.id, p.user_id, subject, date || "", time || "", body.mode || "", body.note || "Free demo class request"]))[0];
  await notify(db, p.user_id, "booking", "Naya demo request mila",
    `${u.name} ne demo book kiya hai. Date: ${date || "-"} ${time || ""}. Teacher panel me accept/reject karein.`);
  return ok({ ok: true, id: row.id, message: `Demo request bhej di gayi! ${tuser ? tuser.name : "Tutor"} jald contact karega.` });
}

async function teacherLeadAction(db, reqId, action, body, cookieHeader) {
  const u = await sessionUser(db, cookieHeader);
  if (!u || u.role !== "teacher") return err("Teacher login required", 401);
  const req = (await db.query("SELECT * FROM requirements WHERE id=$1", [reqId]))[0];
  if (!req || req.status !== "open") return err("Ye lead ab available nahi hai", 404);
  if (action === "pass") {
    await db.query("INSERT INTO lead_passes(requirement_id,teacher_id) VALUES($1,$2) ON CONFLICT DO NOTHING", [reqId, u.id]);
    return ok({ ok: true, message: "Lead pass kar diya. Koi charge nahi." });
  }
  if (action === "accept") {
    let [date, time] = splitWhen(body.when || req.pref_when || "");
    if (body.date) date = body.date;
    if (body.time) time = body.time;
    const existing = (await db.query(
      "SELECT id FROM bookings WHERE teacher_id=$1 AND requirement_id=$2 AND status IN ('proposed','accepted')",
      [u.id, reqId]))[0];
    if (existing) return err("Aap is requirement par pehle hi proposal bhej chuke hain");
    const row = (await db.query(
      `INSERT INTO bookings(student_id,teacher_id,requirement_id,subject,booking_date,booking_time,mode,note,status)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,'proposed') RETURNING id`,
      [req.student_id, u.id, req.id, req.what, date || "", time || "", req.mode || "",
       req.notes || "Tutor proposal (subscription, free during launch)"]))[0];
    await notify(db, req.student_id, "booking", "Tutor ne aapki requirement par proposal bheja",
      `${u.name} ne '${req.what}' ke liye proposal bheja hai. Student dashboard me accept/decline karein.`);
    return ok({ ok: true, id: row.id, message: "Proposal bhej diya! Student accept karega to booking confirm hogi." });
  }
  return err("Galat action", 400);
}

async function bookingStatus(db, id, body, cookieHeader) {
  const u = await sessionUser(db, cookieHeader);
  if (!u) return err("Login required", 401);
  const b = (await db.query("SELECT * FROM bookings WHERE id=$1", [id]))[0];
  if (!b || ![b.student_id, b.teacher_id].includes(u.id)) return err("Booking nahi mili", 404);
  const target = body.status;
  let allowed = [];
  if (u.role === "teacher") allowed = [["pending", "accepted"], ["pending", "rejected"], ["accepted", "completed"], ["accepted", "cancelled"], ["pending", "cancelled"], ["proposed", "cancelled"]];
  else if (u.role === "student") allowed = [["accepted", "completed"], ["pending", "cancelled"], ["accepted", "cancelled"]];
  if (!allowed.some(([from, to]) => from === b.status && to === target))
    return err(`Status '${b.status}' se '${target}' nahi ho sakta`);
  await db.query("UPDATE bookings SET status=$1, updated_at=now() WHERE id=$2", [target, b.id]);
  await notify(db, u.id === b.student_id ? b.teacher_id : b.student_id, "booking", "Booking update", `Booking #${b.id} ka status '${target}' ho gaya.`);
  return ok({ ok: true, message: `Booking ${target} ho gayi` });
}
