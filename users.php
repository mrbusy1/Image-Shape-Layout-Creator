<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>User Management — PrintCanvas Studio</title>
<meta name="description" content="Manage users, roles and permissions for PrintCanvas Studio workspaces.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/theme.css">
<style>
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
:root{
  --font:'Inter','Segoe UI',system-ui,-apple-system,sans-serif;
  --fast:.1s ease;
  --norm:.2s ease;
  --slow:.3s cubic-bezier(.4,0,.2,1);
  --r-sm:4px;
  --r-md:8px;
  --r-lg:12px;
  --r-xl:16px;
  --um-hdr:48px;
  --g:8px;
  --g2:16px
}
html,body{height:100%;font-family:var(--font);font-size:13px;line-height:1.4;-webkit-font-smoothing:antialiased;color:var(--t);background:var(--bg);overflow-x:hidden}
#um-app{display:flex;flex-direction:column;min-height:100vh}

/* ─── Header ─── */
#um-hdr{
  display:flex;align-items:center;height:var(--um-hdr);
  padding:0 20px;background:var(--c);border-bottom:1px solid var(--b);
  gap:14px;position:sticky;top:0;z-index:200;flex-shrink:0
}
.um-hdr-l{display:flex;align-items:center;gap:10px;flex:1;min-width:0}
.um-hdr-r{display:flex;align-items:center;gap:8px}
.um-back{
  display:flex;align-items:center;gap:5px;
  padding:4px 10px 4px 6px;border:1px solid var(--b);border-radius:var(--r-md);
  background:transparent;color:var(--t2);font-size:11px;font-weight:600;
  font-family:var(--font);cursor:pointer;text-decoration:none;
  transition:var(--fast);white-space:nowrap
}
.um-back:hover{background:var(--h);color:var(--t);border-color:var(--active)}
.um-logo{
  display:flex;align-items:center;gap:6px;font-weight:700;font-size:14px;
  color:var(--active);letter-spacing:-.3px;padding-right:12px;
  border-right:1px solid var(--b);white-space:nowrap
}
.um-logo .dim{font-weight:500;font-size:12px;color:var(--t2);letter-spacing:0}
.um-page-title{font-size:13px;font-weight:700;color:var(--t);letter-spacing:-.1px}
.um-user-chip{
  display:flex;align-items:center;gap:6px;padding:3px 8px 3px 4px;
  border-radius:20px;background:var(--h);cursor:pointer;transition:var(--fast)
}
.um-user-chip:hover{background:var(--pb)}
.um-avatar{
  width:24px;height:24px;border-radius:50%;background:var(--active);
  display:flex;align-items:center;justify-content:center;
  font-size:9px;font-weight:700;color:#fff;flex-shrink:0
}
.um-user-chip span{font-size:11px;font-weight:600;color:var(--t2)}
.um-btn-icon{
  width:30px;height:30px;border:none;border-radius:var(--r-md);
  background:transparent;color:var(--t2);cursor:pointer;
  display:flex;align-items:center;justify-content:center;transition:var(--fast)
}
.um-btn-icon:hover{background:var(--h);color:var(--t)}

/* ─── Main ─── */
#um-main{flex:1;padding:20px;max-width:1200px;width:100%;margin:0 auto}
.um-page-hdr{
  display:flex;align-items:center;justify-content:space-between;
  margin-bottom:16px;gap:12px;flex-wrap:wrap
}
.um-page-hdr-l h1{
  font-size:18px;font-weight:700;color:var(--t);
  letter-spacing:-.3px;line-height:1.2;margin-bottom:2px
}
.um-page-hdr-l p{font-size:11.5px;color:var(--t2);line-height:1.3}
.um-btn-primary{
  display:flex;align-items:center;gap:6px;padding:7px 14px;
  border:none;border-radius:var(--r-md);background:var(--pg);color:#fff;
  font-size:11.5px;font-weight:600;font-family:var(--font);cursor:pointer;
  transition:var(--fast);white-space:nowrap;box-shadow:0 2px 8px var(--ps)
}
.um-btn-primary:hover{opacity:.92;transform:translateY(-1px)}
.um-btn-primary:active{transform:translateY(0)}

