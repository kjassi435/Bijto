/* BIJTO database layer.
   - Local dev / self-host: PGlite (WASM Postgres) with a file under data/pglite
   - Vercel: any Postgres (Vercel Postgres / Neon / Supabase) via DATABASE_URL
   Both use the same Postgres SQL, so queries never change. */
import crypto from "node:crypto";
import BIJTO from "./site-data.js";

let _db = null;
let _schemaReady = null;

export function hashPw(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  const h = crypto.pbkdf2Sync(String(pw), salt, 200000, 32, "sha256").toString("hex");
  return `${salt}:${h}`;
}

export function verifyPw(pw, stored) {
  try {
    const [salt, h] = String(stored).split(":");
    const cand = crypto.pbkdf2Sync(String(pw), salt, 200000, 32, "sha256").toString("hex");
    const a = Buffer.from(cand, "hex");
    const b = Buffer.from(h, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users(
  id SERIAL PRIMARY KEY, role TEXT NOT NULL, name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL, pass_hash TEXT NOT NULL,
  phone TEXT DEFAULT '', city TEXT DEFAULT '', status TEXT DEFAULT 'active',
  created_at TIMESTAMP DEFAULT now());
CREATE TABLE IF NOT EXISTS teacher_profiles(
  id SERIAL PRIMARY KEY, user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL, category TEXT DEFAULT 'academic', subjects TEXT DEFAULT '',
  subs TEXT DEFAULT '', qual TEXT DEFAULT '', exp INTEGER DEFAULT 0, fee INTEGER DEFAULT 500,
  mode TEXT DEFAULT 'Online', locality TEXT DEFAULT '', about TEXT DEFAULT '',
  highlights TEXT DEFAULT '', img TEXT DEFAULT 'images/tutor-m5.jpg', response_time TEXT DEFAULT '24 hrs',
  demo INTEGER DEFAULT 1, base_rating REAL DEFAULT 4.5, base_reviews INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending', created_at TIMESTAMP DEFAULT now());
CREATE TABLE IF NOT EXISTS requirements(
  id SERIAL PRIMARY KEY, student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT, phone TEXT, email TEXT, city TEXT DEFAULT '', mode TEXT DEFAULT 'Any',
  what TEXT NOT NULL, budget TEXT DEFAULT '', notes TEXT DEFAULT '', pref_when TEXT DEFAULT '',
  status TEXT DEFAULT 'open', created_at TIMESTAMP DEFAULT now());
CREATE TABLE IF NOT EXISTS lead_passes(
  id SERIAL PRIMARY KEY, requirement_id INTEGER NOT NULL, teacher_id INTEGER NOT NULL,
  UNIQUE(requirement_id, teacher_id));
CREATE TABLE IF NOT EXISTS bookings(
  id SERIAL PRIMARY KEY, student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, requirement_id INTEGER,
  subject TEXT DEFAULT '', booking_date TEXT DEFAULT '', booking_time TEXT DEFAULT '',
  mode TEXT DEFAULT '', note TEXT DEFAULT '', status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT now(), updated_at TIMESTAMP DEFAULT now());
CREATE TABLE IF NOT EXISTS messages(
  id SERIAL PRIMARY KEY, booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  sender_id INTEGER NOT NULL, body TEXT NOT NULL, created_at TIMESTAMP DEFAULT now());
CREATE TABLE IF NOT EXISTS reviews(
  id SERIAL PRIMARY KEY, booking_id INTEGER UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL, teacher_id INTEGER NOT NULL, rating INTEGER NOT NULL,
  text TEXT DEFAULT '', created_at TIMESTAMP DEFAULT now());
CREATE TABLE IF NOT EXISTS notifications(
  id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT DEFAULT 'info', title TEXT NOT NULL, body TEXT DEFAULT '', is_read INTEGER DEFAULT 0,
  email_sent INTEGER DEFAULT 0, created_at TIMESTAMP DEFAULT now());
CREATE TABLE IF NOT EXISTS sessions(
  token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMP NOT NULL);
CREATE TABLE IF NOT EXISTS contact_messages(
  id SERIAL PRIMARY KEY, name TEXT, email TEXT, phone TEXT, who TEXT, message TEXT,
  created_at TIMESTAMP DEFAULT now());
`;

async function connect() {
  if (process.env.DATABASE_URL) {
    const { Pool } = await import("pg");
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === "disable" ? false : { rejectUnauthorized: false },
      max: 3,
    });
    return {
      kind: "postgres",
      query: async (text, params = []) => (await pool.query(text, params)).rows,
      exec: async text => { await pool.query(text); },
    };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const fs = await import("node:fs");
  const dir = process.env.PGLITE_DIR || "data/pglite";
  fs.mkdirSync(dir, { recursive: true });
  const pg = await PGlite.create({ dataDir: dir });
  return {
    kind: "pglite",
    query: async (text, params = []) => (await pg.query(text, params)).rows,
    exec: async text => { await pg.exec(text); },
  };
}

async function seed(db) {
  const [{ c }] = await db.query("SELECT COUNT(*)::int AS c FROM users");
  if (c > 0) return;
  const insUser = `INSERT INTO users(role,name,email,pass_hash,phone,city) VALUES($1,$2,$3,$4,$5,$6)
                   ON CONFLICT (email) DO NOTHING RETURNING id`;
  await db.query(insUser, ["admin", "BIJTO Admin", "admin@bijto.com", hashPw("Admin@12345"), "", "Delhi"]);
  await db.query(insUser, ["student", "Demo Student", "student@bijto.com", hashPw("Student@123"), "", "Delhi"]);
  for (const t of BIJTO.tutors) {
    const rows = await db.query(insUser, ["teacher", t.name, `${t.id}@bijto.local`,
      hashPw("Teacher@123"), "", t.city || ""]);
    if (!rows.length) continue;
    await db.query(
      `INSERT INTO teacher_profiles(user_id,slug,category,subjects,subs,qual,exp,fee,mode,locality,
        about,highlights,img,response_time,demo,base_rating,base_reviews,status)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,'approved')
       ON CONFLICT (slug) DO NOTHING`,
      [rows[0].id, t.id, t.cat || "academic", (t.subjects || []).join(", "), (t.subs || []).join(", "),
       t.qual || "", t.exp || 0, t.fee || 500, (t.mode || ["Online"]).join(", "), t.locality || "",
       t.about || "", (t.highlights || []).join("\n"), t.img || "images/tutor-m5.jpg",
       t.response || "24 hrs", t.demo ? 1 : 0, t.rating || 4.5, t.reviews || 0]);
  }
}

export async function getDb() {
  if (_db) {
    if (_schemaReady) await _schemaReady;
    return _db;
  }
  _db = await connect();
  _schemaReady = (async () => {
    await _db.exec(SCHEMA);
    await _db.exec(`
ALTER TABLE teacher_profiles ADD COLUMN IF NOT EXISTS boards TEXT DEFAULT '';
ALTER TABLE teacher_profiles ADD COLUMN IF NOT EXISTS id_doc TEXT DEFAULT '';
ALTER TABLE teacher_profiles ADD COLUMN IF NOT EXISTS qual_doc TEXT DEFAULT '';
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar TEXT DEFAULT '';
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'new';
CREATE TABLE IF NOT EXISTS saved_tutors(
  id SERIAL PRIMARY KEY, student_id INTEGER NOT NULL, teacher_id INTEGER NOT NULL,
  UNIQUE(student_id, teacher_id));
CREATE TABLE IF NOT EXISTS audit_log(
  id SERIAL PRIMARY KEY, admin_id INTEGER, action TEXT, details TEXT,
  created_at TIMESTAMP DEFAULT now());
ALTER TABLE teacher_profiles ADD COLUMN IF NOT EXISTS lead_credits INTEGER DEFAULT 20;
ALTER TABLE teacher_profiles ADD COLUMN IF NOT EXISTS plan_name TEXT DEFAULT 'Launch Free';
ALTER TABLE teacher_profiles ADD COLUMN IF NOT EXISTS plan_active INTEGER DEFAULT 1;
ALTER TABLE teacher_profiles ADD COLUMN IF NOT EXISTS credits_month TEXT DEFAULT '';
ALTER TABLE teacher_profiles ADD COLUMN IF NOT EXISTS video_intro TEXT DEFAULT '';
ALTER TABLE teacher_profiles ADD COLUMN IF NOT EXISTS availability TEXT DEFAULT '';
ALTER TABLE users ADD COLUMN IF NOT EXISTS chat_warnings INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS chat_banned INTEGER DEFAULT 0;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS meeting_code TEXT DEFAULT '';
CREATE TABLE IF NOT EXISTS lead_unlocks(
  id SERIAL PRIMARY KEY, teacher_id INTEGER NOT NULL, requirement_id INTEGER NOT NULL,
  unlocked_at TIMESTAMP DEFAULT now(), UNIQUE(teacher_id, requirement_id));
CREATE TABLE IF NOT EXISTS reports(
  id SERIAL PRIMARY KEY, reporter_id INTEGER, target_user_id INTEGER, booking_id INTEGER,
  reason TEXT, details TEXT, status TEXT DEFAULT 'open', created_at TIMESTAMP DEFAULT now());
CREATE TABLE IF NOT EXISTS blog_posts(
  id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, excerpt TEXT DEFAULT '',
  body TEXT DEFAULT '', category TEXT DEFAULT 'Guide', published INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT now(), updated_at TIMESTAMP DEFAULT now());
CREATE TABLE IF NOT EXISTS password_resets(
  token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires_at TIMESTAMP NOT NULL, used INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS settings(
  key TEXT PRIMARY KEY, value TEXT DEFAULT '');
`);
    await seed(_db);
    _schemaReady = null;
  })();
  await _schemaReady;
  return _db;
}
