#!/usr/bin/env python3
"""BIJTO backend + static server (Python stdlib only, SQLite database).

Run:  python3 server.py            -> http://127.0.0.1:8000
Env (optional, for real email notifications):
  BIJTO_SMTP_HOST, BIJTO_SMTP_PORT (465 or 587), BIJTO_SMTP_USER,
  BIJTO_SMTP_PASS, BIJTO_SMTP_FROM
Without SMTP, notifications still appear inside user dashboards.
SMS / WhatsApp APIs are NOT used (no free API) — dashboards provide
free "Call" (tel:) and "WhatsApp" (wa.me) buttons that open the
phone app directly. Payment is intentionally NOT implemented yet.
"""
import hashlib
import json
import os
import re
import secrets
import smtplib
import sqlite3
from contextlib import closing
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, quote, unquote, urlparse

BASE = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("BIJTO_DB_PATH") or os.path.join(BASE, "bijto.db")
SEED_PATH = os.path.join(BASE, "seed.json")
PORT = int(os.environ.get("PORT", "8000"))

CAT_MAP = {
    "Academic Tuition": "academic", "Exam Coaching": "exam", "IT Courses": "it",
    "Languages": "languages", "Music Classes": "music", "Dance Classes": "dance",
    "Arts & Hobbies": "hobby", "Sports & Fitness": "sports",
}
EXP_MAP = {"Fresher": 0, "1-3 years": 1, "3-5 years": 3, "5-10 years": 5, "10+ years": 10}
MODE_MAP = {
    "All": ["Home Tuition", "Online", "Institute"],
    "Any": ["Home Tuition", "Online", "Institute"],
    "Home Tuition": ["Home Tuition"], "Online": ["Online"], "Institute": ["Institute"],
}

SCHEMA = """
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY, role TEXT NOT NULL, name TEXT NOT NULL,
  email TEXT UNIQUE COLLATE NOCASE NOT NULL, pass_hash TEXT NOT NULL,
  phone TEXT DEFAULT '', city TEXT DEFAULT '', status TEXT DEFAULT 'active',
  created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS teacher_profiles(
  id INTEGER PRIMARY KEY, user_id INTEGER UNIQUE NOT NULL, slug TEXT UNIQUE NOT NULL,
  category TEXT DEFAULT 'academic', subjects TEXT DEFAULT '', subs TEXT DEFAULT '',
  qual TEXT DEFAULT '', exp INTEGER DEFAULT 0, fee INTEGER DEFAULT 500,
  mode TEXT DEFAULT 'Online', locality TEXT DEFAULT '', about TEXT DEFAULT '',
  highlights TEXT DEFAULT '', img TEXT DEFAULT 'images/tutor-m5.jpg',
  response_time TEXT DEFAULT '24 hrs', demo INTEGER DEFAULT 1,
  base_rating REAL DEFAULT 4.5, base_reviews INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending', created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS requirements(
  id INTEGER PRIMARY KEY, student_id INTEGER NOT NULL, name TEXT, phone TEXT, email TEXT,
  city TEXT DEFAULT '', mode TEXT DEFAULT 'Any', what TEXT NOT NULL, budget TEXT DEFAULT '',
  notes TEXT DEFAULT '', pref_when TEXT DEFAULT '', status TEXT DEFAULT 'open',
  created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS lead_passes(
  id INTEGER PRIMARY KEY, requirement_id INTEGER NOT NULL, teacher_id INTEGER NOT NULL,
  UNIQUE(requirement_id, teacher_id));
CREATE TABLE IF NOT EXISTS bookings(
  id INTEGER PRIMARY KEY, student_id INTEGER NOT NULL, teacher_id INTEGER NOT NULL,
  requirement_id INTEGER, subject TEXT DEFAULT '', booking_date TEXT DEFAULT '',
  booking_time TEXT DEFAULT '', mode TEXT DEFAULT '', note TEXT DEFAULT '',
  status TEXT DEFAULT 'pending', created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS messages(
  id INTEGER PRIMARY KEY, booking_id INTEGER NOT NULL, sender_id INTEGER NOT NULL,
  body TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS reviews(
  id INTEGER PRIMARY KEY, booking_id INTEGER UNIQUE NOT NULL, student_id INTEGER NOT NULL,
  teacher_id INTEGER NOT NULL, rating INTEGER NOT NULL, text TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS notifications(
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, type TEXT DEFAULT 'info',
  title TEXT NOT NULL, body TEXT DEFAULT '', is_read INTEGER DEFAULT 0,
  email_sent INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS sessions(
  token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS contact_messages(
  id INTEGER PRIMARY KEY, name TEXT, email TEXT, phone TEXT, who TEXT,
  message TEXT, created_at TEXT DEFAULT (datetime('now')));
"""


def db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def hash_pw(pw):
    salt = secrets.token_hex(16)
    h = hashlib.pbkdf2_hmac("sha256", pw.encode(), bytes.fromhex(salt), 200_000).hex()
    return f"{salt}:{h}"


def verify_pw(pw, stored):
    try:
        salt, h = stored.split(":", 1)
        cand = hashlib.pbkdf2_hmac("sha256", pw.encode(), bytes.fromhex(salt), 200_000).hex()
        return secrets.compare_digest(cand, h)
    except Exception:
        return False


def slugify(s):
    s = re.sub(r"[^a-z0-9]+", "-", (s or "tutor").lower()).strip("-")
    return s or "tutor"