/* ─── Stats ─── */
.um-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:16px}
.um-stat-card{
  background:var(--c);border:1px solid var(--b);border-radius:var(--r-lg);
  padding:12px 14px;display:flex;align-items:center;gap:10px;transition:var(--fast)
}
.um-stat-card:hover{border-color:var(--active);box-shadow:0 2px 12px var(--sh)}
.um-stat-icon{
  width:34px;height:34px;border-radius:var(--r-md);
  display:flex;align-items:center;justify-content:center;flex-shrink:0
}
.um-stat-icon.blue{background:var(--pb);color:var(--active)}
.um-stat-icon.green{background:rgba(16,185,129,.1);color:#10b981}
.um-stat-icon.orange{background:rgba(249,115,22,.1);color:#f97316}
.um-stat-icon.red{background:rgba(239,68,68,.1);color:#ef4444}
.um-stat-val{font-size:20px;font-weight:700;color:var(--t);line-height:1.1;letter-spacing:-.5px}
.um-stat-lbl{font-size:10.5px;color:var(--t2);font-weight:500;margin-top:1px;white-space:nowrap}

/* ─── Toolbar ─── */
.um-toolbar{display:flex;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap}
.um-search{position:relative;flex:1;min-width:180px;max-width:300px}
.um-search svg{position:absolute;left:9px;top:50%;transform:translateY(-50%);color:var(--t3);pointer-events:none}
.um-search input{
  width:100%;height:32px;padding:0 10px 0 30px;border-radius:var(--r-md);
  border:1px solid var(--b);background:var(--i);color:var(--t);font-size:11.5px;
  font-family:var(--font);outline:none;transition:var(--fast)
}
.um-search input:focus{border-color:var(--active);box-shadow:0 0 0 2px var(--ps)}
.um-search input::placeholder{color:var(--t3)}
.um-filter-group{display:flex;align-items:center;gap:6px}
.um-select{
  height:32px;padding:0 26px 0 9px;border-radius:var(--r-md);border:1px solid var(--b);
  background:var(--i);color:var(--t2);font-size:11px;font-weight:500;
  font-family:var(--font);cursor:pointer;outline:none;appearance:none;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24'%3E%3Cpath fill='%239ca3af' d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right 7px center;transition:var(--fast)
}
.um-select:focus{border-color:var(--active);color:var(--t)}
.um-tab-strip{display:flex;align-items:center;gap:2px;margin-left:auto}
.um-tab{
  padding:5px 12px;border:none;border-radius:var(--r-md);background:transparent;
  color:var(--t2);font-size:11px;font-weight:600;font-family:var(--font);
  cursor:pointer;transition:var(--fast)
}
.um-tab:hover{background:var(--h);color:var(--t)}
.um-tab.active{background:var(--active-bg);color:var(--active)}

/* ─── Table ─── */
.um-table-card{background:var(--c);border:1px solid var(--b);border-radius:var(--r-lg);overflow:hidden}
.um-table-wrap{overflow-x:auto}
.um-table{width:100%;border-collapse:collapse;min-width:640px}
.um-table thead th{
  padding:8px 14px;text-align:left;font-size:9.5px;font-weight:700;
  text-transform:uppercase;letter-spacing:.7px;color:var(--t2);
  background:var(--i);border-bottom:1px solid var(--b);white-space:nowrap;user-select:none
}
.um-table thead th.sortable{cursor:pointer}
.um-table thead th.sortable:hover{color:var(--t)}
.um-table thead th .sort-icon{opacity:.4;margin-left:3px;vertical-align:middle}
.um-table thead th.sorted .sort-icon{opacity:1;color:var(--active)}
.um-table tbody tr{border-bottom:1px solid var(--b);transition:background var(--fast)}
.um-table tbody tr:last-child{border-bottom:none}
.um-table tbody tr:hover{background:var(--h)}
.um-table tbody td{padding:9px 14px;font-size:12px;color:var(--t);vertical-align:middle}
.um-user-cell{display:flex;align-items:center;gap:9px}
.um-avatar-lg{
  width:30px;height:30px;border-radius:50%;display:flex;align-items:center;
  justify-content:center;font-size:11px;font-weight:700;color:#fff;
  flex-shrink:0;background-size:cover;background-position:center
}
.um-user-name{font-weight:600;color:var(--t);font-size:12px;line-height:1.2}
.um-user-email{font-size:10.5px;color:var(--t3);line-height:1.2}
.um-role{
  display:inline-flex;align-items:center;gap:4px;padding:2px 7px;
  border-radius:20px;font-size:10px;font-weight:600;line-height:1.3;white-space:nowrap
}
.um-role.admin{background:rgba(58,134,255,.14);color:#3a86ff}
.um-role.editor{background:rgba(16,185,129,.14);color:#10b981}
.um-role.viewer{background:rgba(156,163,175,.14);color:#9ca3af}
.um-role.owner{background:rgba(249,115,22,.14);color:#f97316}
.um-status{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:500;line-height:1.3}
.um-status-dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
.um-status.active .um-status-dot{background:#10b981}
.um-status.active{color:#10b981}
.um-status.inactive .um-status-dot{background:var(--t3)}
.um-status.inactive{color:var(--t3)}
.um-status.pending .um-status-dot{background:#f59e0b}
.um-status.pending{color:#f59e0b}
.um-actions{display:flex;align-items:center;gap:4px}
.um-act-btn{
  width:26px;height:26px;border:1px solid var(--b);border-radius:var(--r-sm);
  background:transparent;color:var(--t3);cursor:pointer;
  display:flex;align-items:center;justify-content:center;transition:var(--fast)
}
.um-act-btn:hover{background:var(--pb);border-color:var(--active);color:var(--active)}
.um-act-btn.danger:hover{background:var(--db);border-color:var(--d);color:var(--d)}
.um-check{width:14px;height:14px;accent-color:var(--active);cursor:pointer}

/* ─── Table Footer ─── */
.um-table-footer{
  display:flex;align-items:center;justify-content:space-between;
  padding:9px 14px;border-top:1px solid var(--b);background:var(--i);
  gap:8px;flex-wrap:wrap
}
.um-table-footer span{font-size:10.5px;color:var(--t2)}
.um-pagination{display:flex;align-items:center;gap:3px}
.um-pg-btn{
  width:26px;height:26px;border:1px solid var(--b);border-radius:var(--r-sm);
  background:transparent;color:var(--t2);cursor:pointer;
  display:flex;align-items:center;justify-content:center;
  font-size:11px;font-weight:600;transition:var(--fast);font-family:var(--font)
}
.um-pg-btn:hover{background:var(--h);color:var(--t)}
.um-pg-btn.active{background:var(--active);color:#fff;border-color:var(--active)}
.um-pg-btn:disabled{opacity:.35;cursor:not-allowed;pointer-events:none}

/* ─── Modal ─── */
#um-mo{
  position:fixed;inset:0;background:rgba(0,0,0,.45);backdrop-filter:blur(6px);
  z-index:500;display:none
}
#um-mo.show{display:block}
.um-mod{position:fixed;inset:0;z-index:501;display:none;align-items:center;justify-content:center}
.um-mod.show{display:flex}
.um-mw{
  width:420px;max-width:92vw;background:var(--md);border:1px solid var(--b);
  border-radius:var(--r-xl);box-shadow:0 24px 70px rgba(0,0,0,.35);
  animation:um-mi .2s ease;overflow:hidden
}
@keyframes um-mi{from{opacity:0;transform:scale(.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
.um-mh{
  display:flex;align-items:center;justify-content:space-between;
  padding:12px 16px;border-bottom:1px solid var(--b)
}
.um-mh h3{font-size:13px;font-weight:700;color:var(--t)}
.um-mx{
  width:26px;height:26px;border-radius:50%;border:none;background:transparent;
  font-size:18px;cursor:pointer;color:var(--t3);display:flex;align-items:center;
  justify-content:center;transition:var(--fast)
}
.um-mx:hover{background:var(--h);color:var(--t)}
.um-mb{padding:14px 16px 16px}
.um-fg{margin-bottom:10px}
.um-fg label{
  display:block;font-size:9.5px;font-weight:700;text-transform:uppercase;
  letter-spacing:.3px;color:var(--t2);margin-bottom:4px
}
.um-fg input,.um-fg select{
  width:100%;height:33px;padding:0 9px;border-radius:var(--r-md);
  border:1px solid var(--b);background:var(--i);color:var(--t);font-size:12px;
  font-family:var(--font);outline:none;transition:var(--fast)
}
.um-fg input:focus,.um-fg select:focus{border-color:var(--active);box-shadow:0 0 0 2px var(--ps)}
.um-fg-row{display:flex;gap:8px}
.um-fg-row .um-fg{flex:1}
.um-modal-actions{display:flex;gap:8px;margin-top:14px}
.um-modal-actions .um-btn-primary{flex:1;justify-content:center}
.um-btn-cancel{
  flex:1;display:flex;align-items:center;justify-content:center;
  padding:7px 14px;border:1px solid var(--b);border-radius:var(--r-md);
  background:transparent;color:var(--t2);font-size:11.5px;font-weight:600;
  font-family:var(--font);cursor:pointer;transition:var(--fast)
}
.um-btn-cancel:hover{background:var(--h);color:var(--t)}

/* ─── Toast ─── */
#um-tc{
  position:fixed;bottom:20px;left:50%;transform:translateX(-50%);
  z-index:9999;display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none
}
.um-tt{
  padding:7px 16px;border-radius:var(--r-md);font-size:11.5px;font-weight:500;
  box-shadow:0 4px 16px rgba(0,0,0,.2);backdrop-filter:blur(8px);animation:um-ti .2s ease
}
.um-tt.ok{background:#10b981;color:#fff}
.um-tt.err{background:#ef4444;color:#fff}
@keyframes um-ti{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
.um-empty{text-align:center;padding:40px 20px;color:var(--t3)}
.um-empty svg{margin-bottom:10px;opacity:.4}
.um-empty p{font-size:12px}

/* ─── Scrollbar ─── */
::-webkit-scrollbar{width:4px;height:4px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:var(--st);border-radius:2px}

/* ─── Responsive ─── */
@media(max-width:768px){
  #um-main{padding:14px}
  .um-stats{grid-template-columns:repeat(2,1fr);gap:8px}
  .um-page-hdr{flex-direction:column;align-items:flex-start}
  .um-tab-strip{margin-left:0}
}
@media(max-width:480px){
  .um-stats{grid-template-columns:repeat(2,1fr)}
  #um-hdr{padding:0 12px;gap:8px}
  .um-logo .dim{display:none}
}
</style>
</head>
<body>
<div id="um-app">

<!-- Top Navigation -->
<header id="um-hdr">
  <div class="um-hdr-l">
    <div class="um-logo">
      <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 8h-5v5h-2v-5H6V9h5V4h2v5h5v2z"/></svg>
      PrintCanvas <span class="dim">/ Users</span>
    </div>
    <span class="um-page-title">User Management</span>
  </div>
  <div class="um-hdr-r">
    <button class="um-btn-icon" id="theme-toggle" title="Toggle Theme">
      <svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/></svg>
    </button>
    <button class="um-btn-icon" title="Notifications">
      <svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>
    </button>
    <div class="um-user-chip">
      <div class="um-avatar" style="background:#f97316">A</div>
      <span>Admin</span>
    </div>
    <a href="index.php" class="um-back">
      <svg viewBox="0 0 24 24" width="13" height="13"><path fill="currentColor" d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
      Back to Editor
    </a>
  </div>
</header>

<!-- Main Content -->
<main id="um-main">

  <!-- Page Header -->
  <div class="um-page-hdr">
    <div class="um-page-hdr-l">
      <h1>Users &amp; Permissions</h1>
      <p>Manage workspace members, roles, and access control.</p>
    </div>
    <button class="um-btn-primary" id="btn-add-user">
      <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
      Invite User
    </button>
  </div>

  <!-- Stats Row -->
  <div class="um-stats">
    <div class="um-stat-card">
      <div class="um-stat-icon blue">
        <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
      </div>
      <div>
        <div class="um-stat-val" id="stat-total">12</div>
        <div class="um-stat-lbl">Total Members</div>
      </div>
    </div>
    <div class="um-stat-card">
      <div class="um-stat-icon green">
        <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
      </div>
      <div>
        <div class="um-stat-val" id="stat-active">9</div>
        <div class="um-stat-lbl">Active</div>
      </div>
    </div>
    <div class="um-stat-card">
      <div class="um-stat-icon orange">
        <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm4.3 14.3L11 11V5h1.5v5.29l4.8 4.8-1 1.21z"/></svg>
      </div>
      <div>
        <div class="um-stat-val" id="stat-pending">2</div>
        <div class="um-stat-lbl">Pending Invite</div>
      </div>
    </div>
    <div class="um-stat-card">
      <div class="um-stat-icon red">
        <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
      </div>
      <div>
        <div class="um-stat-val" id="stat-admins">2</div>
        <div class="um-stat-lbl">Admins</div>
      </div>
    </div>
  </div>

  <!-- Toolbar -->
  <div class="um-toolbar">
    <div class="um-search">
      <svg viewBox="0 0 24 24" width="13" height="13"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
      <input type="text" id="um-search-input" placeholder="Search by name or email&hellip;">
    </div>
    <div class="um-filter-group">
      <select class="um-select" id="um-role-filter">
        <option value="">All Roles</option>
        <option value="owner">Owner</option>
        <option value="admin">Admin</option>
        <option value="editor">Editor</option>
        <option value="viewer">Viewer</option>
      </select>
      <select class="um-select" id="um-status-filter">
        <option value="">All Status</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
        <option value="pending">Pending</option>
      </select>
    </div>
    <div class="um-tab-strip">
      <button class="um-tab active" data-view="all">All</button>
      <button class="um-tab" data-view="admins">Admins</button>
      <button class="um-tab" data-view="editors">Editors</button>
    </div>
  </div>

  <!-- Users Table -->
  <div class="um-table-card">
    <div class="um-table-wrap">
      <table class="um-table" id="um-table">
        <thead>
          <tr>
            <th style="width:32px"><input type="checkbox" class="um-check" id="chk-all"></th>
            <th class="sortable sorted" data-col="name">Name <svg class="sort-icon" viewBox="0 0 24 24" width="10" height="10"><path fill="currentColor" d="M7 14l5-5 5 5z"/></svg></th>
            <th class="sortable" data-col="role">Role <svg class="sort-icon" viewBox="0 0 24 24" width="10" height="10"><path fill="currentColor" d="M7 10l5 5 5-5z"/></svg></th>
            <th class="sortable" data-col="status">Status <svg class="sort-icon" viewBox="0 0 24 24" width="10" height="10"><path fill="currentColor" d="M7 10l5 5 5-5z"/></svg></th>
            <th>Joined</th>
            <th>Last Active</th>
            <th style="width:90px;text-align:right">Actions</th>
          </tr>
        </thead>
        <tbody id="um-tbody"></tbody>
      </table>
    </div>
    <div class="um-table-footer">
      <span id="um-count">Showing 1&ndash;8 of 12 users</span>
      <div class="um-pagination" id="um-pagination"></div>
    </div>
  </div>

</main>

<!-- Add User Modal -->
<div id="um-mo"></div>
<div id="add-user-mod" class="um-mod">
  <div class="um-mw">
    <div class="um-mh">
      <h3>Invite New User</h3>
      <button class="um-mx" id="close-add-user">&times;</button>
    </div>
    <div class="um-mb">
      <div class="um-fg-row">
        <div class="um-fg">
          <label>First Name</label>
          <input type="text" id="add-fname" placeholder="Jane">
        </div>
        <div class="um-fg">
          <label>Last Name</label>
          <input type="text" id="add-lname" placeholder="Smith">
        </div>
      </div>
      <div class="um-fg">
        <label>Email Address</label>
        <input type="email" id="add-email" placeholder="jane.smith@example.com">
      </div>
      <div class="um-fg-row">
        <div class="um-fg">
          <label>Role</label>
          <select id="add-role">
            <option value="viewer">Viewer</option>
            <option value="editor" selected>Editor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div class="um-fg">
          <label>Status</label>
          <select id="add-status">
            <option value="pending" selected>Pending Invite</option>
            <option value="active">Active</option>
          </select>
        </div>
      </div>
      <div class="um-modal-actions">
        <button class="um-btn-cancel" id="cancel-add-user">Cancel</button>
        <button class="um-btn-primary" id="confirm-add-user">
          <svg viewBox="0 0 24 24" width="13" height="13"><path fill="currentColor" d="M1.946 9.315c-.522-.174-.527-.455.01-.634l19.087-6.362c.529-.176.832.12.684.638l-5.454 19.086c-.15.529-.455.547-.679.045L12 14l6-8-8 6-8.054-2.685z"/></svg>
          Send Invite
        </button>
      </div>
    </div>
  </div>
</div>

<div id="um-tc"></div>
</div>

<script>
const PAGE_SIZE = 8;
let currentPage = 1;
let searchQ = '';
let roleFilter = '';
let statusFilter = '';
let sortCol = 'name';
let sortDir = 1;

const COLORS = ['#3a86ff','#10b981','#f59e0b','#f97316','#8b5cf6','#ef4444','#ec4899','#14b8a6','#6366f1','#84cc16'];

let USERS = [
  {id:1,  name:'Alex Johnson',  email:'alex@printcanvas.io', role:'owner',  status:'active',   joined:'Jan 12, 2025', lastActive:'Today',     avatar:'#f97316'},
  {id:2,  name:'Jane Smith',    email:'jane@example.com',    role:'admin',  status:'active',   joined:'Feb 3, 2025',  lastActive:'2h ago',    avatar:'#3a86ff'},
  {id:3,  name:'Sam Torres',    email:'sam.t@example.com',   role:'editor', status:'active',   joined:'Mar 8, 2025',  lastActive:'Yesterday', avatar:'#f59e0b'},
  {id:4,  name:'Mia Chen',      email:'mia.chen@design.co',  role:'editor', status:'active',   joined:'Mar 14, 2025', lastActive:'3d ago',    avatar:'#10b981'},
  {id:5,  name:'Luca Ferrari',  email:'luca.f@studio.it',    role:'editor', status:'active',   joined:'Apr 2, 2025',  lastActive:'1w ago',    avatar:'#8b5cf6'},
  {id:6,  name:'Nour Khalil',   email:'nour@k.design',       role:'viewer', status:'active',   joined:'Apr 18, 2025', lastActive:'Today',     avatar:'#ef4444'},
  {id:7,  name:'Ryan Park',     email:'ryan.park@web.com',   role:'viewer', status:'inactive', joined:'May 1, 2025',  lastActive:'1mo ago',   avatar:'#6366f1'},
  {id:8,  name:'Elena Vasquez', email:'elena.v@work.io',     role:'editor', status:'active',   joined:'May 10, 2025', lastActive:'4h ago',    avatar:'#14b8a6'},
  {id:9,  name:'Tom Bradley',   email:'tom.b@media.com',     role:'viewer', status:'inactive', joined:'Jun 4, 2025',  lastActive:'3mo ago',   avatar:'#9ca3af'},
  {id:10, name:'Priya Nair',    email:'priya.n@labs.in',     role:'admin',  status:'active',   joined:'Jun 15, 2025', lastActive:'Today',     avatar:'#ec4899'},
  {id:11, name:'Carlos Medina', email:'c.medina@studio.mx',  role:'editor', status:'pending',  joined:'Jul 1, 2025',  lastActive:'\u2014',    avatar:'#84cc16'},
  {id:12, name:'Hana Yamamoto', email:'hana.y@design.jp',    role:'viewer', status:'pending',  joined:'Jul 8, 2025',  lastActive:'\u2014',    avatar:'#f97316'}
];

function initials(n){return n.split(' ').map(p=>p[0]).join('').slice(0,2).toUpperCase()}

function getFiltered(){
  return USERS.filter(u=>{
    const q=searchQ.toLowerCase();
    return (!q||(u.name.toLowerCase().includes(q)||u.email.toLowerCase().includes(q)))
      &&(!roleFilter||u.role===roleFilter)
      &&(!statusFilter||u.status===statusFilter);
  }).sort((a,b)=>{
    const av=a[sortCol]||'', bv=b[sortCol]||'';
    return av.localeCompare(bv)*sortDir;
  });
}

function updateStats(){
  document.getElementById('stat-total').textContent   = USERS.length;
  document.getElementById('stat-active').textContent  = USERS.filter(u=>u.status==='active').length;
  document.getElementById('stat-pending').textContent = USERS.filter(u=>u.status==='pending').length;
  document.getElementById('stat-admins').textContent  = USERS.filter(u=>u.role==='admin'||u.role==='owner').length;
}

function renderPagination(total){
  const pages = Math.max(1, Math.ceil(total/PAGE_SIZE));
  const pg = document.getElementById('um-pagination');
  let html = `<button class="um-pg-btn" id="pg-prev" ${currentPage===1?'disabled':''}>
    <svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>
  </button>`;
  for(let i=1;i<=pages;i++){
    html+=`<button class="um-pg-btn ${i===currentPage?'active':''}" data-pg="${i}">${i}</button>`;
  }
  html+=`<button class="um-pg-btn" id="pg-next" ${currentPage>=pages?'disabled':''}>
    <svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
  </button>`;
  pg.innerHTML = html;
  pg.querySelector('#pg-prev').onclick = ()=>{ if(currentPage>1){currentPage--;renderTable();}};
  pg.querySelector('#pg-next').onclick = ()=>{ if(currentPage<pages){currentPage++;renderTable();}};
  pg.querySelectorAll('[data-pg]').forEach(b=>{
    b.onclick=()=>{currentPage=parseInt(b.dataset.pg);renderTable();};
  });
}

function renderTable(){
  const data  = getFiltered();
  const total = data.length;
  const start = (currentPage-1)*PAGE_SIZE;
  const page  = data.slice(start, start+PAGE_SIZE);
  const tbody = document.getElementById('um-tbody');

  if(!page.length){
    tbody.innerHTML=`<tr><td colspan="7"><div class="um-empty">
      <svg viewBox="0 0 24 24" width="36" height="36"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
      <p>No users match your current filters.</p></div></td></tr>`;
  } else {
    tbody.innerHTML = page.map(u=>`
    <tr data-id="${u.id}">
      <td><input type="checkbox" class="um-check row-chk"></td>
      <td><div class="um-user-cell">
        <div class="um-avatar-lg" style="background:${u.avatar}">${initials(u.name)}</div>
        <div><div class="um-user-name">${u.name}</div><div class="um-user-email">${u.email}</div></div>
      </div></td>
      <td><span class="um-role ${u.role}">${u.role.charAt(0).toUpperCase()+u.role.slice(1)}</span></td>
      <td><span class="um-status ${u.status}"><span class="um-status-dot"></span>${u.status.charAt(0).toUpperCase()+u.status.slice(1)}</span></td>
      <td style="color:var(--t2);font-size:11.5px">${u.joined}</td>
      <td style="color:var(--t2);font-size:11.5px">${u.lastActive}</td>
      <td><div class="um-actions" style="justify-content:flex-end">
        <button class="um-act-btn" title="Edit" data-act="edit" data-id="${u.id}">
          <svg viewBox="0 0 24 24" width="13" height="13"><path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
        </button>
        ${u.status==='pending'?`<button class="um-act-btn" title="Resend Invite" data-act="resend" data-id="${u.id}">
          <svg viewBox="0 0 24 24" width="13" height="13"><path fill="currentColor" d="M1.946 9.315c-.522-.174-.527-.455.01-.634l19.087-6.362c.529-.176.832.12.684.638l-5.454 19.086c-.15.529-.455.547-.679.045L12 14l6-8-8 6-8.054-2.685z"/></svg>
        </button>`:''}
        <button class="um-act-btn danger" title="Remove" data-act="remove" data-id="${u.id}">
          <svg viewBox="0 0 24 24" width="13" height="13"><path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
        </button>
      </div></td>
    </tr>`).join('');
  }

  const end = Math.min(start+PAGE_SIZE, total);
  document.getElementById('um-count').textContent = total
    ? `Showing ${start+1}\u2013${end} of ${total} user${total!==1?'s':''}`
    : 'No users found';
  renderPagination(total);
  updateStats();
}

// Table action delegation
document.getElementById('um-tbody').addEventListener('click', e=>{
  const btn = e.target.closest('[data-act]');
  if(!btn) return;
  const id   = parseInt(btn.dataset.id);
  const user = USERS.find(u=>u.id===id);
  if(!user) return;
  if(btn.dataset.act==='remove'){
    if(confirm(`Remove ${user.name} from the workspace?`)){
      USERS=USERS.filter(u=>u.id!==id);
      if((currentPage-1)*PAGE_SIZE>=getFiltered().length && currentPage>1) currentPage--;
      renderTable(); toast(`${user.name} removed.`,'ok');
    }
  } else if(btn.dataset.act==='resend'){
    toast(`Invite resent to ${user.email}`,'ok');
  } else if(btn.dataset.act==='edit'){
    toast(`Edit: ${user.name} (coming soon)`,'ok');
  }
});

// Sort
document.querySelectorAll('.um-table thead th.sortable').forEach(th=>{
  th.addEventListener('click',()=>{
    const col = th.dataset.col;
    if(sortCol===col) sortDir*=-1; else {sortCol=col;sortDir=1;}
    document.querySelectorAll('.um-table thead th').forEach(h=>h.classList.remove('sorted'));
    th.classList.add('sorted');
    currentPage=1; renderTable();
  });
});

// Search & Filters
document.getElementById('um-search-input').addEventListener('input',e=>{searchQ=e.target.value;currentPage=1;renderTable();});
document.getElementById('um-role-filter').addEventListener('change',e=>{roleFilter=e.target.value;currentPage=1;renderTable();});
document.getElementById('um-status-filter').addEventListener('change',e=>{statusFilter=e.target.value;currentPage=1;renderTable();});

// Tab strip
document.querySelectorAll('.um-tab').forEach(btn=>{
  btn.addEventListener('click',function(){
    document.querySelectorAll('.um-tab').forEach(b=>b.classList.remove('active'));
    this.classList.add('active');
    const v=this.dataset.view;
    roleFilter = v==='admins'?'admin':v==='editors'?'editor':'';
    document.getElementById('um-role-filter').value=roleFilter;
    currentPage=1; renderTable();
  });
});

// Select all
document.getElementById('chk-all').addEventListener('change',function(){
  document.querySelectorAll('.row-chk').forEach(c=>c.checked=this.checked);
});

// Modal
const openModal=()=>{
  document.getElementById('um-mo').classList.add('show');
  document.getElementById('add-user-mod').classList.add('show');
  setTimeout(()=>document.getElementById('add-fname').focus(),100);
};
const closeModal=()=>{
  document.getElementById('um-mo').classList.remove('show');
  document.getElementById('add-user-mod').classList.remove('show');
};
document.getElementById('btn-add-user').addEventListener('click',openModal);
document.getElementById('close-add-user').addEventListener('click',closeModal);
document.getElementById('cancel-add-user').addEventListener('click',closeModal);
document.getElementById('um-mo').addEventListener('click',closeModal);
document.getElementById('confirm-add-user').addEventListener('click',()=>{
  const fname=document.getElementById('add-fname').value.trim();
  const lname=document.getElementById('add-lname').value.trim();
  const email=document.getElementById('add-email').value.trim();
  const role=document.getElementById('add-role').value;
  const status=document.getElementById('add-status').value;
  if(!fname||!email){toast('Name and email are required.','err');return;}
  USERS.unshift({
    id:Date.now(), name:`${fname} ${lname}`.trim(), email, role, status,
    joined:new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),
    lastActive:status==='pending'?'\u2014':'Just now',
    avatar:COLORS[Math.floor(Math.random()*COLORS.length)]
  });
  closeModal();
  ['add-fname','add-lname','add-email'].forEach(id=>document.getElementById(id).value='');
  currentPage=1; renderTable();
  toast(`Invite sent to ${email}`,'ok');
});

// Theme toggle
document.getElementById('theme-toggle').addEventListener('click',()=>{
  const html=document.documentElement;
  html.dataset.theme=html.dataset.theme==='dark'?'light':'dark';
});

// Toast
function toast(msg,type='ok'){
  const el=document.createElement('div');
  el.className=`um-tt ${type}`;
  el.textContent=msg;
  document.getElementById('um-tc').appendChild(el);
  setTimeout(()=>el.remove(),3000);
}

// Init
renderTable();
</script>
</body>
</html>
