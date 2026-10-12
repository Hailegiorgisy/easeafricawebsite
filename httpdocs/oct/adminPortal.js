/**
 * EASE AFRICA — Admin Portal & RBAC UI Renderer
 * Generates the responsive login screen and role-based management dashboard.
 */

const { ROLES, ROLE_PERMISSIONS } = require('./auth.js');

function getRoleBadge(role) {
  switch (role) {
    case ROLES.ADMIN:
      return '<span style="background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">Super Admin</span>';
    case ROLES.CONSULTANCY_LEAD:
      return '<span style="background: #fffbeb; color: #b45309; border: 1px solid #fde68a; padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">Consultancy Lead</span>';
    case ROLES.TECH_LEAD:
      return '<span style="background: #f0f9ff; color: #0369a1; border: 1px solid #bae6fd; padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">AI Solutions Lead</span>';
    case ROLES.VIEWER:
    default:
      return '<span style="background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">Staff Viewer</span>';
  }
}

function getCategoryBadge(type) {
  switch (type) {
    case 'demo_request':
      return '<span style="background: #e0f2fe; color: #0369a1; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 700;">AI DEMO</span>';
    case 'consultancy_rfq':
      return '<span style="background: #fef3c7; color: #92400e; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 700;">CONSULTANCY RFQ</span>';
    case 'contact':
    default:
      return '<span style="background: #f1f5f9; color: #475569; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 700;">CONTACT</span>';
  }
}

