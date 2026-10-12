# EASE AFRICA — Plesk Node.js Deployment & RBAC Authentication Guide

This guide walks you through deploying the complete EASE AFRICA multi-page website with its secure **Node.js backend, Authentication system, and Role-Based Access Control (RBAC)** on **Plesk Obsidian / Onyx**.

---

## 1. What's Included in the Architecture
1. **Public Web Application**:
   - `index.html`: Institutional profile, executive leadership, programs, and general contact form.
   - `ai-solutions.html`: Sovereign AI platforms (HEPAI, SmartCare Adhere-ET, NLP Bots) and Technical Demo request form.
   - `consultancy.html`: Commercial advisory arm (ACSO Proclamation 1113/2019) and ToR / RFQ inquiry form.
   - `Ease Africa_files/`: Optimized CSS stylesheets, fonts, and photography assets.
2. **Backend Server (`server.js`)**:
   - Dedicated public POST API endpoints (`/api/contact`, `/api/demo-request`, `/api/consultancy-inquiry`).
   - SQLite database (`data/submissions.sqlite`) with automatic failover to JSON storage (`data/submissions.json`).
   - SMTP email notifications via `nodemailer`.
3. **Authentication & RBAC (`auth.js` & `adminPortal.js`)**:
   - Native PBKDF2 password hashing (100,000 iterations) with cryptographic salts.
   - Cryptographic JWT session tokens (HMAC-SHA256) with 24-hour expiration.
   - Multi-role permission enforcement: users only see submissions relevant to their operational domain.
   - Full management portal at `/admin` with interactive tables, search, detail modals, CSV export, and password management.

---

## 2. Role-Based Access Control (RBAC) Matrix

| Role Identifier | Role Display Name | Accessible Submission Categories | User Management |
| :--- | :--- | :--- | :--- |
| **`admin`** | **Super Admin** (Dr. Matyas Demesew) | **ALL Categories**: Contact Inquiries, AI Platform Demos, Consultancy RFQs | Full Access (Create, View, Assign Roles) |
| **`consultancy_lead`** | **Commercial Advisory Lead** (Dr. Haile-Giorgis Yirgu) | **Consultancy RFQs Only** (Terms of Reference, advisory requests) | Denied |
| **`tech_lead`** | **AI Solutions Lead** | **AI Platform Demos Only** (HEPAI, SmartCare Adhere-ET, NLP Bots) | Denied |
| **`viewer`** | **Staff / Front Office** | **General Contact Only** (Public messages from `index.html`) | Denied |

---

## 3. Pre-Seeded Default Accounts

Upon first launch, the server automatically seeds the following operational accounts:

| Username / Email | Initial Password | Role | Primary Operational Scope |
| :--- | :--- | :--- | :--- |
| **`admin`** | `admin1234!` | `admin` | Executive Director — All submissions, system config & user creation |
| **`haile`** | `consultancy1234!` | `consultancy_lead` | Consultancy Arm Lead — Commercial ToRs & RFQs |
| **`aiteam`** | `aiteam1234!` | `tech_lead` | AI Research Lead — Platform walkthrough & demo requests |
| **`staff`** | `staff1234!` | `viewer` | Communications Desk — General public messages |

> **Security Recommendation**: Change initial passwords immediately upon deployment using the **"Password"** button in the portal navigation bar or through `.env`.

---

## 4. Plesk Deployment in 5 Steps

### Step 1: Upload Files
1. Log in to your **Plesk Control Panel**.
2. Go to **Websites & Domains** > **easeafrica.org.et** (or your target domain) > **File Manager**.
3. Upload and extract `easeafrica_website_nodejs_rbac.zip` into `/httpdocs`.
4. Verify files present:
   - `server.js`
   - `auth.js`
   - `adminPortal.js`
   - `package.json`
   - `.env.example`
   - `index.html`, `ai-solutions.html`, `consultancy.html`
   - `Ease Africa_files/`
   - `data/`

### Step 2: Enable & Configure Node.js in Plesk
1. Under your domain, click the **Node.js** icon.
2. If disabled, click **Enable Node.js**.
3. Set the following parameters:
   - **Node.js Version**: `18.x` or `20.x` (LTS)
   - **Application Mode**: `production`
   - **Application Root**: `/httpdocs`
   - **Document Root**: `/httpdocs`
   - **Application Startup File**: `server.js`

### Step 3: Run NPM Install
1. In the Plesk Node.js screen, click the **"NPM Install"** button.
2. Plesk will install `express`, `nodemailer`, `cors`, `dotenv`, and `sqlite3` automatically.

### Step 4: Configure SMTP & Environment Variables
In Plesk File Manager, copy or rename `.env.example` to `.env` (or configure Environment Variables in Plesk Node.js settings):

```env
PORT=3000
NODE_ENV=production

# JWT Authentication Secret (Change to any secure random passphrase)
JWT_SECRET=easeafrica_secure_secret_key_2026_acso_7183

# SMTP Mail Server (Plesk domain mail server or external SMTP)
SMTP_HOST=localhost
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=admin@easeafrica.org.et
SMTP_PASS=YourEmailPasswordHere
ALERT_RECIPIENT_EMAIL=admin@easeafrica.org.et
MAIL_FROM_ADDRESS="EASE AFRICA Portal" <admin@easeafrica.org.et>

```

### Step 5: Restart the Application
1. Click **"Restart App"** in the Plesk Node.js screen.
2. Visit `https://easeafrica.org.et/admin` in your browser.
3. Sign in using `admin` / `admin1234!` (or your team account).

---

## 5. Portal Usage & Administrative Features

- **Access URL**: `https://easeafrica.org.et/admin`
- **Automatic Role Filtering**: The portal displays only submissions authorized for the logged-in role.
- **Search & Detail Modal**: Type any sender name, organization, or keyword to filter records live; click **View** to inspect full ToRs or messages.
- **Exporting Records**: Click **Download CSV** to export filtered records directly into Excel or Google Sheets.
- **User Management (Super Admin)**:
  - Click the **👥 Team & RBAC Users** tab.
  - Click **+ Add User** to register new staff with specific access boundaries (`admin`, `consultancy_lead`, `tech_lead`, or `viewer`).
- **Changing Passwords**: Any user can click the **Password** button in the header to update their credentials at any time.
