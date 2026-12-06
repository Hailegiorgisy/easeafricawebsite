/**
 * EASE AFRICA — Official Web Application & API Server
 * Designed for Plesk Node.js (Phusion Passenger / Nginx Reverse Proxy)
 * 
 * Features:
 * 1. Authentication & Role-Based Access Control (RBAC) for submissions viewing.
 * 2. SQLite Database with fallback to robust JSON storage in secure/data/.
 * 3. Dedicated endpoints for Contact, AI Demos, and Consultancy RFQs.
 * 4. Nodemailer SMTP alert dispatch.
 * 5. Admin portal at /admin and /admin/login.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const querystring = require('querystring');

require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const auth = require('./auth.js');
const adminPortal = require('./adminPortal.js');

const PORT = process.env.PORT || 3000;
const ALERT_RECIPIENT = process.env.ALERT_RECIPIENT_EMAIL || 'admin@easeafrica.org.et';
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');
const PUBLIC_ROOT = fs.realpathSync(PUBLIC_DIR);

// Ensure data directory exists
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
}

let server = null;
let authStoreReady = false;

function maybeStartServer() {
  if (!authStoreReady || !server || server.listening) return;
  server.listen(PORT, () => {
    console.log('=======================================================');
    console.log(`EASE AFRICA Server running on port ${PORT}`);
    console.log('Authentication & RBAC: ENABLED');
    console.log(`Admin Portal: http://localhost:${PORT}/admin`);
    console.log('=======================================================');
  });
}

function initializeAuthStore(database, useJsonDb) {
  auth.initUsersStore(database, useJsonDb, (err) => {
    if (err) {
      console.error('Authentication store initialization failed:', err.message);
      process.exit(1);
      return;
    }
    authStoreReady = true;
    maybeStartServer();
  });
}

// -----------------------------------------------------------------------------
// Database Layer (SQLite with JSON file fallback)
// -----------------------------------------------------------------------------
let db = null;
let useJsonDb = true;
const JSON_DB_FILE = path.join(DATA_DIR, 'submissions.json');
const USERS_JSON_FILE = path.join(DATA_DIR, 'users.json');
const SQLITE_DB_FILE = path.join(DATA_DIR, 'submissions.sqlite');

if (!fs.existsSync(JSON_DB_FILE)) {
  fs.writeFileSync(JSON_DB_FILE, JSON.stringify([], null, 2), 'utf8');
}

function hasJsonRecords(filePath) {
  if (!fs.existsSync(filePath)) return false;
  const records = JSON.parse(fs.readFileSync(filePath, 'utf8') || '[]');
  if (!Array.isArray(records)) {
    throw new Error(`Expected a JSON array in ${filePath}`);
  }
  return records.length > 0;
}

const preserveJsonStore = !fs.existsSync(SQLITE_DB_FILE) &&
  (hasJsonRecords(USERS_JSON_FILE) || hasJsonRecords(JSON_DB_FILE));

if (preserveJsonStore) {
  console.log('Existing JSON records found; retaining private JSON storage.');
  initializeAuthStore(null, true);
} else {
  try {
    const sqlite3 = require('sqlite3').verbose();
    db = new sqlite3.Database(SQLITE_DB_FILE, (err) => {
      if (!err) {
        useJsonDb = false;
        db.run(`
          CREATE TABLE IF NOT EXISTS submissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            form_type TEXT,
            name TEXT,
            email TEXT,
            organization TEXT,
            phone TEXT,
            subject TEXT,
            domain_or_platform TEXT,
            message TEXT,
            ip_address TEXT,
            email_sent INTEGER DEFAULT 0
          )
        `);
        console.log('SQLite database initialized at:', SQLITE_DB_FILE);
        initializeAuthStore(db, false);
      } else {
        initializeAuthStore(null, true);
      }
    });
  } catch (e) {
    useJsonDb = true;
    console.log('Using robust JSON file database at:', JSON_DB_FILE);
    initializeAuthStore(null, true);
  }
}

function saveSubmission(record, callback) {
  record.created_at = new Date().toISOString();
  
  if (useJsonDb || !db) {
    try {
      const data = JSON.parse(fs.readFileSync(JSON_DB_FILE, 'utf8') || '[]');
      record.id = data.length > 0 ? (data[data.length - 1].id || 0) + 1 : 1;
      data.push(record);
      fs.writeFileSync(JSON_DB_FILE, JSON.stringify(data, null, 2), 'utf8');
      callback(null, record);
    } catch (err) {
      callback(err, null);
    }
  } else {
    const query = `
      INSERT INTO submissions (
        form_type, name, email, organization, phone, subject, domain_or_platform, message, ip_address, email_sent
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      record.form_type || 'contact',
      record.name || '',
      record.email || '',
      record.organization || '',
      record.phone || '',
      record.subject || '',
      record.domain_or_platform || '',
      record.message || '',
      record.ip_address || '',
      record.email_sent ? 1 : 0
    ];
    db.run(query, params, function (err) {
      if (err) return callback(err, null);
      record.id = this.lastID;
      callback(null, record);
    });
  }
}

function getAllSubmissions(callback) {
  if (useJsonDb || !db) {
    try {
      const data = JSON.parse(fs.readFileSync(JSON_DB_FILE, 'utf8') || '[]');
      callback(null, data.slice().reverse());
    } catch (err) {
      callback(err, []);
    }
  } else {
    db.all('SELECT * FROM submissions ORDER BY id DESC', [], (err, rows) => {
      if (err) return callback(err, []);
      callback(null, rows);
    });
  }
}

// -----------------------------------------------------------------------------
// Nodemailer SMTP Notification Dispatch
// -----------------------------------------------------------------------------
let mailer = null;
try {
  const nodemailer = require('nodemailer');
  if (process.env.SMTP_HOST) {
    mailer = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS || ''
      } : undefined
    });
    console.log(`SMTP Mailer active: ${process.env.SMTP_HOST}:${process.env.SMTP_PORT || 587}`);
  }
} catch (e) {
  console.log('Nodemailer not loaded. Submissions will be logged and stored in database.');
}

async function sendNotificationEmail(record) {
  const prefix = record.form_type === 'demo_request'
    ? '[EASE AFRICA DEMO REQUEST]'
    : record.form_type === 'consultancy_rfq'
    ? '[EASE AFRICA CONSULTANCY RFQ]'
    : '[EASE AFRICA CONTACT INQUIRY]';

  const emailSubject = `${prefix} from ${record.name || 'Website Visitor'}`;
  
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 640px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #0f4044; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 18px; font-weight: 700;">EASE AFRICA | Website Submission</h2>
        <p style="margin: 4px 0 0 0; font-size: 13px; opacity: 0.9;">Form Type: <strong>${record.form_type.toUpperCase()}</strong></p>
      </div>
      <div style="padding: 24px; background-color: #ffffff; color: #1e293b;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b; width: 35%;">Date & Time:</td><td style="padding: 8px 0; font-weight: 600;">${record.created_at || new Date().toLocaleString()}</td></tr>
          <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Full Name:</td><td style="padding: 8px 0; font-weight: 600;">${record.name || 'N/A'}</td></tr>
          <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Email Address:</td><td style="padding: 8px 0;"><a href="mailto:${record.email}" style="color: #0f4044; font-weight: 600;">${record.email}</a></td></tr>
          ${record.phone ? `<tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Phone:</td><td style="padding: 8px 0;"><a href="tel:${record.phone}">${record.phone}</a></td></tr>` : ''}
          ${record.organization ? `<tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Organization:</td><td style="padding: 8px 0; font-weight: 600;">${record.organization}</td></tr>` : ''}
          ${record.subject ? `<tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Subject:</td><td style="padding: 8px 0;">${record.subject}</td></tr>` : ''}
          ${record.domain_or_platform ? `<tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px 0; color: #64748b;">Platform / Domain:</td><td style="padding: 8px 0; font-weight: 600; color: #0f4044;">${record.domain_or_platform}</td></tr>` : ''}
        </table>
        <div style="margin-top: 20px; padding: 16px; background-color: #f8fafc; border-radius: 8px; border-left: 4px solid #0f4044;">
          <h4 style="margin: 0 0 6px 0; font-size: 12px; text-transform: uppercase; color: #64748b;">Message / Scope:</h4>
          <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${record.message || 'No additional details provided.'}</p>
        </div>
        <div style="margin-top: 24px; text-align: center;">
          <a href="mailto:${record.email}?subject=RE: ${encodeURIComponent(record.subject || 'EASE AFRICA Inquiry')}" style="background-color: #0f4044; color: #ffffff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-size: 14px; font-weight: 600; display: inline-block;">Reply to ${record.name || 'Sender'}</a>
        </div>
      </div>
      <div style="background-color: #f1f5f9; padding: 12px; font-size: 12px; color: #64748b; text-align: center;">
        EASE AFRICA • Addis Ababa, Ethiopia • ACSO Reg No. 7183
      </div>
    </div>
  `;

  if (!mailer) {
    console.log(`[EMAIL NOTIFICATION (SMTP NOT CONFIGURED)] To: ${ALERT_RECIPIENT} | From: ${record.email} | Name: ${record.name}`);
    return false;
  }

  try {
    await mailer.sendMail({
      from: process.env.MAIL_FROM_ADDRESS || `"EASE AFRICA Website" <${ALERT_RECIPIENT}>`,
      to: ALERT_RECIPIENT,
      replyTo: record.email,
      subject: emailSubject,
      html: htmlBody
    });
    console.log(`Email dispatched to ${ALERT_RECIPIENT}`);
    return true;
  } catch (err) {
    console.error('SMTP sendMail error:', err.message);
    return false;
  }
}

// -----------------------------------------------------------------------------
// Authentication Middleware & Cookie Helper
// -----------------------------------------------------------------------------
function parseCookies(req) {
  const list = {};
  const rc = req.headers.cookie;
  if (!rc) return list;
  rc.split(';').forEach(cookie => {
    const parts = cookie.split('=');
    list[parts.shift().trim()] = decodeURI(parts.join('='));
  });
  return list;
}

function getAuthenticatedUser(req, query = {}) {
  // 1. Check Bearer token in Authorization header
  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    const decoded = auth.verifyToken(token);
    if (decoded) return decoded;
  }

  // 2. Check X-Auth-Token header
  const xToken = req.headers['x-auth-token'];
  if (xToken) {
    const decoded = auth.verifyToken(xToken);
    if (decoded) return decoded;
  }

  // 3. Check Cookie
  const cookies = parseCookies(req);
  if (cookies.auth_token) {
    const decoded = auth.verifyToken(cookies.auth_token);
    if (decoded) return decoded;
  }

  // 4. Check Query Parameter for valid signed JWT Token
  const queryToken = query.token;
  if (queryToken) {
    const decoded = auth.verifyToken(queryToken);
    if (decoded) return decoded;


  }

  return null;
}

// -----------------------------------------------------------------------------
// HTTP Server & Route Handler
// -----------------------------------------------------------------------------
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.mpeg': 'audio/mpeg',
  '.jfif': 'image/jpeg',
  '.json': 'application/json',
  '.ico': 'image/x-icon'
};

server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Auth-Token');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  // Helper to read request body
  function getRequestBody(cb) {
    let bodyText = '';
    req.on('data', chunk => { bodyText += chunk; });
    req.on('end', () => {
      let body = {};
      try {
        const ct = req.headers['content-type'] || '';
        if (ct.includes('application/x-www-form-urlencoded')) {
          body = querystring.parse(bodyText);
        } else {
          body = JSON.parse(bodyText || '{}');
        }
      } catch (e) {
        body = {};
      }
      cb(body);
    });
  }

  // ---------------------------------------------------------------------------
  // Web Admin Routes (/admin, /admin/login, /admin/logout)
  // ---------------------------------------------------------------------------
  if (pathname === '/admin' || pathname === '/admin/' || pathname === '/admin.html') {
    const user = getAuthenticatedUser(req, parsedUrl.query);
    if (!user) {
      res.statusCode = 302;
      res.setHeader('Location', '/admin/login');
      return res.end();
    }

    getAllSubmissions((err, allSubmissions) => {
      if (err) {
        res.statusCode = 500;
        return res.end('Database error reading submissions.');
      }

      // Enforce RBAC filtering
      const filtered = auth.filterSubmissionsForUser(user, allSubmissions);

      if (user.role === auth.ROLES.ADMIN) {
        auth.getAllUsers(db, useJsonDb, (uErr, users) => {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(adminPortal.renderDashboardHtml(user, filtered, users));
        });
      } else {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(adminPortal.renderDashboardHtml(user, filtered, []));
      }
    });
    return;
  }

  if (pathname === '/admin/login') {
    if (req.method === 'GET') {
      const user = getAuthenticatedUser(req, parsedUrl.query);
      if (user) {
        res.statusCode = 302;
        res.setHeader('Location', '/admin');
        return res.end();
      }
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.end(adminPortal.renderLoginHtml(parsedUrl.query.error || ''));
    }

    if (req.method === 'POST') {
      getRequestBody(body => {
        const { username, password } = body;
        auth.findUserByUsername(db, useJsonDb, username || '', (err, user) => {
          if (err || !user || !user.is_active || !auth.verifyPassword(password || '', user.password_hash, user.salt)) {
            res.statusCode = 302;
            res.setHeader('Location', '/admin/login?error=' + encodeURIComponent('Invalid username or password'));
            return res.end();
          }

          const token = auth.signToken({
            userId: user.id,
            username: user.username,
            full_name: user.full_name,
            role: user.role
          });

          res.statusCode = 302;
          res.setHeader('Set-Cookie', `auth_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`);
          res.setHeader('Location', '/admin');
          return res.end();
        });
      });
      return;
    }
  }

  if (pathname === '/admin/logout') {
    res.statusCode = 302;
    res.setHeader('Set-Cookie', `auth_token=; Path=/; HttpOnly; Max-Age=0`);
    res.setHeader('Location', '/admin/login');
    return res.end();
  }

  // ---------------------------------------------------------------------------
  // JSON API Authentication Endpoints
  // ---------------------------------------------------------------------------
  if (pathname === '/api/auth/login' && req.method === 'POST') {
    getRequestBody(body => {
      const { username, password } = body;
      res.setHeader('Content-Type', 'application/json');

      auth.findUserByUsername(db, useJsonDb, username || '', (err, user) => {
        if (err || !user || !user.is_active || !auth.verifyPassword(password || '', user.password_hash, user.salt)) {
          res.statusCode = 401;
          return res.end(JSON.stringify({ success: false, message: 'Invalid username or password' }));
        }

        const token = auth.signToken({
          userId: user.id,
          username: user.username,
          full_name: user.full_name,
          role: user.role
        });

        res.statusCode = 200;
        res.setHeader('Set-Cookie', `auth_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`);
        return res.end(JSON.stringify({
          success: true,
          token,
          user: {
            id: user.id,
            username: user.username,
            full_name: user.full_name,
            role: user.role,
            email: user.email
          }
        }));
      });
    });
    return;
  }

  if (pathname === '/api/auth/logout' && req.method === 'POST') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Set-Cookie', `auth_token=; Path=/; HttpOnly; Max-Age=0`);
    return res.end(JSON.stringify({ success: true, message: 'Logged out successfully' }));
  }

  if (pathname === '/api/auth/me' && req.method === 'GET') {
    const user = getAuthenticatedUser(req, parsedUrl.query);
    res.setHeader('Content-Type', 'application/json');
    if (!user) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ success: false, message: 'Not authenticated' }));
    }
    res.statusCode = 200;
    return res.end(JSON.stringify({
      success: true,
      user: {
        userId: user.userId,
        username: user.username,
        full_name: user.full_name,
        role: user.role,
        allowed_categories: auth.ROLE_PERMISSIONS[user.role] || []
      }
    }));
  }

  if (pathname === '/api/auth/change-password' && req.method === 'POST') {
    const user = getAuthenticatedUser(req, parsedUrl.query);
    res.setHeader('Content-Type', 'application/json');
    if (!user || !user.userId) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ success: false, message: 'Authentication required' }));
    }

    getRequestBody(body => {
      const { current_password, new_password } = body;
      if (!current_password || !new_password || new_password.length < 6) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ success: false, message: 'Valid current password and new password (min 6 chars) required.' }));
      }

      auth.findUserById(db, useJsonDb, user.userId, (err, dbUser) => {
        if (err || !dbUser || !auth.verifyPassword(current_password, dbUser.password_hash, dbUser.salt)) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ success: false, message: 'Current password is incorrect.' }));
        }

        auth.updateUserPassword(db, useJsonDb, user.userId, new_password, (pErr) => {
          if (pErr) {
            res.statusCode = 500;
            return res.end(JSON.stringify({ success: false, message: 'Could not update password.' }));
          }
          res.statusCode = 200;
          return res.end(JSON.stringify({ success: true, message: 'Password updated successfully.' }));
        });
      });
    });
    return;
  }

  // ---------------------------------------------------------------------------
  // User Management (Admin Only)
  // ---------------------------------------------------------------------------
  if (pathname === '/api/users' && req.method === 'GET') {
    const user = getAuthenticatedUser(req, parsedUrl.query);
    res.setHeader('Content-Type', 'application/json');
    if (!user || user.role !== auth.ROLES.ADMIN) {
      res.statusCode = 403;
      return res.end(JSON.stringify({ success: false, message: 'Super Admin access required.' }));
    }

    auth.getAllUsers(db, useJsonDb, (err, users) => {
      if (err) {
        res.statusCode = 500;
        return res.end(JSON.stringify({ error: err.message }));
      }
      res.statusCode = 200;
      return res.end(JSON.stringify(users));
    });
    return;
  }

  if (pathname === '/api/users' && req.method === 'POST') {
    const user = getAuthenticatedUser(req, parsedUrl.query);
    res.setHeader('Content-Type', 'application/json');
    if (!user || user.role !== auth.ROLES.ADMIN) {
      res.statusCode = 403;
      return res.end(JSON.stringify({ success: false, message: 'Super Admin access required.' }));
    }

    getRequestBody(body => {
      const { username, full_name, email, role, password } = body;
      if (!username || !password || !email || !full_name) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ success: false, message: 'Username, full name, email, and password are required.' }));
      }

      auth.createUser(db, useJsonDb, { username, full_name, email, role, password }, (err, created) => {
        if (err) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ success: false, message: err.message }));
        }
        res.statusCode = 201;
        return res.end(JSON.stringify({ success: true, user: created }));
      });
    });
    return;
  }

  // ---------------------------------------------------------------------------
  // Submissions Retrieval (Protected by RBAC)
  // ---------------------------------------------------------------------------
  if (pathname === '/api/submissions') {
    const user = getAuthenticatedUser(req, parsedUrl.query);
    const acceptHtml = req.headers.accept && req.headers.accept.includes('text/html');

    if (!user) {
      if (acceptHtml) {
        res.statusCode = 302;
        res.setHeader('Location', '/admin/login');
        return res.end();
      }
      res.statusCode = 401;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({
        success: false,
        message: 'Authentication required. Please log in or pass an Authorization Bearer token.'
      }));
    }

    getAllSubmissions((err, allRows) => {
      if (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify({ error: err.message }));
      }

      // Enforce RBAC category filtering
      let rows = auth.filterSubmissionsForUser(user, allRows);

      // Support optional category sub-filter if requested and permitted
      if (parsedUrl.query.category && parsedUrl.query.category !== 'all') {
        const cat = parsedUrl.query.category;
        if (!auth.canAccessCategory(user.role, cat)) {
          res.statusCode = 403;
          res.setHeader('Content-Type', 'application/json');
          return res.end(JSON.stringify({
            success: false,
            message: `Forbidden: Your role (${user.role}) is not authorized to access '${cat}' submissions.`
          }));
        }
        rows = rows.filter(r => r.form_type === cat);
      }

      // Return HTML portal or JSON based on request
      if (acceptHtml && parsedUrl.query.format !== 'json') {
        if (user.role === auth.ROLES.ADMIN) {
          auth.getAllUsers(db, useJsonDb, (uErr, users) => {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(adminPortal.renderDashboardHtml(user, rows, users));
          });
        } else {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(adminPortal.renderDashboardHtml(user, rows, []));
        }
        return;
      }

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({
        authenticated_user: { username: user.username, role: user.role },
        count: rows.length,
        submissions: rows
      }, null, 2));
    });
    return;
  }

  // ---------------------------------------------------------------------------
  // Public Form Submissions Endpoints
  // ---------------------------------------------------------------------------
  if (pathname === '/api/contact' && req.method === 'POST') {
    getRequestBody(body => {
      res.setHeader('Content-Type', 'application/json');
      const { name, email, subject, message } = body;
      if (!name || !email || !message) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ success: false, message: 'Full name, email, and message are required.' }));
      }
      const record = { form_type: 'contact', name, email, organization: '', phone: '', subject: subject || 'General Inquiry', domain_or_platform: '', message, ip_address: clientIp };
      sendNotificationEmail(record).then(sent => {
        record.email_sent = sent;
        saveSubmission(record, (err, saved) => {
          if (err) { res.statusCode = 500; return res.end(JSON.stringify({ success: false, message: 'Database error.' })); }
          res.statusCode = 200;
          return res.end(JSON.stringify({ success: true, message: 'Thank you for reaching out to EASE AFRICA. Your message has been received, and our team will contact you shortly.', id: saved.id }));
        });
      });
    });
    return;
  }

  if (pathname === '/api/demo-request' && req.method === 'POST') {
    getRequestBody(body => {
      res.setHeader('Content-Type', 'application/json');
      const { name, email, organization, platform, notes } = body;
      if (!name || !email) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ success: false, message: 'Full name and official email address are required.' }));
      }
      const record = { form_type: 'demo_request', name, email, organization: organization || '', phone: '', subject: `Demo: ${platform || 'Healthcare AI Platform'}`, domain_or_platform: platform || 'Not Specified', message: notes || '', ip_address: clientIp };
      sendNotificationEmail(record).then(sent => {
        record.email_sent = sent;
        saveSubmission(record, (err, saved) => {
          if (err) { res.statusCode = 500; return res.end(JSON.stringify({ success: false, message: 'Database error.' })); }
          res.statusCode = 200;
          return res.end(JSON.stringify({ success: true, message: 'Your platform demonstration request has been submitted. Dr. Matyas Demesew and the EASE AFRICA AI team will reach out shortly.', id: saved.id }));
        });
      });
    });
    return;
  }

  if (pathname === '/api/consultancy-inquiry' && req.method === 'POST') {
    getRequestBody(body => {
      res.setHeader('Content-Type', 'application/json');
      const { name, organization, email, phone, domain, details } = body;
      if (!name || !email || !organization) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ success: false, message: 'Contact name, organization, and official email address are required.' }));
      }
      const record = { form_type: 'consultancy_rfq', name, email, organization, phone: phone || '', subject: `Consultancy RFQ: ${domain || 'Advisory Services'}`, domain_or_platform: domain || 'Advisory Practice', message: details || '', ip_address: clientIp };
      sendNotificationEmail(record).then(sent => {
        record.email_sent = sent;
        saveSubmission(record, (err, saved) => {
          if (err) { res.statusCode = 500; return res.end(JSON.stringify({ success: false, message: 'Database error.' })); }
          res.statusCode = 200;
          return res.end(JSON.stringify({ success: true, message: 'Terms of Reference inquiry received. Dr. Haile-Giorgis Yirgu and our advisory desk will review and respond with preliminary technical feedback within 24 hours.', id: saved.id }));
        });
      });
    });
    return;
  }

  if (pathname === '/api/newsletter' && req.method === 'POST') {
    getRequestBody(body => {
      res.setHeader('Content-Type', 'application/json');
      const email = String(body.email || '').trim();
      const focus = String(body.focus || 'Quarterly Impact Briefings').trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ success: false, message: 'Please provide a valid email address.' }));
      }
      const record = {
        form_type: 'newsletter',
        name: body.name ? String(body.name).trim() : 'Newsletter Subscriber',
        email,
        organization: body.organization ? String(body.organization).trim() : '',
        phone: '',
        subject: `Newsletter Signup: ${focus}`,
        domain_or_platform: focus,
        message: `Subscribed to ${focus}`,
        ip_address: clientIp
      };
      sendNotificationEmail(record).then(sent => {
        record.email_sent = sent;
        saveSubmission(record, (err, saved) => {
          if (err) { res.statusCode = 500; return res.end(JSON.stringify({ success: false, message: 'Database error.' })); }
          res.statusCode = 200;
          return res.end(JSON.stringify({ success: true, message: 'Subscribed! You will receive EASE AFRICA quarterly impact briefings and training cohort updates.', id: saved.id }));
        });
      });
    });
    return;
  }

  if (pathname === '/api/health') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({
      status: 'ok',
      organization: 'EASE AFRICA',
      database: useJsonDb ? 'json_file' : 'sqlite',
      auth: 'rbac_enabled',
      smtp_ready: Boolean(mailer),
      timestamp: new Date().toISOString()
    }));
  }

  // ---------------------------------------------------------------------------
  // Static File Serving
  // ---------------------------------------------------------------------------
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch (e) {
    res.statusCode = 400;
    return res.end('Invalid request path.');
  }
  let safePath = decoded.replace(/\\/g, '/');
  if (safePath === '/' || safePath === '') safePath = '/index.html';

  // Alias /assets/ or /Ease_Africa_files/ to /Ease Africa_files/
  if (safePath.startsWith('/assets/')) {
    safePath = safePath.replace('/assets/', '/Ease Africa_files/');
  } else if (safePath.startsWith('/Ease_Africa_files/')) {
    safePath = safePath.replace('/Ease_Africa_files/', '/Ease Africa_files/');
  }

  function resolvePublicPath(requestPath) {
    const relativePath = requestPath.replace(/^[/\\]+/, '');
    const resolvedPath = path.resolve(PUBLIC_DIR, relativePath);
    const relativeToRoot = path.relative(PUBLIC_DIR, resolvedPath);
    if (relativeToRoot === '..' ||
        relativeToRoot.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relativeToRoot)) {
      return null;
    }
    return resolvedPath;
  }

  let filePath = resolvePublicPath(safePath);
  if (!filePath) {
    res.statusCode = 404;
    return res.end('Not Found');
  }

  // Fallback: If not found, check inside Ease Africa_files by filename
  if (!fs.existsSync(filePath)) {
    const baseName = path.basename(safePath);
    const altPath = resolvePublicPath(`/Ease Africa_files/${baseName}`);
    if (altPath && fs.existsSync(altPath)) {
      filePath = altPath;
    }
  }

  if (!path.extname(filePath) && !fs.existsSync(filePath)) {
    const htmlPath = resolvePublicPath(`${safePath}.html`);
    if (htmlPath && fs.existsSync(htmlPath)) filePath = htmlPath;
  }

  fs.realpath(filePath, (realPathErr, realFilePath) => {
    const relativeToRoot = realPathErr ? '' : path.relative(PUBLIC_ROOT, realFilePath);
    if (realPathErr ||
        relativeToRoot === '..' ||
        relativeToRoot.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relativeToRoot)) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.end('<h1>404 Not Found</h1><p>The requested file does not exist on EASE AFRICA server.</p>');
    }

    fs.stat(realFilePath, (statErr, stats) => {
      if (statErr || !stats.isFile()) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.end('<h1>404 Not Found</h1><p>The requested file does not exist on EASE AFRICA server.</p>');
      }

      const ext = path.extname(realFilePath).toLowerCase();
      const contentType = mimeTypes[ext] || 'application/octet-stream';

      res.statusCode = 200;
      res.setHeader('Content-Type', contentType);
      fs.createReadStream(realFilePath).pipe(res);
    });
  });
});

maybeStartServer();