def smtp_configured():
    return bool(os.environ.get("BIJTO_SMTP_HOST") and os.environ.get("BIJTO_SMTP_USER")
                and os.environ.get("BIJTO_SMTP_PASS"))


def try_email(to, subject, body):
    if not smtp_configured() or not to or "@" not in to:
        return False
    try:
        host = os.environ["BIJTO_SMTP_HOST"]
        port = int(os.environ.get("BIJTO_SMTP_PORT", "587"))
        user = os.environ["BIJTO_SMTP_USER"]
        frm = os.environ.get("BIJTO_SMTP_FROM", user)
        msg = EmailMessage()
        msg["From"], msg["To"], msg["Subject"] = frm, to, subject
        msg.set_content(body)
        if port == 465:
            with smtplib.SMTP_SSL(host, port, timeout=10) as s:
                s.login(user, os.environ["BIJTO_SMTP_PASS"])
                s.send_message(msg)
        else:
            with smtplib.SMTP(host, port, timeout=10) as s:
                s.starttls()
                s.login(user, os.environ["BIJTO_SMTP_PASS"])
                s.send_message(msg)
        return True
    except Exception:
        return False


def notify(conn, user_id, ntype, title, body="", email=True):
    row = conn.execute("SELECT email FROM users WHERE id=?", (user_id,)).fetchone()
    sent = 0
    if email and row:
        sent = 1 if try_email(row["email"], f"BIJTO: {title}", f"{title}\n\n{body}") else 0
    conn.execute(
        "INSERT INTO notifications(user_id,type,title,body,email_sent) VALUES(?,?,?,?,?)",
        (user_id, ntype, title, body, sent))


def split_list(s):
    return [x.strip() for x in (s or "").split(",") if x.strip()]


def tutor_shape(conn, p):
    """teacher_profiles row -> API/frontend tutor object (same shape as js/data.js)."""
    u = conn.execute("SELECT name,phone,city FROM users WHERE id=?", (p["user_id"],)).fetchone()
    revs = conn.execute(
        "SELECT r.rating, r.text, r.created_at, us.name AS student_name FROM reviews r "
        "JOIN users us ON us.id=r.student_id WHERE r.teacher_id=? ORDER BY r.id DESC",
        (p["user_id"],)).fetchall()
    total_r = sum(r["rating"] for r in revs)
    base_n = p["base_reviews"] or 0
    if revs or base_n:
        rating = round(((p["base_rating"] or 0) * base_n + total_r) / (base_n + len(revs)), 1) if (base_n + len(revs)) else 0
    else:
        rating = p["base_rating"] or 0
    return {
        "id": p["slug"], "profile_id": p["id"], "user_id": p["user_id"],
        "name": u["name"] if u else "", "phone": u["phone"] if u else "",
        "img": p["img"] or "images/tutor-m5.jpg", "qual": p["qual"] or "", "exp": p["exp"],
        "fee": p["fee"], "rating": rating, "reviews": base_n + len(revs),
        "cat": p["category"], "subs": split_list(p["subs"]),
        "subjects": split_list(p["subjects"]) or split_list(p["subs"]),
        "mode": split_list(p["mode"]) or ["Online"],
        "city": (u["city"] if u else "") or "", "locality": p["locality"] or "",
        "verified": p["status"] == "approved", "status": p["status"],
        "response": p["response_time"] or "24 hrs", "demo": bool(p["demo"]),
        "about": p["about"] or "", "highlights": [h for h in (p["highlights"] or "").split("\n") if h.strip()],
        "real_reviews": [{"rating": r["rating"], "text": r["text"], "student_name": r["student_name"],
                         "created_at": r["created_at"]} for r in revs],
    }


def booking_shape(conn, b):
    s = conn.execute("SELECT name,phone,email FROM users WHERE id=?", (b["student_id"],)).fetchone()
    t = conn.execute("SELECT name,phone,email FROM users WHERE id=?", (b["teacher_id"],)).fetchone()
    p = conn.execute("SELECT slug,category,subjects FROM teacher_profiles WHERE user_id=?",
                     (b["teacher_id"],)).fetchone()
    has_review = conn.execute("SELECT id FROM reviews WHERE booking_id=?", (b["id"],)).fetchone()
    return {
        "id": b["id"], "student_id": b["student_id"], "teacher_id": b["teacher_id"],
        "requirement_id": b["requirement_id"], "subject": b["subject"],
        "date": b["booking_date"], "time": b["booking_time"], "mode": b["mode"],
        "note": b["note"], "status": b["status"], "created_at": b["created_at"],
        "student_name": s["name"] if s else "", "student_phone": s["phone"] if s else "",
        "teacher_name": t["name"] if t else "", "teacher_phone": t["phone"] if t else "",
        "teacher_slug": p["slug"] if p else "", "category": p["category"] if p else "",
        "subjects": split_list(p["subjects"]) if p else [], "has_review": bool(has_review),
    }