function renderLoginHtml(errorMessage = '') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>EASE AFRICA — Portal Authentication</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="/Ease Africa_files/easeafrica-logo.png">
  <style>
    :root {
      --primary: #0f4044;
      --primary-hover: #0c3336;
      --secondary: #d97706;
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --text: #0f172a;
      --muted: #64748b;
      --border: #e2e8f0;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    body { background: var(--bg); color: var(--text); min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .card { background: var(--card-bg); width: 100%; max-width: 440px; border-radius: 20px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01); border: 1px solid var(--border); overflow: hidden; }
    .header { background: linear-gradient(135deg, #0f4044 0%, #16565c 100%); color: white; padding: 32px 28px; text-align: center; }
    .logo-box { width: 56px; height: 56px; background: white; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 14px; box-shadow: 0 4px 10px rgba(0,0,0,0.15); }
    .logo-box img { max-width: 44px; max-height: 44px; object-contain: contain; }
    .header h1 { font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
    .header p { font-size: 13px; opacity: 0.85; margin-top: 4px; }
    .body { padding: 32px 28px; }
    .form-group { margin-bottom: 18px; }
    .form-group label { display: block; font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.04em; }
    .input { width: 100%; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--border); font-size: 14px; background: #fcfdfe; transition: all 0.2s; outline: none; }
    .input:focus { border-color: var(--primary); background: #ffffff; box-shadow: 0 0 0 3px rgba(15, 64, 68, 0.15); }
    .btn { width: 100%; padding: 13px; background: var(--primary); color: white; border: none; border-radius: 12px; font-size: 14px; font-weight: 600; cursor: pointer; transition: background 0.2s; margin-top: 6px; }
    .btn:hover { background: var(--primary-hover); }
    .error-box { background: #fee2e2; color: #991b1b; padding: 12px 14px; border-radius: 10px; font-size: 13px; margin-bottom: 20px; border: 1px solid #fecaca; }
    .roles-info { margin-top: 24px; padding-top: 20px; border-top: 1px solid #f1f5f9; font-size: 12px; color: var(--muted); }
    .roles-title { font-weight: 600; color: #334155; margin-bottom: 6px; }
    .roles-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .role-item { background: #f8fafc; padding: 6px 8px; border-radius: 6px; border: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="logo-box">
        <img src="/Ease Africa_files/easeafrica-logo.png" alt="EASE AFRICA Logo" onerror="this.onerror=null; this.src='/Ease Africa_files/easeafrica-logo-CYQNCWn3.jpg';">
      </div>
      <h1>EASE AFRICA Internal Portal</h1>
      <p>Authentication & Role-Based Access Control</p>
    </div>
    <div class="body">
      ${errorMessage ? `<div class="error-box"><strong>Access Denied:</strong> ${errorMessage}</div>` : ''}
      <form action="/admin/login" method="POST">
        <div class="form-group">
          <label for="username">Username or Official Email</label>
          <input type="text" id="username" name="username" class="input" required placeholder="admin / haile / aiteam" autofocus>
        </div>
        <div class="form-group">
          <label for="password">Security Password</label>
          <input type="password" id="password" name="password" class="input" required placeholder="••••••••••••">
        </div>
        <button type="submit" class="btn">Sign In to Management Console</button>
      </form>
      <div class="roles-info">
        <div class="roles-title">Authorized Portals & Role Domains:</div>
        <div class="roles-grid">
          <div class="role-item"><strong>Admin:</strong> All Inquiries & Users</div>
          <div class="role-item"><strong>Consultancy:</strong> ToRs & Advisory RFQs</div>
          <div class="role-item"><strong>Tech Lead:</strong> AI Platform Demos</div>
          <div class="role-item"><strong>Staff:</strong> General Public Inquiries</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function renderDashboardHtml(user, submissions = [], allUsers = []) {
  const allowedCategories = ROLE_PERMISSIONS[user.role] || [];
  const isAdmin = user.role === ROLES.ADMIN;
  const canSeeConsultancy = allowedCategories.includes('consultancy_rfq');
  const canSeeDemos = allowedCategories.includes('demo_request');
  const canSeeContact = allowedCategories.includes('contact');

  // Stats calculation
  const totalCount = submissions.length;
  const contactCount = submissions.filter(s => s.form_type === 'contact').length;
  const demoCount = submissions.filter(s => s.form_type === 'demo_request').length;
  const consultancyCount = submissions.filter(s => s.form_type === 'consultancy_rfq').length;

  const rowsHtml = submissions.map(s => `
    <tr class="submission-row" data-type="${s.form_type || 'contact'}" data-id="${s.id}">
      <td style="padding: 14px 16px; font-weight: 700; color: #0f4044;">#${s.id}</td>
      <td style="padding: 14px 16px; font-size: 13px; color: #64748b; white-space: nowrap;">${new Date(s.created_at).toLocaleDateString()} <span style="font-size: 11px;">${new Date(s.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span></td>
      <td style="padding: 14px 16px;">${getCategoryBadge(s.form_type)}</td>
      <td style="padding: 14px 16px; font-weight: 600;">
        ${s.name || 'Anonymous'}<br>
        <span style="font-size: 12px; font-weight: normal; color: #64748b;">${s.organization || 'Individual'}</span>
      </td>
      <td style="padding: 14px 16px; font-size: 13px;">
        <a href="mailto:${s.email}" style="color: #0f4044; text-decoration: none; font-weight: 600;">${s.email}</a>
        ${s.phone ? `<br><span style="font-size: 12px; color: #64748b;">Tel: ${s.phone}</span>` : ''}
      </td>
      <td style="padding: 14px 16px; font-size: 13px; font-weight: 500;">
        ${s.domain_or_platform || s.subject || 'General Inquiry'}
      </td>
      <td style="padding: 14px 16px; font-size: 13px; max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #475569;" title="${(s.message || '').replace(/"/g, '&quot;')}">
        ${s.message || 'No additional notes provided.'}
      </td>
      <td style="padding: 14px 16px; white-space: nowrap; text-align: center;">
        <button onclick="viewDetails(${s.id})" class="btn-sm" style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; margin-right: 4px;">View</button>
        <a href="mailto:${s.email}?subject=RE: ${encodeURIComponent(s.subject || 'EASE AFRICA Inquiry')}" class="btn-sm" style="background: #0f4044; color: white; text-decoration: none;">Reply</a>
      </td>
    </tr>
  `).join('');

  const usersHtml = allUsers.map(u => `
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 12px 16px; font-weight: 600;">${u.username}</td>
      <td style="padding: 12px 16px;">${u.full_name}</td>
      <td style="padding: 12px 16px; color: #0f4044;">${u.email}</td>
      <td style="padding: 12px 16px;">${getRoleBadge(u.role)}</td>
      <td style="padding: 12px 16px; font-size: 12px; color: #64748b;">${new Date(u.created_at).toLocaleDateString()}</td>
      <td style="padding: 12px 16px;"><span style="color: ${u.is_active ? '#16a34a' : '#dc2626'}; font-size: 12px; font-weight: 600;">${u.is_active ? 'Active' : 'Disabled'}</span></td>
    </tr>
  `).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>EASE AFRICA — Management Portal & Submissions Log</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="/Ease Africa_files/easeafrica-logo.png">
  <style>
    :root {
      --primary: #0f4044;
      --primary-hover: #0c3336;
      --secondary: #d97706;
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --text: #0f172a;
      --muted: #64748b;
      --border: #e2e8f0;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    body { background: var(--bg); color: var(--text); min-height: 100vh; }
    .navbar { background: #0f4044; color: white; padding: 14px 28px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .brand { display: flex; align-items: center; gap: 12px; text-decoration: none; color: white; }
    .brand img { height: 36px; border-radius: 6px; }
    .brand-title { font-size: 17px; font-weight: 700; letter-spacing: -0.01em; }
    .user-menu { display: flex; align-items: center; gap: 14px; font-size: 13px; }
    .user-info { text-align: right; }
    .user-name { font-weight: 600; display: block; }
    .logout-btn { background: rgba(255,255,255,0.12); color: white; border: 1px solid rgba(255,255,255,0.2); padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; text-decoration: none; transition: all 0.2s; }
    .logout-btn:hover { background: rgba(255,255,255,0.22); }
    
    .container { max-width: 1320px; margin: 28px auto; padding: 0 20px; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .stat-card { background: white; padding: 20px; border-radius: 16px; border: 1px solid var(--border); box-shadow: 0 1px 3px rgba(0,0,0,0.03); }
    .stat-title { font-size: 12px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: 0.05em; }
    .stat-value { font-size: 28px; font-weight: 800; color: #0f4044; margin-top: 4px; }
    
    .main-card { background: white; border-radius: 16px; border: 1px solid var(--border); box-shadow: 0 2px 6px rgba(0,0,0,0.04); overflow: hidden; }
    .card-nav { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid var(--border); background: #fcfdfe; flex-wrap: wrap; gap: 12px; }
    .tabs { display: flex; gap: 8px; }
    .tab-btn { background: none; border: 1px solid transparent; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; color: var(--muted); cursor: pointer; transition: all 0.2s; }
    .tab-btn.active { background: #0f4044; color: white; }
    .tab-btn:hover:not(.active) { background: #f1f5f9; color: var(--text); }
    
    .actions { display: flex; gap: 10px; align-items: center; }
    .search-input { padding: 8px 14px; border-radius: 8px; border: 1px solid var(--border); font-size: 13px; outline: none; width: 220px; }
    .search-input:focus { border-color: var(--primary); }
    .btn-action { background: #0f4044; color: white; border: none; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; }
    .btn-action:hover { background: var(--primary-hover); }
    
    table { width: 100%; border-collapse: collapse; text-align: left; }
    th { background: #f8fafc; padding: 12px 16px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); border-bottom: 1px solid var(--border); }
    tr:hover { background-color: #fafbfc; }
    .btn-sm { padding: 5px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; display: inline-block; }
    
    /* Modal */
    .modal { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 100; align-items: center; justify-content: center; padding: 20px; }
    .modal.active { display: flex; }
    .modal-content { background: white; width: 100%; max-width: 620px; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.2); }
    .modal-header { background: #0f4044; color: white; padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; }
    .modal-header h3 { font-size: 17px; font-weight: 700; }
    .close-btn { background: none; border: none; color: white; font-size: 20px; cursor: pointer; }
    .modal-body { padding: 24px; max-height: 75vh; overflow-y: auto; }
  </style>
</head>
<body>
  <nav class="navbar">
    <a href="/" class="brand">
      <img src="/Ease Africa_files/easeafrica-logo.png" alt="Logo" onerror="this.onerror=null; this.src='/Ease Africa_files/easeafrica-logo-CYQNCWn3.jpg';">
      <span class="brand-title">EASE AFRICA Management Portal</span>
    </a>
    <div class="user-menu">
      <div class="user-info">
        <span class="user-name">${user.full_name || user.username}</span>
        <div>${getRoleBadge(user.role)}</div>
      </div>
      <button onclick="openChangePasswordModal()" class="logout-btn">Password</button>
      <a href="/admin/logout" class="logout-btn" style="background: rgba(220, 38, 38, 0.3); border-color: rgba(220,38,38,0.4);">Sign Out</a>
    </div>
  </nav>

  <div class="container">
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-title">Accessible Inquiries</div>
        <div class="stat-value">${totalCount}</div>
      </div>
      ${canSeeConsultancy ? `
      <div class="stat-card">
        <div class="stat-title">Consultancy RFQs</div>
        <div class="stat-value" style="color: #b45309;">${consultancyCount}</div>
      </div>` : ''}
      ${canSeeDemos ? `
      <div class="stat-card">
        <div class="stat-title">Platform Demo Requests</div>
        <div class="stat-value" style="color: #0369a1;">${demoCount}</div>
      </div>` : ''}
      ${canSeeContact ? `
      <div class="stat-card">
        <div class="stat-title">General Contact Messages</div>
        <div class="stat-value" style="color: #475569;">${contactCount}</div>
      </div>` : ''}
    </div>

    <div class="main-card">
      <div class="card-nav">
        <div class="tabs">
          <button class="tab-btn active" onclick="filterCategory('all', this)">All Inquiries (${totalCount})</button>
          ${canSeeConsultancy ? `<button class="tab-btn" onclick="filterCategory('consultancy_rfq', this)">Consultancy RFQs (${consultancyCount})</button>` : ''}
          ${canSeeDemos ? `<button class="tab-btn" onclick="filterCategory('demo_request', this)">AI Demos (${demoCount})</button>` : ''}
          ${canSeeContact ? `<button class="tab-btn" onclick="filterCategory('contact', this)">Contact (${contactCount})</button>` : ''}
          ${isAdmin ? `<button class="tab-btn" onclick="showUsersTab(this)" style="color: #047857;">👥 Team & RBAC Users (${allUsers.length})</button>` : ''}
        </div>
        <div class="actions">
          <input type="text" id="searchInput" class="search-input" placeholder="Search sender, email, org..." oninput="handleSearch()">
          <button onclick="exportCsv()" class="btn-action">Download CSV</button>
          ${isAdmin ? `<button onclick="openAddUserModal()" class="btn-action" style="background: #047857;">+ Add User</button>` : ''}
        </div>
      </div>

      <!-- Submissions Table View -->
      <div id="submissionsTableView" style="overflow-x: auto;">
        ${submissions.length === 0 ? `
          <div style="padding: 48px; text-align: center; color: var(--muted);">No submissions found matching your permissions.</div>
        ` : `
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Received</th><th>Category</th><th>Sender & Agency</th><th>Contact Info</th><th>Topic / Platform</th><th>Message Preview</th><th>Action</th>
              </tr>
            </thead>
            <tbody id="submissionsTableBody">
              ${rowsHtml}
            </tbody>
          </table>
        `}
      </div>

      <!-- Users Table View (Admin Only) -->
      ${isAdmin ? `
      <div id="usersTableView" style="display: none; overflow-x: auto;">
        <table>
          <thead>
            <tr>
              <th>Username</th><th>Full Name</th><th>Official Email</th><th>Role</th><th>Created At</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${usersHtml}
          </tbody>
        </table>
      </div>` : ''}
    </div>
  </div>

  <!-- Detail Modal -->
  <div id="detailModal" class="modal">
    <div class="modal-content">
      <div class="modal-header">
        <h3 id="modalTitle">Inquiry Details</h3>
        <button class="close-btn" onclick="closeModal('detailModal')">&times;</button>
      </div>
      <div class="modal-body" id="modalBody"></div>
    </div>
  </div>

  <!-- Add User Modal (Admin) -->
  ${isAdmin ? `
  <div id="addUserModal" class="modal">
    <div class="modal-content" style="max-width: 480px;">
      <div class="modal-header">
        <h3>Create Team Member & Assign Role</h3>
        <button class="close-btn" onclick="closeModal('addUserModal')">&times;</button>
      </div>
      <div class="modal-body">
        <form id="addUserForm" onsubmit="submitAddUser(event)">
          <div style="margin-bottom: 12px;">
            <label style="font-size: 12px; font-weight: 600; color: #475569;">Username</label>
            <input type="text" id="newUsername" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border);" placeholder="e.g. biruh">
          </div>
          <div style="margin-bottom: 12px;">
            <label style="font-size: 12px; font-weight: 600; color: #475569;">Full Name</label>
            <input type="text" id="newFullName" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border);" placeholder="Dr. Biruh...">
          </div>
          <div style="margin-bottom: 12px;">
            <label style="font-size: 12px; font-weight: 600; color: #475569;">Email Address</label>
            <input type="email" id="newEmail" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border);" placeholder="name@easeafrica.org.et">
          </div>
          <div style="margin-bottom: 12px;">
            <label style="font-size: 12px; font-weight: 600; color: #475569;">Role & Access Boundary</label>
            <select id="newRole" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border);">
              <option value="admin">Super Admin (Full Access & User Management)</option>
              <option value="consultancy_lead">Consultancy Lead (Advisory RFQs & ToRs)</option>
              <option value="tech_lead">AI Solutions Lead (Platform Demos)</option>
              <option value="viewer">Staff Viewer (General Public Inquiries)</option>
            </select>
          </div>
          <div style="margin-bottom: 18px;">
            <label style="font-size: 12px; font-weight: 600; color: #475569;">Temporary Password</label>
            <input type="password" id="newPassword" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border);" placeholder="Minimum 8 characters">
          </div>
          <button type="submit" class="btn-action" style="width: 100%; justify-content: center; padding: 12px;">Create Account</button>
        </form>
      </div>
    </div>
  </div>` : ''}

  <!-- Change Password Modal -->
  <div id="changePassModal" class="modal">
    <div class="modal-content" style="max-width: 440px;">
      <div class="modal-header">
        <h3>Change Your Password</h3>
        <button class="close-btn" onclick="closeModal('changePassModal')">&times;</button>
      </div>
      <div class="modal-body">
        <form id="changePassForm" onsubmit="submitChangePassword(event)">
          <div style="margin-bottom: 12px;">
            <label style="font-size: 12px; font-weight: 600; color: #475569;">Current Password</label>
            <input type="password" id="currentPassword" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border);">
          </div>
          <div style="margin-bottom: 18px;">
            <label style="font-size: 12px; font-weight: 600; color: #475569;">New Password</label>
            <input type="password" id="newAccountPassword" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border);">
          </div>
          <button type="submit" class="btn-action" style="width: 100%; justify-content: center; padding: 12px;">Update Password</button>
        </form>
      </div>
    </div>
  </div>

  <script>
    const submissionsData = ${JSON.stringify(submissions)};

    function filterCategory(type, btn) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      document.getElementById('submissionsTableView').style.display = 'block';
      const usersView = document.getElementById('usersTableView');
      if (usersView) usersView.style.display = 'none';

      document.querySelectorAll('.submission-row').forEach(row => {
        if (type === 'all' || row.dataset.type === type) {
          row.style.display = '';
        } else {
          row.style.display = 'none';
        }
      });
    }

    function showUsersTab(btn) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('submissionsTableView').style.display = 'none';
      document.getElementById('usersTableView').style.display = 'block';
    }

    function handleSearch() {
      const q = document.getElementById('searchInput').value.toLowerCase();
      document.querySelectorAll('.submission-row').forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(q) ? '' : 'none';
      });
    }

    function viewDetails(id) {
      const item = submissionsData.find(s => s.id === id);
      if (!item) return;

      document.getElementById('modalTitle').innerText = 'Inquiry #' + item.id + ' — ' + (item.subject || 'Details');
      document.getElementById('modalBody').innerHTML = \`
        <div style="font-size: 14px; line-height: 1.6;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; background: #f8fafc; padding: 16px; border-radius: 12px; border: 1px solid #e2e8f0;">
            <div><strong>Sender:</strong> \${item.name || 'N/A'}</div>
            <div><strong>Organization:</strong> \${item.organization || 'Individual'}</div>
            <div><strong>Email:</strong> <a href="mailto:\${item.email}" style="color: #0f4044; font-weight: 600;">\${item.email}</a></div>
            <div><strong>Phone:</strong> \${item.phone || 'N/A'}</div>
            <div><strong>Type:</strong> \${item.form_type}</div>
            <div><strong>Date:</strong> \${new Date(item.created_at).toLocaleString()}</div>
          </div>
          <div style="margin-bottom: 16px;">
            <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 6px;">Subject / Practice Domain:</div>
            <div style="font-weight: 600; color: #0f172a;">\${item.domain_or_platform || item.subject || 'General Inquiry'}</div>
          </div>
          <div>
            <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 6px;">Message Scope / ToR Content:</div>
            <div style="padding: 16px; background: #f1f5f9; border-radius: 8px; white-space: pre-wrap; color: #1e293b;">\${item.message || 'No additional content provided.'}</div>
          </div>
          <div style="margin-top: 20px; text-align: right;">
            <a href="mailto:\${item.email}?subject=RE: \${encodeURIComponent(item.subject || 'EASE AFRICA')}" class="btn-action" style="padding: 10px 20px;">Reply to \${item.name || 'Client'}</a>
          </div>
        </div>
      \`;
      document.getElementById('detailModal').classList.add('active');
    }

    function openAddUserModal() { document.getElementById('addUserModal').classList.add('active'); }
    function openChangePasswordModal() { document.getElementById('changePassModal').classList.add('active'); }
    function closeModal(id) { document.getElementById(id).classList.remove('active'); }

    async function submitAddUser(e) {
      e.preventDefault();
      const payload = {
        username: document.getElementById('newUsername').value,
        full_name: document.getElementById('newFullName').value,
        email: document.getElementById('newEmail').value,
        role: document.getElementById('newRole').value,
        password: document.getElementById('newPassword').value
      };
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert('User account created successfully.');
        window.location.reload();
      } else {
        alert('Error: ' + (data.message || 'Failed to create user'));
      }
    }

    async function submitChangePassword(e) {
      e.preventDefault();
      const payload = {
        current_password: document.getElementById('currentPassword').value,
        new_password: document.getElementById('newAccountPassword').value
      };
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert('Password changed successfully.');
        closeModal('changePassModal');
      } else {
        alert('Error: ' + (data.message || 'Could not change password'));
      }
    }

    function exportCsv() {
      if (!submissionsData || submissionsData.length === 0) {
        alert('No data available to export.');
        return;
      }
      const headers = ['ID', 'Date', 'Type', 'Name', 'Organization', 'Email', 'Phone', 'Subject', 'Domain/Platform', 'Message'];
      const rows = submissionsData.map(s => [
        s.id,
        new Date(s.created_at).toISOString(),
        s.form_type || 'contact',
        '"' + (s.name || '').replace(/"/g, '""') + '"',
        '"' + (s.organization || '').replace(/"/g, '""') + '"',
        '"' + (s.email || '').replace(/"/g, '""') + '"',
        '"' + (s.phone || '').replace(/"/g, '""') + '"',
        '"' + (s.subject || '').replace(/"/g, '""') + '"',
        '"' + (s.domain_or_platform || '').replace(/"/g, '""') + '"',
        '"' + (s.message || '').replace(/"/g, '""') + '"'
      ]);
      const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'easeafrica_submissions_' + new Date().toISOString().slice(0, 10) + '.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  </script>
</body>
</html>`;
}

module.exports = {
  renderLoginHtml,
  renderDashboardHtml
};
