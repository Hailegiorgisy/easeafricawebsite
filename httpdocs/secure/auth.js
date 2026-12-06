/**
 * EASE AFRICA — Authentication & Role-Based Access Control (RBAC) Module
 * Zero external dependencies: Uses Node.js native 'crypto' for PBKDF2 hashing & JWT tokens.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET, 'utf8') < 32) {
  throw new Error('JWT_SECRET must be configured with at least 32 bytes.');
}
const TOKEN_EXPIRY_HOURS = 24;

// Roles Definition
const ROLES = {
  ADMIN: 'admin',
  CONSULTANCY_LEAD: 'consultancy_lead',
  TECH_LEAD: 'tech_lead',
  VIEWER: 'viewer'
};

// Category Permissions per Role
const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: ['contact', 'demo_request', 'consultancy_rfq'],
  [ROLES.CONSULTANCY_LEAD]: ['consultancy_rfq'],
  [ROLES.TECH_LEAD]: ['demo_request'],
  [ROLES.VIEWER]: ['contact']
};

// -----------------------------------------------------------------------------
// Cryptographic Password Hashing (PBKDF2)
// -----------------------------------------------------------------------------
function hashPassword(password, salt) {
  if (!salt) {
    salt = crypto.randomBytes(16).toString('hex');
  }
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return { hash, salt };
}

function verifyPassword(password, hash, salt) {
  const verifyHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  const storedHash = Buffer.from(hash, 'hex');
  const candidateHash = Buffer.from(verifyHash, 'hex');
  return storedHash.length === candidateHash.length &&
    crypto.timingSafeEqual(storedHash, candidateHash);
}

// -----------------------------------------------------------------------------
// Self-Contained JWT (JSON Web Token) Implementation
// -----------------------------------------------------------------------------
function base64UrlEncode(str) {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) {
    str += '=';
  }
  return Buffer.from(str, 'base64').toString('utf8');
}

function signToken(payload) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  
  const exp = Math.floor(Date.now() / 1000) + (TOKEN_EXPIRY_HOURS * 3600);
  const fullPayload = { ...payload, exp, iat: Math.floor(Date.now() / 1000) };
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));

  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

function verifyToken(token) {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, signature] = parts;
    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${encodedHeader}.${encodedPayload}`)
      .digest('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(encodedPayload));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null; // Token expired
    }

    return payload;
  } catch (e) {
    return null;
  }
}

// -----------------------------------------------------------------------------
// RBAC Permission Helpers
// -----------------------------------------------------------------------------
function canAccessCategory(role, category) {
  if (role === ROLES.ADMIN) return true;
  const allowed = ROLE_PERMISSIONS[role] || [];
  return allowed.includes(category);
}

function filterSubmissionsForUser(user, submissions) {
  if (!user) return [];
  if (user.role === ROLES.ADMIN) return submissions;
  const allowed = ROLE_PERMISSIONS[user.role] || [];
  return submissions.filter(s => allowed.includes(s.form_type));
}

// -----------------------------------------------------------------------------
// User Store (SQLite + JSON File Storage)
// -----------------------------------------------------------------------------
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, 'data');
const USERS_JSON_FILE = path.join(DATA_DIR, 'users.json');

function initUsersStore(db, useJsonDb, callback) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (useJsonDb || !db) {
    if (!fs.existsSync(USERS_JSON_FILE)) {
      fs.writeFileSync(USERS_JSON_FILE, JSON.stringify([], null, 2), 'utf8');
    }
    seedDefaultUsers(db, true, callback);
  } else {
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT NOT NULL,
        full_name TEXT NOT NULL,
        role TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) {
        console.error('Error creating users table in SQLite:', err);
        return callback(err);
      }
      seedDefaultUsers(db, false, callback);
    });
  }
}

function seedDefaultUsers(db, useJsonDb, callback) {
  const defaultAccounts = [
    {
      username: 'admin',
      email: 'matyas.demesew@easeafrica.org.et',
      full_name: 'Dr. Matyas Demesew Mengesha',
      role: ROLES.ADMIN,
      password: process.env.ADMIN_DEFAULT_PASSWORD
    },
    {
      username: 'haile',
      email: 'hailegiorgis.yirgu@easeafrica.org.et',
      full_name: 'Dr. Haile-Giorgis Yirgu',
      role: ROLES.CONSULTANCY_LEAD,
      password: process.env.CONSULTANCY_DEFAULT_PASSWORD
    },
    {
      username: 'aiteam',
      email: 'ai.desk@easeafrica.org.et',
      full_name: 'EASE AFRICA AI Engineering Desk',
      role: ROLES.TECH_LEAD,
      password: process.env.AITEAM_DEFAULT_PASSWORD
    },
    {
      username: 'staff',
      email: 'admin@easeafrica.org.et',
      full_name: 'Front Office & Communications Staff',
      role: ROLES.VIEWER,
      password: process.env.STAFF_DEFAULT_PASSWORD
    }
  ];

  if (useJsonDb || !db) {
    try {
      let users = JSON.parse(fs.readFileSync(USERS_JSON_FILE, 'utf8') || '[]');
      if (users.length === 0) {
        const missingPasswords = defaultAccounts
          .filter(account => typeof account.password !== 'string' || account.password.length < 16)
          .map(account => account.username);
        if (missingPasswords.length > 0) {
          throw new Error(`Set a unique password of at least 16 characters for: ${missingPasswords.join(', ')}`);
        }
        users = defaultAccounts.map((acc, index) => {
          const { hash, salt } = hashPassword(acc.password);
          return {
            id: index + 1,
            username: acc.username,
            email: acc.email,
            full_name: acc.full_name,
            role: acc.role,
            password_hash: hash,
            salt: salt,
            is_active: 1,
            created_at: new Date().toISOString()
          };
        });
        fs.writeFileSync(USERS_JSON_FILE, JSON.stringify(users, null, 2), 'utf8');
        console.log('Default RBAC users seeded into JSON store.');
      }
      if (callback) callback(null);
    } catch (err) {
      if (callback) callback(err);
    }
  } else {
    db.get('SELECT COUNT(*) as count FROM users', [], (err, row) => {
      if (err) return callback && callback(err);
      if (row && row.count === 0) {
        const missingPasswords = defaultAccounts
          .filter(account => typeof account.password !== 'string' || account.password.length < 16)
          .map(account => account.username);
        if (missingPasswords.length > 0) {
          return callback && callback(new Error(
            `Set a unique password of at least 16 characters for: ${missingPasswords.join(', ')}`
          ));
        }
        const stmt = db.prepare(`
          INSERT INTO users (username, email, full_name, role, password_hash, salt, is_active)
          VALUES (?, ?, ?, ?, ?, ?, 1)
        `);
        defaultAccounts.forEach(acc => {
          const { hash, salt } = hashPassword(acc.password);
          stmt.run(acc.username, acc.email, acc.full_name, acc.role, hash, salt);
        });
        stmt.finalize();
        console.log('Default RBAC users seeded into SQLite table.');
      }
      if (callback) callback(null);
    });
  }
}

function findUserByUsername(db, useJsonDb, username, callback) {
  if (useJsonDb || !db) {
    try {
      const users = JSON.parse(fs.readFileSync(USERS_JSON_FILE, 'utf8') || '[]');
      const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === username.toLowerCase());
      callback(null, user || null);
    } catch (err) {
      callback(err, null);
    }
  } else {
    db.get(
      'SELECT * FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)',
      [username, username],
      (err, row) => {
        if (err) return callback(err, null);
        callback(null, row || null);
      }
    );
  }
}

function findUserById(db, useJsonDb, id, callback) {
  if (useJsonDb || !db) {
    try {
      const users = JSON.parse(fs.readFileSync(USERS_JSON_FILE, 'utf8') || '[]');
      const user = users.find(u => u.id === parseInt(id, 10));
      callback(null, user || null);
    } catch (err) {
      callback(err, null);
    }
  } else {
    db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
      if (err) return callback(err, null);
      callback(null, row || null);
    });
  }
}

function getAllUsers(db, useJsonDb, callback) {
  if (useJsonDb || !db) {
    try {
      const users = JSON.parse(fs.readFileSync(USERS_JSON_FILE, 'utf8') || '[]');
      // Strip out hash & salt
      const safeUsers = users.map(u => ({
        id: u.id,
        username: u.username,
        email: u.email,
        full_name: u.full_name,
        role: u.role,
        is_active: u.is_active,
        created_at: u.created_at
      }));
      callback(null, safeUsers);
    } catch (err) {
      callback(err, []);
    }
  } else {
    db.all('SELECT id, username, email, full_name, role, is_active, created_at FROM users ORDER BY id ASC', [], (err, rows) => {
      if (err) return callback(err, []);
      callback(null, rows);
    });
  }
}

function createUser(db, useJsonDb, userData, callback) {
  const { username, email, full_name, role, password } = userData;
  const { hash, salt } = hashPassword(password);

  if (useJsonDb || !db) {
    try {
      const users = JSON.parse(fs.readFileSync(USERS_JSON_FILE, 'utf8') || '[]');
      if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        return callback(new Error('Username already exists'), null);
      }
      const newUser = {
        id: users.length > 0 ? (users[users.length - 1].id || 0) + 1 : 1,
        username,
        email,
        full_name,
        role: role || ROLES.VIEWER,
        password_hash: hash,
        salt,
        is_active: 1,
        created_at: new Date().toISOString()
      };
      users.push(newUser);
      fs.writeFileSync(USERS_JSON_FILE, JSON.stringify(users, null, 2), 'utf8');
      callback(null, { id: newUser.id, username, email, full_name, role: newUser.role });
    } catch (err) {
      callback(err, null);
    }
  } else {
    const query = `
      INSERT INTO users (username, email, full_name, role, password_hash, salt, is_active)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `;
    db.run(query, [username, email, full_name, role || ROLES.VIEWER, hash, salt], function(err) {
      if (err) return callback(err, null);
      callback(null, { id: this.lastID, username, email, full_name, role });
    });
  }
}

function updateUserPassword(db, useJsonDb, userId, newPassword, callback) {
  const { hash, salt } = hashPassword(newPassword);

  if (useJsonDb || !db) {
    try {
      const users = JSON.parse(fs.readFileSync(USERS_JSON_FILE, 'utf8') || '[]');
      const user = users.find(u => u.id === parseInt(userId, 10));
      if (!user) return callback(new Error('User not found'));
      user.password_hash = hash;
      user.salt = salt;
      fs.writeFileSync(USERS_JSON_FILE, JSON.stringify(users, null, 2), 'utf8');
      callback(null);
    } catch (err) {
      callback(err);
    }
  } else {
    db.run('UPDATE users SET password_hash = ?, salt = ? WHERE id = ?', [hash, salt, userId], (err) => {
      callback(err);
    });
  }
}

module.exports = {
  ROLES,
  ROLE_PERMISSIONS,
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  canAccessCategory,
  filterSubmissionsForUser,
  initUsersStore,
  findUserByUsername,
  findUserById,
  getAllUsers,
  createUser,
  updateUserPassword
};