def init_db():
    with closing(db()) as conn:
        conn.executescript(SCHEMA)
        conn.commit()
        if conn.execute("SELECT COUNT(*) c FROM users").fetchone()["c"]:
            return
        conn.execute(
            "INSERT INTO users(role,name,email,pass_hash,phone,city) VALUES('admin','BIJTO Admin',"
            "'admin@bijto.com',?, '', 'Delhi')", (hash_pw("Admin@12345"),))
        conn.execute(
            "INSERT INTO users(role,name,email,pass_hash,phone,city) VALUES('student','Demo Student',"
            "'student@bijto.com',?, '', 'Delhi')", (hash_pw("Student@123"),))
        tutors = []
        if os.path.exists(SEED_PATH):
            try:
                tutors = json.load(open(SEED_PATH))
            except Exception:
                tutors = []
        for t in tutors:
            cur = conn.execute(
                "INSERT INTO users(role,name,email,pass_hash,phone,city) VALUES('teacher',?,?,?,'',?)",
                (t["name"], f'{t["id"]}@bijto.local', hash_pw("Teacher@123"), t.get("city", "")))
            conn.execute(
                """INSERT INTO teacher_profiles(user_id,slug,category,subjects,subs,qual,exp,fee,mode,
                   locality,about,highlights,img,response_time,demo,base_rating,base_reviews,status)
                   VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'approved')""",
                (cur.lastrowid, t["id"], t.get("cat", "academic"), ",".join(t.get("subjects", [])),
                 ",".join(t.get("subs", [])), t.get("qual", ""), t.get("exp", 0), t.get("fee", 500),
                 ",".join(t.get("mode", ["Online"])), t.get("locality", ""), t.get("about", ""),
                 "\n".join(t.get("highlights", [])), t.get("img", "images/tutor-m5.jpg"),
                 t.get("response", "24 hrs"), 1 if t.get("demo") else 0,
                 float(t.get("rating", 4.5)), int(t.get("reviews", 0))))
        conn.commit()
        print("Database seeded: admin@bijto.com / Admin@12345, student@bijto.com / Student@123, "
              "18 sample teachers <slug>@bijto.local / Teacher@123")


