require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_USER = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASSWORD || 'admin123';
const TOKEN_SECRET = process.env.TOKEN_SECRET || crypto.randomBytes(32).toString('hex');
const USE_PG = Boolean(process.env.DATABASE_URL);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Security headers & disable Express fingerprinting
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// Simple in-memory rate limiter
const rateBuckets = new Map();
function rateLimit(maxHits, windowMs) {
  return (req, res, next) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    const bucket = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
    if (bucket.length >= maxHits) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }
    bucket.push(now);
    rateBuckets.set(key, bucket);
    next();
  };
}

function createAdminToken(username) {
  const payload = Buffer.from(JSON.stringify({ u: username, exp: Date.now() + 12 * 60 * 60 * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token) {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data.exp > Date.now();
  } catch {
    return false;
  }
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.static(__dirname));

// ========== DEFAULT SETTINGS ==========
const DEFAULT_SETTINGS = {
  councilName: 'TSA SPORTS CAMPAIGN COUNCIL',
  directorate: 'MOBILIZATION DIRECTORATE',
  subtitle: 'DIRECTORATE REGISTRATION FORM',
  motto: 'UNITY • SPORTS • PROGRESS',
  competition: 'FOOTBALL COMPETITION',
  formPrefix: 'TSA-2026-',
  secretaryName: 'Mal. Ibrahim Musa',
  stampDataUrl: ''
};

// ========== DATABASE LAYER (PostgreSQL OR Local JSON Fallback) ==========
let pool = null;

async function initDb() {
  if (USE_PG) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    });
    await pool.query(`
      CREATE TABLE IF NOT EXISTS members (
        id TEXT PRIMARY KEY,
        form_no TEXT UNIQUE NOT NULL,
        full_name TEXT NOT NULL,
        dob_day TEXT,
        dob_month TEXT,
        dob_year TEXT,
        phone TEXT NOT NULL,
        lga TEXT NOT NULL,
        ward TEXT NOT NULL,
        polling_unit TEXT NOT NULL,
        pvc_no TEXT,
        acct_no TEXT,
        bank_name TEXT,
        role TEXT,
        email TEXT,
        photo TEXT,
        signature_text TEXT,
        signature_data_url TEXT,
        attest_date TEXT,
        status TEXT DEFAULT 'Pending',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value JSONB NOT NULL
      );
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        action TEXT NOT NULL,
        target TEXT,
        details TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('✅ Connected to live PostgreSQL database.');
  } else {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify({ members: [], settings: DEFAULT_SETTINGS, auditLogs: [] }, null, 2));
    }
    console.log('ℹ️  DATABASE_URL not set. Using local JSON database at data/db.json');
  }
}

function readLocalDb() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    return { members: [], settings: DEFAULT_SETTINGS, auditLogs: [] };
  }
}

function writeLocalDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function rowToMember(r) {
  return {
    id: r.id,
    formNo: r.form_no,
    fullName: r.full_name,
    dobDay: r.dob_day || '',
    dobMonth: r.dob_month || '',
    dobYear: r.dob_year || '',
    phone: r.phone || '',
    lga: r.lga || '',
    ward: r.ward || '',
    pollingUnit: r.polling_unit || '',
    pvcNo: r.pvc_no || '',
    acctNo: r.acct_no || '',
    bankName: r.bank_name || '',
    role: r.role || '',
    email: r.email || '',
    photo: r.photo || '',
    signatureText: r.signature_text || '',
    signatureDataUrl: r.signature_data_url || '',
    attestDate: r.attest_date || '',
    status: r.status || 'Pending',
    createdAt: r.created_at
  };
}

async function logAudit(action, target, details = '') {
  if (USE_PG) {
    await pool.query('INSERT INTO audit_logs (action, target, details) VALUES ($1, $2, $3)', [action, target, details]);
  } else {
    const db = readLocalDb();
    db.auditLogs.unshift({ id: Date.now(), action, target, details, createdAt: new Date().toISOString() });
    db.auditLogs = db.auditLogs.slice(0, 200);
    writeLocalDb(db);
  }
}

// ========== EMAIL SERVICE (Nodemailer SMTP) ==========
function createTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false') === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

async function sendEmail({ to, subject, html }) {
  if (!to) return { sent: false, reason: 'No recipient email provided' };
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`📧 [Email skipped - SMTP not configured] To: ${to} | Subject: ${subject}`);
    return { sent: false, reason: 'SMTP not configured in environment variables' };
  }
  try {
    const info = await transporter.sendMail({
      from: process.env.FROM_EMAIL || process.env.SMTP_USER,
      to,
      subject,
      html
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('Email error:', err.message);
    return { sent: false, reason: err.message };
  }
}

function registrationEmailHtml(m, settings) {
  const appUrl = process.env.APP_URL || `http://localhost:${PORT}`;
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;">
      <div style="background:#046c4e;color:#fff;padding:20px;text-align:center;border-bottom:4px solid #facc15;">
        <h2 style="margin:0;font-size:18px;">${settings.councilName}</h2>
        <p style="margin:4px 0 0;color:#facc15;font-size:13px;font-weight:700;">${settings.directorate}</p>
      </div>
      <div style="padding:24px;color:#0f172a;line-height:1.6;">
        <h3 style="color:#064e3b;margin-top:0;">Registration Received Successfully!</h3>
        <p>Dear <strong>${m.fullName}</strong>,</p>
        <p>Thank you for registering with the <strong>${settings.councilName}</strong>. Here is a summary of your official registration information:</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin:16px 0;">
          <tr><td style="padding:6px;border-bottom:1px solid #e2e8f0;font-weight:700;">Form No</td><td style="padding:6px;border-bottom:1px solid #e2e8f0;">${m.formNo}</td></tr>
          <tr><td style="padding:6px;border-bottom:1px solid #e2e8f0;font-weight:700;">Phone No</td><td style="padding:6px;border-bottom:1px solid #e2e8f0;">${m.phone}</td></tr>
          <tr><td style="padding:6px;border-bottom:1px solid #e2e8f0;font-weight:700;">LGA / Ward</td><td style="padding:6px;border-bottom:1px solid #e2e8f0;">${m.lga} &mdash; ${m.ward}</td></tr>
          <tr><td style="padding:6px;border-bottom:1px solid #e2e8f0;font-weight:700;">Polling Unit</td><td style="padding:6px;border-bottom:1px solid #e2e8f0;">${m.pollingUnit}</td></tr>
          <tr><td style="padding:6px;border-bottom:1px solid #e2e8f0;font-weight:700;">Status</td><td style="padding:6px;border-bottom:1px solid #e2e8f0;"><strong>${m.status}</strong></td></tr>
        </table>
        <p style="text-align:center;margin-top:20px;">
          <a href="${appUrl}" style="background:#046c4e;color:#fff;text-decoration:none;padding:10px 20px;border-radius:8px;font-weight:700;">Open Member Portal</a>
        </p>
      </div>
      <div style="background:#064e3b;color:#fff;text-align:center;padding:10px;font-size:11px;">
        ${settings.motto} &bull; ${settings.competition}
      </div>
    </div>
  `;
}

// ========== PUBLIC API ROUTES ==========
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    database: USE_PG ? 'postgresql' : 'local-json',
    emailConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
    time: new Date().toISOString()
  });
});

app.get('/api/settings', async (req, res) => {
  try {
    if (USE_PG) {
      const r = await pool.query("SELECT value FROM settings WHERE key = 'app'");
      return res.json(r.rows[0]?.value || DEFAULT_SETTINGS);
    }
    return res.json(readLocalDb().settings || DEFAULT_SETTINGS);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings', async (req, res) => {
  try {
    const updated = { ...DEFAULT_SETTINGS, ...req.body };
    if (USE_PG) {
      await pool.query(
        `INSERT INTO settings (key, value) VALUES ('app', $1)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
        [updated]
      );
    } else {
      const db = readLocalDb();
      db.settings = updated;
      writeLocalDb(db);
    }
    await logAudit('SETTINGS_UPDATED', 'app', 'Directorate branding updated');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/members', async (req, res) => {
  try {
    if (USE_PG) {
      const r = await pool.query('SELECT * FROM members ORDER BY created_at DESC');
      return res.json(r.rows.map(rowToMember));
    }
    return res.json(readLocalDb().members || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/verify/:formNo', async (req, res) => {
  try {
    const formNo = req.params.formNo.trim().toLowerCase();
    let found = null;
    if (USE_PG) {
      const r = await pool.query('SELECT * FROM members WHERE LOWER(form_no) = $1 LIMIT 1', [formNo]);
      if (r.rows[0]) found = rowToMember(r.rows[0]);
    } else {
      found = (readLocalDb().members || []).find((m) => String(m.formNo).toLowerCase() === formNo);
    }
    if (!found) return res.status(404).json({ verified: false, error: 'Member not found' });
    res.json({ verified: true, member: found });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/members', async (req, res) => {
  try {
    const m = req.body;
    if (!m.fullName || !m.phone || !m.lga || !m.ward || !m.pollingUnit) {
      return res.status(400).json({ error: 'Missing required registration fields.' });
    }

    // Duplicate check (Phone or PVC)
    let existing = null;
    if (USE_PG) {
      const dup = await pool.query(
        'SELECT form_no FROM members WHERE phone = $1 OR ($2 <> \'\' AND pvc_no = $2) LIMIT 1',
        [m.phone, m.pvcNo || '']
      );
      existing = dup.rows[0];
    } else {
      const db = readLocalDb();
      existing = db.members.find((x) => x.phone === m.phone || (m.pvcNo && x.pvcNo === m.pvcNo));
    }
    if (existing) {
      return res.status(409).json({
        error: `A member with this Phone No or PVC No is already registered (${existing.form_no || existing.formNo}).`
      });
    }

    const record = {
      id: m.id || 'm_' + Date.now(),
      formNo: m.formNo || `TSA-2026-${String(Date.now()).slice(-4)}`,
      fullName: m.fullName,
      dobDay: m.dobDay || '',
      dobMonth: m.dobMonth || '',
      dobYear: m.dobYear || '',
      phone: m.phone,
      lga: m.lga,
      ward: m.ward,
      pollingUnit: m.pollingUnit,
      pvcNo: m.pvcNo || '',
      acctNo: m.acctNo || '',
      bankName: m.bankName || '',
      role: m.role || '',
      email: m.email || '',
      photo: m.photo || '',
      signatureText: m.signatureText || m.fullName,
      signatureDataUrl: m.signatureDataUrl || '',
      attestDate: m.attestDate || new Date().toISOString().slice(0, 10),
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    if (USE_PG) {
      await pool.query(
        `INSERT INTO members (
          id, form_no, full_name, dob_day, dob_month, dob_year, phone, lga, ward,
          polling_unit, pvc_no, acct_no, bank_name, role, email, photo,
          signature_text, signature_data_url, attest_date, status
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)`,
        [
          record.id, record.formNo, record.fullName, record.dobDay, record.dobMonth, record.dobYear,
          record.phone, record.lga, record.ward, record.pollingUnit, record.pvcNo, record.acctNo,
          record.bankName, record.role, record.email, record.photo, record.signatureText,
          record.signatureDataUrl, record.attestDate, record.status
        ]
      );
    } else {
      const db = readLocalDb();
      db.members.unshift(record);
      writeLocalDb(db);
    }

    await logAudit('MEMBER_REGISTERED', record.formNo, record.fullName);

    // Send confirmation email if email address was provided
    let emailStatus = { sent: false, reason: 'No email provided' };
    if (record.email) {
      emailStatus = await sendEmail({
        to: record.email,
        subject: `Registration Confirmation — ${record.formNo}`,
        html: registrationEmailHtml(record, DEFAULT_SETTINGS)
      });
    }

    res.status(201).json({ member: record, email: emailStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/members/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;
    let member = null;

    if (USE_PG) {
      const r = await pool.query('UPDATE members SET status = $1 WHERE id = $2 RETURNING *', [status, id]);
      if (r.rows[0]) member = rowToMember(r.rows[0]);
    } else {
      const db = readLocalDb();
      const idx = db.members.findIndex((m) => m.id === id);
      if (idx !== -1) {
        db.members[idx].status = status;
        member = db.members[idx];
        writeLocalDb(db);
      }
    }

    if (!member) return res.status(404).json({ error: 'Member not found' });
    await logAudit('STATUS_CHANGED', member.formNo, `Set to ${status}`);

    let emailStatus = { sent: false };
    if (member.email) {
      emailStatus = await sendEmail({
        to: member.email,
        subject: `Membership Status Update: ${status} — ${member.formNo}`,
        html: `<p>Dear <strong>${member.fullName}</strong>,</p><p>Your registration (<strong>${member.formNo}</strong>) status has been updated to: <strong>${status}</strong>.</p>`
      });
    }

    res.json({ member, email: emailStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/members/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (USE_PG) {
      await pool.query('DELETE FROM members WHERE id = $1', [id]);
    } else {
      const db = readLocalDb();
      db.members = db.members.filter((m) => m.id !== id);
      writeLocalDb(db);
    }
    await logAudit('MEMBER_DELETED', id, 'Deleted by admin');
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== ADMIN AUTH, BROADCAST & AUDIT ==========
app.post('/api/admin/login', rateLimit(10, 15 * 60 * 1000), (req, res) => {
  const { username, password } = req.body;
  if (safeEqual(username, ADMIN_USER) && safeEqual(password, ADMIN_PASS)) {
    const token = createAdminToken(username);
    return res.json({ ok: true, username, token });
  }
  res.status(401).json({ ok: false, error: 'Invalid credentials' });
});

app.post('/api/admin/broadcast', async (req, res) => {
  try {
    const { subject, message, recipientIds } = req.body;
    if (!subject || !message) return res.status(400).json({ error: 'Subject and message are required.' });

    const all = USE_PG
      ? (await pool.query('SELECT * FROM members')).rows.map(rowToMember)
      : readLocalDb().members;

    const targets = (recipientIds && recipientIds.length)
      ? all.filter((m) => recipientIds.includes(m.id) && m.email)
      : all.filter((m) => m.email);

    let sent = 0;
    for (const m of targets) {
      const r = await sendEmail({
        to: m.email,
        subject,
        html: `<p>Dear <strong>${m.fullName}</strong>,</p><p>${message.replace(/\n/g, '<br/>')}</p>`
      });
      if (r.sent) sent++;
    }

    await logAudit('BROADCAST_EMAIL', `${targets.length} recipient(s)`, subject);
    res.json({ ok: true, totalTargets: targets.length, sent });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/audit', async (req, res) => {
  try {
    if (USE_PG) {
      const r = await pool.query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100');
      return res.json(r.rows);
    }
    return res.json(readLocalDb().auditLogs || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== START SERVER ==========
initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 TSA Registration Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