class Handler(SimpleHTTPRequestHandler):
    # ---------- helpers ----------
    def send_json(self, obj, status=200, cookie=None):
        data = json.dumps(obj).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Access-Control-Allow-Origin", "*")
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        self.wfile.write(data)

    def read_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        if not n:
            return {}
        try:
            return json.loads(self.rfile.read(n).decode("utf-8", "ignore") or "{}")
        except Exception:
            return {}

    def session_user(self, conn):
        raw = self.headers.get("Cookie") or ""
        token = None
        for part in raw.split(";"):
            part = part.strip()
            if part.startswith("bijto_session="):
                token = part.split("=", 1)[1]
        if not token:
            return None
        row = conn.execute(
            "SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id "
            "WHERE s.token=? AND s.expires_at>datetime('now')", (token,)).fetchone()
        if row and row["status"] == "active":
            return row
        return None

    def new_session(self, conn, user_id):
        token = secrets.token_hex(32)
        exp = (datetime.now(timezone.utc) + timedelta(days=30)).strftime("%Y-%m-%d %H:%M:%S")
        conn.execute("INSERT INTO sessions(token,user_id,expires_at) VALUES(?,?,?)",
                     (token, user_id, exp))
        conn.commit()
        return f"bijto_session={token}; HttpOnly; Path=/; Max-Age=2592000; SameSite=Lax"

    def public_user(self, u):
        return {"id": u["id"], "role": u["role"], "name": u["name"], "email": u["email"],
                "phone": u["phone"] or "", "city": u["city"] or ""}

    def err(self, msg, status=400):
        self.send_json({"error": msg}, status)

    # ---------- routing ----------
    def do_GET(self):
        url = urlparse(self.path)
        path = url.path
        qs = {k: v[0] for k, v in parse_qs(url.query).items()}
        if path.startswith("/api/"):
            return self.api_get(path, qs)
        if path.endswith((".py", ".db")) or "bijto.db" in path:
            return self.send_error(403)
        return super().do_GET()

    def do_POST(self):
        url = urlparse(self.path)
        if url.path.startswith("/api/"):
            return self.api_post(url.path)
        return self.send_error(404)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    # ---------- GET api ----------
    def api_get(self, path, qs):
        parts = [p for p in path.split("/") if p]
        with closing(db()) as conn:
            if path == "/api/health":
                return self.send_json({"ok": True, "email_configured": smtp_configured()})
            if path == "/api/auth/me":
                u = self.session_user(conn)
                return self.send_json({"user": self.public_user(u) if u else None})
            if path == "/api/tutors":
                rows = conn.execute(
                    "SELECT * FROM teacher_profiles WHERE status='approved'").fetchall()
                out = [tutor_shape(conn, r) for r in rows]
                q = (qs.get("q") or "").lower()
                if q:
                    out = [t for t in out if q in (t["name"] + " " + " ".join(t["subjects"]) + " "
                                                   + t["qual"] + " " + " ".join(t["subs"])).lower()]
                if qs.get("cat"):
                    out = [t for t in out if t["cat"] == qs["cat"]]
                if qs.get("city"):
                    out = [t for t in out if t["city"].lower() == qs["city"].lower()]
                if qs.get("mode"):
                    out = [t for t in out if any(qs["mode"].lower() in m.lower() for m in t["mode"])]
                if qs.get("maxFee"):
                    out = [t for t in out if t["fee"] <= int(qs["maxFee"])]
                if qs.get("minRating"):
                    out = [t for t in out if float(t["rating"]) >= float(qs["minRating"])]
                sort = qs.get("sort", "rating")
                keys = {"rating": lambda t: -float(t["rating"]), "reviews": lambda t: -t["reviews"],
                        "feeLow": lambda t: t["fee"], "feeHigh": lambda t: -t["fee"],
                        "exp": lambda t: -t["exp"]}
                out.sort(key=keys.get(sort, keys["rating"]))
                return self.send_json({"tutors": out})
            if len(parts) >= 3 and parts[1] == "tutors":
                key = unquote(parts[2])
                p = conn.execute("SELECT * FROM teacher_profiles WHERE slug=?", (key,)).fetchone()
                if not p:
                    return self.err("Tutor not found", 404)
                shape = tutor_shape(conn, p)
                if len(parts) == 4 and parts[3] == "reviews":
                    return self.send_json({"reviews": shape["real_reviews"]})
                if p["status"] != "approved":
                    return self.err("Tutor not found", 404)
                return self.send_json({"tutor": shape})
            if path == "/api/notifications":
                u = self.session_user(conn)
                if not u:
                    return self.err("Login required", 401)
                rows = conn.execute(
                    "SELECT * FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 100",
                    (u["id"],)).fetchall()
                return self.send_json({"notifications": [dict(r) for r in rows],
                                       "unread": sum(1 for r in rows if not r["is_read"])})
            if path == "/api/student/requirements":
                u = self.session_user(conn)
                if not u or u["role"] != "student":
                    return self.err("Student login required", 401)
                rows = conn.execute("SELECT * FROM requirements WHERE student_id=? ORDER BY id DESC",
                                    (u["id"],)).fetchall()
                return self.send_json({"requirements": [dict(r) for r in rows]})
            if path == "/api/student/bookings":
                u = self.session_user(conn)
                if not u or u["role"] != "student":
                    return self.err("Student login required", 401)
                rows = conn.execute("SELECT * FROM bookings WHERE student_id=? ORDER BY id DESC",
                                    (u["id"],)).fetchall()
                return self.send_json({"bookings": [booking_shape(conn, r) for r in rows]})
            if path == "/api/teacher/profile":
                u = self.session_user(conn)
                if not u or u["role"] != "teacher":
                    return self.err("Teacher login required", 401)
                p = conn.execute("SELECT * FROM teacher_profiles WHERE user_id=?", (u["id"],)).fetchone()
                if not p:
                    return self.err("Profile not found", 404)
                shape = tutor_shape(conn, p)
                shape["profile_row"] = dict(p)
                return self.send_json({"tutor": shape})
            if path == "/api/teacher/leads":
                u = self.session_user(conn)
                if not u or u["role"] != "teacher":
                    return self.err("Teacher login required", 401)
                rows = conn.execute(
                    """SELECT * FROM requirements WHERE status='open' AND student_id!=?
                       AND id NOT IN (SELECT requirement_id FROM lead_passes WHERE teacher_id=?)
                       ORDER BY id DESC""", (u["id"], u["id"])).fetchall()
                leads = []
                for r in rows:
                    d = dict(r)
                    d["same_city"] = bool(u["city"] and r["city"] and u["city"].lower() == r["city"].lower())
                    leads.append(d)
                return self.send_json({"leads": leads})
            if path == "/api/teacher/bookings":
                u = self.session_user(conn)
                if not u or u["role"] != "teacher":
                    return self.err("Teacher login required", 401)
                rows = conn.execute("SELECT * FROM bookings WHERE teacher_id=? ORDER BY id DESC",
                                    (u["id"],)).fetchall()
                return self.send_json({"bookings": [booking_shape(conn, r) for r in rows]})
            if path == "/api/teacher/reviews":
                u = self.session_user(conn)
                if not u or u["role"] != "teacher":
                    return self.err("Teacher login required", 401)
                p = conn.execute("SELECT * FROM teacher_profiles WHERE user_id=?", (u["id"],)).fetchone()
                return self.send_json({"reviews": tutor_shape(conn, p)["real_reviews"] if p else []})
            if len(parts) == 3 and parts[1] == "bookings" and parts[2].isdigit():
                u = self.session_user(conn)
                b = conn.execute("SELECT * FROM bookings WHERE id=?", (parts[2],)).fetchone()
                if not b or not u or u["id"] not in (b["student_id"], b["teacher_id"]):
                    return self.err("Booking not found", 404)
                return self.send_json({"booking": booking_shape(conn, b)})
            if len(parts) == 4 and parts[1] == "bookings" and parts[3] == "messages":
                u = self.session_user(conn)
                b = conn.execute("SELECT * FROM bookings WHERE id=?", (parts[2],)).fetchone()
                if not b or not u or u["id"] not in (b["student_id"], b["teacher_id"]):
                    return self.err("Booking not found", 404)
                rows = conn.execute("SELECT * FROM messages WHERE booking_id=? ORDER BY id ASC",
                                    (b["id"],)).fetchall()
                return self.send_json({"messages": [dict(r) for r in rows]})
            if path.startswith("/api/admin/"):
                u = self.session_user(conn)
                if not u or u["role"] != "admin":
                    return self.err("Admin login required", 401)
                return self.admin_get(conn, path)
            return self.err("API not found", 404)

    def admin_get(self, conn, path):
        if path == "/api/admin/stats":
            def c(q):
                return conn.execute(q).fetchone()["c"]
            return self.send_json({
                "users": c("SELECT COUNT(*) c FROM users"),
                "students": c("SELECT COUNT(*) c FROM users WHERE role='student'"),
                "teachers": c("SELECT COUNT(*) c FROM users WHERE role='teacher'"),
                "pending_teachers": c("SELECT COUNT(*) c FROM teacher_profiles WHERE status='pending'"),
                "open_leads": c("SELECT COUNT(*) c FROM requirements WHERE status='open'"),
                "bookings": c("SELECT COUNT(*) c FROM bookings"),
                "reviews": c("SELECT COUNT(*) c FROM reviews"),
                "contact_messages": c("SELECT COUNT(*) c FROM contact_messages"),
                "email_configured": smtp_configured(),
            })
        if path == "/api/admin/users":
            rows = conn.execute("SELECT id,role,name,email,phone,city,status,created_at FROM users ORDER BY id DESC").fetchall()
            return self.send_json({"users": [dict(r) for r in rows]})
        if path == "/api/admin/teachers":
            rows = conn.execute("SELECT * FROM teacher_profiles ORDER BY id DESC").fetchall()
            return self.send_json({"teachers": [tutor_shape(conn, r) for r in rows]})
        if path == "/api/admin/requirements":
            rows = conn.execute("SELECT * FROM requirements ORDER BY id DESC").fetchall()
            return self.send_json({"requirements": [dict(r) for r in rows]})
        if path == "/api/admin/bookings":
            rows = conn.execute("SELECT * FROM bookings ORDER BY id DESC").fetchall()
            return self.send_json({"bookings": [booking_shape(conn, r) for r in rows]})
        if path == "/api/admin/reviews":
            rows = conn.execute(
                "SELECT r.*, us.name student_name, ut.name teacher_name FROM reviews r "
                "JOIN users us ON us.id=r.student_id JOIN users ut ON ut.id=r.teacher_id ORDER BY r.id DESC").fetchall()
            return self.send_json({"reviews": [dict(r) for r in rows]})
        if path == "/api/admin/contact":
            rows = conn.execute("SELECT * FROM contact_messages ORDER BY id DESC").fetchall()
            return self.send_json({"messages": [dict(r) for r in rows]})
        return self.err("API not found", 404)

    # ---------- POST api ----------
    def api_post(self, path):
        parts = [p for p in path.split("/") if p]
        body = self.read_json()
        with closing(db()) as conn:
            if path == "/api/auth/register":
                return self.register(conn, body)
            if path == "/api/auth/login":
                return self.login(conn, body)
            if path == "/api/auth/logout":
                return self.send_json({"ok": True},
                                      cookie="bijto_session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax")
            if path == "/api/auth/change-password":
                u = self.session_user(conn)
                if not u:
                    return self.err("Login required", 401)
                if not verify_pw(body.get("current", ""), u["pass_hash"]):
                    return self.err("Current password galat hai")
                new = body.get("password", "")
                if len(new) < 6:
                    return self.err("Naya password kam se kam 6 characters ka hona chahiye")
                conn.execute("UPDATE users SET pass_hash=? WHERE id=?", (hash_pw(new), u["id"]))
                conn.commit()
                return self.send_json({"ok": True, "message": "Password badal gaya"})
            if path == "/api/auth/update-profile":
                u = self.session_user(conn)
                if not u:
                    return self.err("Login required", 401)
                name = (body.get("name") or u["name"]).strip()
                phone = (body.get("phone") or u["phone"] or "").strip()
                city = (body.get("city") or u["city"] or "").strip()
                conn.execute("UPDATE users SET name=?,phone=?,city=? WHERE id=?",
                             (name, phone, city, u["id"]))
                conn.commit()
                return self.send_json({"ok": True, "message": "Profile update ho gaya"})
            if path == "/api/contact":
                name = (body.get("name") or "").strip()
                email = (body.get("email") or "").strip()
                message = (body.get("message") or "").strip()
                if not name or not email or not message:
                    return self.err("Name, email aur message zaroori hain")
                conn.execute(
                    "INSERT INTO contact_messages(name,email,phone,who,message) VALUES(?,?,?,?,?)",
                    (name, email, body.get("phone", ""), body.get("who", ""), message))
                conn.commit()
                return self.send_json({"ok": True, "message": "Message sent! Our team will reply within 24 hours."})
            if path == "/api/requirements":
                u = self.session_user(conn)
                if not u or u["role"] != "student":
                    return self.err("Requirement post karne ke liye student login karein", 401)
                return self.create_requirement(conn, u, body)
            if path == "/api/bookings":
                u = self.session_user(conn)
                if not u or u["role"] != "student":
                    return self.err("Demo book karne ke liye student login karein", 401)
                return self.create_booking(conn, u, body)
            if path == "/api/reviews":
                u = self.session_user(conn)
                if not u or u["role"] != "student":
                    return self.err("Student login required", 401)
                bid = body.get("booking_id")
                b = conn.execute("SELECT * FROM bookings WHERE id=?", (bid,)).fetchone()
                if not b or b["student_id"] != u["id"]:
                    return self.err("Booking nahi mili", 404)
                if b["status"] != "completed":
                    return self.err("Review sirf completed class/demo ke baad diya ja sakta hai")
                try:
                    rating = int(body.get("rating", 0))
                except Exception:
                    rating = 0
                if not (1 <= rating <= 5):
                    return self.err("Rating 1 se 5 ke beech honi chahiye")
                if conn.execute("SELECT id FROM reviews WHERE booking_id=?", (bid,)).fetchone():
                    return self.err("Is booking par review pehle hi diya ja chuka hai")
                conn.execute("INSERT INTO reviews(booking_id,student_id,teacher_id,rating,text) VALUES(?,?,?,?,?)",
                             (bid, u["id"], b["teacher_id"], rating, (body.get("text") or "").strip()))
                notify(conn, b["teacher_id"], "review", "Aapko naya review mila",
                       f"Student ne {rating} star diye: {body.get('text','')}")
                conn.commit()
                return self.send_json({"ok": True, "message": "Review submit ho gaya. Dhanyavaad!"})
            if path == "/api/notifications/mark-read":
                u = self.session_user(conn)
                if not u:
                    return self.err("Login required", 401)
                if body.get("id"):
                    conn.execute("UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?",
                                 (body["id"], u["id"]))
                else:
                    conn.execute("UPDATE notifications SET is_read=1 WHERE user_id=?", (u["id"],))
                conn.commit()
                return self.send_json({"ok": True})
            if len(parts) == 4 and parts[1] == "bookings" and parts[3] == "status":
                return self.booking_status(conn, parts[2], body)
            if len(parts) == 4 and parts[1] == "bookings" and parts[3] == "reschedule":
                u = self.session_user(conn)
                b = conn.execute("SELECT * FROM bookings WHERE id=?", (parts[2],)).fetchone()
                if not b or not u or u["id"] not in (b["student_id"], b["teacher_id"]):
                    return self.err("Booking nahi mili", 404)
                date, time = split_when(body.get("when") or "")
                if body.get("date"):
                    date = body["date"]
                if body.get("time"):
                    time = body["time"]
                if not date:
                    return self.err("Nayi date chunein")
                conn.execute("UPDATE bookings SET booking_date=?,booking_time=?,updated_at=datetime('now') WHERE id=?",
                             (date, time, b["id"]))
                other = b["teacher_id"] if u["id"] == b["student_id"] else b["student_id"]
                notify(conn, other, "booking", "Class reschedule hui",
                       f"Nayi date/time: {date} {time}".strip())
                conn.commit()
                return self.send_json({"ok": True, "message": "Reschedule ho gaya"})
            if len(parts) == 4 and parts[1] == "bookings" and parts[3] == "messages":
                u = self.session_user(conn)
                b = conn.execute("SELECT * FROM bookings WHERE id=?", (parts[2],)).fetchone()
                if not b or not u or u["id"] not in (b["student_id"], b["teacher_id"]):
                    return self.err("Booking nahi mili", 404)
                text = (body.get("body") or "").strip()[:2000]
                if not text:
                    return self.err("Message khali hai")
                conn.execute("INSERT INTO messages(booking_id,sender_id,body) VALUES(?,?,?)",
                             (b["id"], u["id"], text))
                other = b["teacher_id"] if u["id"] == b["student_id"] else b["student_id"]
                notify(conn, other, "message", "Naya message mila", text[:120], email=False)
                conn.commit()
                return self.send_json({"ok": True})
            if len(parts) == 5 and parts[1] == "teacher" and parts[2] == "leads":
                return self.teacher_lead_action(conn, parts[3], parts[4], body)
            if path == "/api/teacher/profile":
                u = self.session_user(conn)
                if not u or u["role"] != "teacher":
                    return self.err("Teacher login required", 401)
                p = conn.execute("SELECT * FROM teacher_profiles WHERE user_id=?", (u["id"],)).fetchone()
                if not p:
                    return self.err("Profile nahi mila", 404)
                exp = body.get("exp")
                try:
                    exp = int(exp) if exp is not None and str(exp).strip() != "" else p["exp"]
                except Exception:
                    exp = p["exp"]
                fee = body.get("fee")
                try:
                    fee = int(fee) if fee else p["fee"]
                except Exception:
                    fee = p["fee"]
                mode = body.get("mode")
                if isinstance(mode, list):
                    mode_s = ",".join(mode)
                elif mode:
                    mode_s = ",".join(MODE_MAP.get(mode, [mode]))
                else:
                    mode_s = p["mode"]
                conn.execute(
                    """UPDATE teacher_profiles SET category=?,subjects=?,qual=?,exp=?,fee=?,mode=?,
                       locality=?,about=?,highlights=?,demo=? WHERE user_id=?""",
                    (body.get("category") or p["category"],
                     body.get("subjects") if body.get("subjects") else p["subjects"],
                     body.get("qual") if body.get("qual") is not None else p["qual"],
                     exp, fee, mode_s,
                     body.get("locality") if body.get("locality") is not None else p["locality"],
                     body.get("about") if body.get("about") is not None else p["about"],
                     body.get("highlights") if body.get("highlights") is not None else p["highlights"],
                     1 if body.get("demo") in (True, 1, "1", "on") else (p["demo"] if "demo" not in body else 0),
                     u["id"]))
                if body.get("name") or body.get("phone") or body.get("city"):
                    conn.execute("UPDATE users SET name=?,phone=?,city=? WHERE id=?",
                                 (body.get("name") or u["name"], body.get("phone") or u["phone"],
                                  body.get("city") or u["city"], u["id"]))
                conn.commit()
                return self.send_json({"ok": True, "message": "Profile update ho gaya"})
            if len(parts) == 5 and parts[1] == "admin" and parts[2] == "teachers" and parts[4] == "status":
                u = self.session_user(conn)
                if not u or u["role"] != "admin":
                    return self.err("Admin login required", 401)
                status = body.get("status")
                if status not in ("approved", "rejected", "pending"):
                    return self.err("Galat status")
                p = conn.execute("SELECT * FROM teacher_profiles WHERE id=?", (parts[3],)).fetchone()
                if not p:
                    return self.err("Teacher profile nahi mila", 404)
                conn.execute("UPDATE teacher_profiles SET status=? WHERE id=?", (status, p["id"]))
                if status == "approved":
                    notify(conn, p["user_id"], "profile", "Aapka profile live ho gaya!",
                           "Admin ne aapka tutor profile approve kar diya hai. Ab aap search me dikhenge.")
                conn.commit()
                return self.send_json({"ok": True, "message": f"Teacher status: {status}"})
            if len(parts) == 5 and parts[1] == "admin" and parts[2] == "users" and parts[4] == "status":
                u = self.session_user(conn)
                if not u or u["role"] != "admin":
                    return self.err("Admin login required", 401)
                status = body.get("status")
                if status not in ("active", "disabled"):
                    return self.err("Galat status")
                conn.execute("UPDATE users SET status=? WHERE id=?", (status, parts[3]))
                conn.commit()
                return self.send_json({"ok": True})
            if len(parts) == 5 and parts[1] == "admin" and parts[2] == "reviews" and parts[4] == "delete":
                u = self.session_user(conn)
                if not u or u["role"] != "admin":
                    return self.err("Admin login required", 401)
                conn.execute("DELETE FROM reviews WHERE id=?", (parts[3],))
                conn.commit()
                return self.send_json({"ok": True})
            return self.err("API not found", 404)

    # ---------- actions ----------
    def register(self, conn, body):
        role = body.get("role")
        name = (body.get("name") or "").strip()
        email = (body.get("email") or "").strip().lower()
        password = body.get("password") or ""
        phone = (body.get("phone") or "").strip()
        city = (body.get("city") or "").strip()
        if role not in ("student", "teacher"):
            return self.err("Role student ya teacher hona chahiye")
        if not name or not email or "@" not in email:
            return self.err("Naam aur sahi email zaroori hain")
        if len(password) < 6:
            return self.err("Password kam se kam 6 characters ka rakhein")
        if conn.execute("SELECT id FROM users WHERE email=?", (email,)).fetchone():
            return self.err("Is email se account pehle se bana hai. Login karein.")
        cur = conn.execute(
            "INSERT INTO users(role,name,email,pass_hash,phone,city) VALUES(?,?,?,?,?,?)",
            (role, name, email, hash_pw(password), phone, city))
        uid = cur.lastrowid
        msg = "Account ban gaya!"
        if role == "teacher":
            cat_name = body.get("category") or ""
            cat = CAT_MAP.get(cat_name, body.get("category_id") or "academic")
            if cat not in CAT_MAP.values():
                cat = "academic"
            subjects = body.get("subjects") or cat_name or "General"
            exp_raw = body.get("exp", "")
            exp = EXP_MAP.get(str(exp_raw), None)
            if exp is None:
                try:
                    exp = int(exp_raw)
                except Exception:
                    exp = 0
            mode_in = body.get("mode") or "All"
            mode_s = ",".join(MODE_MAP.get(mode_in, [mode_in]))
            try:
                fee = int(body.get("fee") or 500)
            except Exception:
                fee = 500
            slug = slugify(name) + "-" + str(uid)
            conn.execute(
                """INSERT INTO teacher_profiles(user_id,slug,category,subjects,subs,qual,exp,fee,mode,
                   locality,about,highlights,demo,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?, 'pending')""",
                (uid, slug, cat, subjects, subjects, body.get("qual", ""), exp, fee, mode_s,
                 body.get("locality", ""), body.get("about", ""), body.get("highlights", ""),
                 1, ))
            admins = conn.execute("SELECT id FROM users WHERE role='admin'").fetchall()
            for a in admins:
                notify(conn, a["id"], "teacher_pending", "Naya tutor signup (pending approval)",
                       f"{name} ne tutor account banaya hai. Admin panel se approve karein.")
            msg = "Tutor account ban gaya! Profile admin approval ke baad live hoga."
        else:
            if (body.get("what") or "").strip():
                self.create_requirement(conn, {"id": uid, "name": name, "phone": phone,
                                               "email": email, "city": city}, body, commit=False)
                msg = "Account ban gaya aur aapki requirement post ho gayi!"
        cookie = self.new_session(conn, uid)
        u = conn.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
        return self.send_json({"ok": True, "message": msg, "user": self.public_user(u)}, cookie=cookie)

    def login(self, conn, body):
        email = (body.get("email") or "").strip().lower()
        pw = body.get("password") or ""
        u = conn.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
        if not u or not verify_pw(pw, u["pass_hash"]):
            return self.err("Email ya password galat hai", 401)
        if u["status"] != "active":
            return self.err("Ye account disabled hai. Admin se sampark karein.", 403)
        cookie = self.new_session(conn, u["id"])
        return self.send_json({"ok": True, "user": self.public_user(u)}, cookie=cookie)

    def create_requirement(self, conn, u, body, commit=True):
        what = (body.get("what") or "").strip()
        if not what:
            return self.err("Kya seekhna hai (subject) zaroori hai")
        cur = conn.execute(
            """INSERT INTO requirements(student_id,name,phone,email,city,mode,what,budget,notes,pref_when)
               VALUES(?,?,?,?,?,?,?,?,?,?)""",
            (u["id"], body.get("name") or u["name"], body.get("phone") or u.get("phone", ""),
             body.get("email") or u.get("email", ""), body.get("city") or u.get("city", ""),
             body.get("mode") or "Any", what, body.get("budget", ""),
             body.get("notes", ""), body.get("pref_when", "")))
        if commit:
            # notify all approved teachers (launch: free leads)
            tids = conn.execute(
                "SELECT user_id FROM teacher_profiles WHERE status='approved'").fetchall()
            for t in tids:
                notify(conn, t["user_id"], "lead", "Nayi student requirement mili",
                       f"{what} — {body.get('city') or u.get('city','')}. Teacher panel me enquiry accept karein.")
            conn.commit()
            return self.send_json({"ok": True, "id": cur.lastrowid, "message": "Requirement posted!"})
        return cur.lastrowid

    def create_booking(self, conn, u, body):
        slug = body.get("teacher_slug") or ""
        tid = body.get("teacher_id")
        p = None
        if slug:
            p = conn.execute("SELECT * FROM teacher_profiles WHERE slug=? AND status='approved'",
                             (slug,)).fetchone()
        if not p and tid:
            p = conn.execute("SELECT * FROM teacher_profiles WHERE user_id=? AND status='approved'",
                             (tid,)).fetchone()
        if not p:
            return self.err("Tutor nahi mila ya approved nahi hai", 404)
        date, time = split_when(body.get("when") or "")
        date = body.get("date") or date
        time = body.get("time") or time
        tuser = conn.execute("SELECT name FROM users WHERE id=?", (p["user_id"],)).fetchone()
        subject = body.get("subject") or (split_list(p["subjects"])[0] if split_list(p["subjects"]) else "Demo class")
        cur = conn.execute(
            """INSERT INTO bookings(student_id,teacher_id,subject,booking_date,booking_time,mode,note,status)
               VALUES(?,?,?,?,?,?,?, 'pending')""",
            (u["id"], p["user_id"], subject, date, time, body.get("mode") or "",
             body.get("note") or "Free demo class request"))
        notify(conn, p["user_id"], "booking", "Naya demo request mila",
               f"{u['name']} ne demo book kiya hai. Date: {date} {time}. Teacher panel me accept/reject karein.")
        conn.commit()
        return self.send_json({"ok": True, "id": cur.lastrowid,
                               "message": f"Demo request bhej di gayi! {tuser['name'] if tuser else 'Tutor'} jald contact karega."})

    def teacher_lead_action(self, conn, req_id, action, body):
        u = self.session_user(conn)
        if not u or u["role"] != "teacher":
            return self.err("Teacher login required", 401)
        req = conn.execute("SELECT * FROM requirements WHERE id=?", (req_id,)).fetchone()
        if not req or req["status"] != "open":
            return self.err("Ye lead ab available nahi hai", 404)
        if action == "pass":
            conn.execute("INSERT OR IGNORE INTO lead_passes(requirement_id,teacher_id) VALUES(?,?)",
                         (req_id, u["id"]))
            conn.commit()
            return self.send_json({"ok": True, "message": "Lead pass kar diya. Koi charge nahi."})
        if action == "accept":
            date, time = split_when(body.get("when") or req["pref_when"] or "")
            if body.get("date"):
                date = body["date"]
            if body.get("time"):
                time = body["time"]
            cur = conn.execute(
                """INSERT INTO bookings(student_id,teacher_id,requirement_id,subject,booking_date,booking_time,mode,note,status)
                   VALUES(?,?,?,?,?,?,?,?, 'accepted')""",
                (req["student_id"], u["id"], req["id"], req["what"], date, time, req["mode"] or "",
                 req["notes"] or "Enquiry accepted by tutor under subscription (free during launch)"))
            conn.execute("UPDATE requirements SET status='matched' WHERE id=?", (req_id,))
            notify(conn, req["student_id"], "booking", "Tutor ne aapki requirement accept ki",
                   f"{u['name']} ne '{req['what']}' ki lead accept ki hai. Date: {date} {time}. Student dashboard me chat karein.")
            conn.commit()
            return self.send_json({"ok": True, "id": cur.lastrowid, "message": "Lead accept ho gaya. Class/chat shuru karein!"})
        return self.err("Galat action", 400)

    def booking_status(self, conn, bid, body):
        u = self.session_user(conn)
        if not u:
            return self.err("Login required", 401)
        b = conn.execute("SELECT * FROM bookings WHERE id=?", (bid,)).fetchone()
        if not b or u["id"] not in (b["student_id"], b["teacher_id"]):
            return self.err("Booking nahi mili", 404)
        target = body.get("status")
        allowed = {
            "teacher": {("pending", "accepted"), ("pending", "rejected"),
                        ("accepted", "completed"), ("accepted", "cancelled"), ("pending", "cancelled")},
            "student": {("pending", "accepted"), ("accepted", "completed"),
                        ("pending", "cancelled"), ("accepted", "cancelled")},
        }
        # student cannot accept (that's teacher's action) -> remove pending->accepted for student
        allowed["student"].discard(("pending", "accepted"))
        if (b["status"], target) not in allowed.get(u["role"], set()):
            return self.err(f"Status '{b['status']}' se '{target}' nahi ho sakta")
        conn.execute("UPDATE bookings SET status=?,updated_at=datetime('now') WHERE id=?",
                     (target, b["id"]))
        other = b["teacher_id"] if u["id"] == b["student_id"] else b["student_id"]
        notify(conn, other, "booking", "Booking update",
               f"Booking #{b['id']} ka status '{target}' ho gaya.")
        conn.commit()
        return self.send_json({"ok": True, "message": f"Booking {target} ho gayi"})


def split_when(when):
    when = (when or "").strip()
    if "T" in when:
        d, t = when.split("T", 1)
        return d, t[:5]
    if " " in when:
        d, t = when.split(" ", 1)
        return d, t[:5]
    return when, ""


if __name__ == "__main__":
    init_db()
    os.chdir(BASE)
    handler = partial(Handler, directory=BASE)
    host = os.environ.get("HOST", "0.0.0.0")
    server = ThreadingHTTPServer((host, PORT), handler)
    print(f"BIJTO server: http://{host}:{PORT}  (db: {DB_PATH}, email: {'ON' if smtp_configured() else 'OFF - in-app only'})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
