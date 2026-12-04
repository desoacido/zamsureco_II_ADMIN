/* ============================================================
   ZAMSURECO II — Persistent Collapsible Sidebar Controller
   ------------------------------------------------------------
   Colors are taken from the official ZAMSURECO II logo:
     - Logo blue (text & center): deepened to #0B1555 for the sidebar
     - Logo yellow (gear): #F7E21A for the active item and accents
   The same values are in theme.js, so the sidebar and the pages match.
   ============================================================ */

(function () {
  // 1. I-check agad ang localStorage bago mag-render para walang layout flicker
  let isCollapsed = false;
  try { isCollapsed = localStorage.getItem('sidebar_collapsed') === 'true'; } catch (e) {}
  if (isCollapsed) {
    document.documentElement.classList.add('sidebar-collapsed');
  }

  // Load the shared font once (pages that already load it are not affected)
  if (!document.querySelector('link[data-ztheme-font]')) {
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap';
    font.setAttribute('data-ztheme-font', '');
    document.head.appendChild(font);
  }

  // Menu, grouped so related pages sit together
   const NAV_GROUPS = [
    {
      title: null,
      items: [
        {
          href: "admin_dashboard.html",
          label: "Dashboard",
          icon: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
        },
      ],
    },
    {
      title: "CDMR",
      items: [
        {
          href: "admin_application.html",
          roles: ["admin", "cdmr"],
          label: "Applications",
          // Badge: applications still waiting for an admin step
          count: { table: "service_applications", exclude: ["Energized", "Reconnected", "Transferred", "Rejected"] },
          icon: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
        },
        {
          href: "admin_consumers.html",
          roles: ["admin", "cdmr", "billing"],
          label: "Consumers",
          icon: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21v-1a7 7 0 0 1 14 0v1"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14a5 5 0 0 1 5 5v2"/>',
        },
      ],
    },
    {
      title: "Technical",
      items: [
        {
          href: "admin_poles.html",
          roles: ["admin", "technical"],
          label: "Grid & Poles",
          icon: '<path d="M12 2v20"/><path d="M5 6h14"/><path d="M7 10h10"/><circle cx="5" cy="6" r="1.5"/><circle cx="19" cy="6" r="1.5"/>',
        },
        {
          href: "admin_incidents.html",
          roles: ["admin", "technical"],
          label: "Incident Reports",
          // Badge: incidents not yet resolved
          count: { table: "incident_reports", exclude: ["Resolved", "Rejected", "Closed"] },
          alert: true,
          icon: '<path d="M13 2L3 14h7l-1 8 11-14h-7l1-6z"/>',
        },
        {
          href: "manage_linemen.html",
          roles: ["admin", "technical"],
          label: "Field Personnel",
          icon: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a8 8 0 0116 0v1"/>',
        },
      ],
    },
    {
      title: "Billing",
      items: [
        {
          href: "admin_billing_upload.html",
          roles: ["admin", "billing"],
          label: "Billing Statements",
          icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M8 14h2"/><path d="M8 17h5"/>',
        },
      ],
    },
    {
      title: "ISD",
      items: [
        {
          href: "admin_announcements.html",
          roles: ["admin", "isd"],
          label: "Announcements",
          icon: '<path d="M3 11l18-5v12L3 13v-2z"/><path d="M11 13v6a2 2 0 002 2h1"/>',
        },
        {
          href: "admin_inquiries.html",
          roles: ["admin", "isd"],
          label: "Service Inquiries",
          icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
        },
      ],
    },
    {
      title: "System",
      items: [
        {
          href: "admin_app_users.html",
          roles: ["admin"],
          label: "App Users",
          icon: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
        },
        {
          href: "admin_manage_admins.html",
          roles: ["admin"],
          label: "Staff Accounts",
          icon: '<circle cx="9" cy="8" r="4"/><path d="M1 21v-1a6 6 0 0 1 12 0v1"/><path d="M19 8v6M16 11h6"/>',
        },
      ],
    },
  ];
  const currentPage = window.location.pathname.split("/").pop() || "admin_dashboard.html";

  const navHtml = NAV_GROUPS.map(group => {
    const links = group.items.map(item => {
      const isActive = item.href === currentPage;
      return `
        <a href="${item.href}" class="nav-link${isActive ? " active" : ""}" title="${item.label}"${isActive ? ' aria-current="page"' : ""}>
          <span class="nav-tick"></span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${item.icon}</svg>
          <span class="nav-label">${item.label}</span>
          ${item.count ? `<span class="nav-count${item.alert ? " alert" : ""}" data-nav-count="${item.count.table}"></span>` : ""}
        </a>`;
    }).join("");
    const heading = group.title ? `<div class="nav-group-title">${group.title}</div>` : "";
    return `<div class="nav-group">${heading}${links}</div>`;
  }).join("");

  const sidebarHtml = `
    <aside class="sidebar" id="appSidebar" aria-label="Navigation menu">
      <div class="brand">
        <div class="brand-badge">
          <svg class="brand-mark" viewBox="0 0 40 40" fill="none">
            <path d="M22 4 L10 22 H18 L16 36 L30 16 H21 L22 4Z" fill="#F7E21A"/>
          </svg>
        </div>
        <div class="brand-text">
          <div class="brand-title">ZAMSURECO II</div>
          <div class="brand-sub">Admin Department</div>
        </div>
      </div>

      <nav class="nav-items-container">
        ${navHtml}
      </nav>

      <div class="sidebar-bottom">
        <div class="sb-user" id="sbUser" style="display:none">
          <div class="sb-user-name"></div>
          <div class="sb-user-role"></div>
        </div>
        <a href="admin_login.html" id="logoutBtn" class="logout-btn" title="Sign Out">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
            <path d="M16 17l5-5-5-5"/>
            <path d="M21 12H9"/>
          </svg>
          <span class="nav-label">Sign Out</span>
        </a>
        <div class="sidebar-footer">Zamboanga del Sur II Electric Cooperative, Inc.</div>
      </div>
    </aside>
    <div class="sidebar-backdrop" id="sidebarBackdrop"></div>`;

  const hamburgerHtml = `
    <button class="hamburger-btn" id="sidebarToggle" aria-label="Toggle navigation menu">
      <span class="bar bar1"></span>
      <span class="bar bar2"></span>
      <span class="bar bar3"></span>
    </button>`;

  // ---- CSS: logo blue sidebar + logo yellow accents ----
  const styleTag = document.createElement("style");
  styleTag.id = "sidebar-shared-styles";
  styleTag.textContent = `
    :root {
      --sidebar-width-expanded: 256px;
      --sidebar-width-collapsed: 68px;
      --sb-bg: #0B1555;            /* logo blue, deepened */
      --sb-bg-deep: #070E3A;
      --sb-hover: rgba(255, 255, 255, 0.06);
      --sb-active: rgba(247, 226, 26, 0.10);
      --sb-text: rgba(255, 255, 255, 0.72);
      --sb-muted: rgba(255, 255, 255, 0.40);
      --sb-yellow: #F7E21A;        /* logo yellow */
      --page-bg: #F5F6FA;
      --transition-speed: 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }

    body {
      display: flex;
      min-height: 100vh;
      overflow-x: hidden;
      margin: 0;
    }

    /* Sidebar */
    .sidebar {
      width: var(--sidebar-width-expanded);
      background: linear-gradient(180deg, var(--sb-bg) 0%, var(--sb-bg-deep) 100%);
      color: #fff;
      font-family: 'IBM Plex Sans', system-ui, sans-serif;
      display: flex;
      flex-direction: column;
      padding: 18px 12px;
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      height: 100vh;
      z-index: 200;
      box-shadow: 1px 0 0 rgba(247, 226, 26, 0.12);
      transition: width var(--transition-speed), transform var(--transition-speed);
      overflow-x: hidden;
      overflow-y: auto;
      box-sizing: border-box;
    }

    /* Main content */
    .main-content {
      flex: 1;
      margin-left: var(--sidebar-width-expanded);
      min-width: 0;
      padding: 0;                    /* every page pads its own content, like the Dashboard */
      transition: margin-left var(--transition-speed);
      background: var(--page-bg);
      min-height: 100vh;
    }

    /* Collapsed */
    html.sidebar-collapsed .sidebar {
      width: var(--sidebar-width-collapsed);
      padding: 18px 8px;
    }
    html.sidebar-collapsed .main-content {
      margin-left: var(--sidebar-width-collapsed);
    }
    html.sidebar-collapsed .sidebar .brand-text,
    html.sidebar-collapsed .sidebar .nav-label,
    html.sidebar-collapsed .sidebar .nav-group-title,
    html.sidebar-collapsed .sidebar .sidebar-footer {
      display: none !important;
    }
    html.sidebar-collapsed .sidebar .brand {
      justify-content: center;
      padding: 4px 0 16px 0;
    }
    html.sidebar-collapsed .sidebar .brand::after { left: 14px; right: 14px; }
    html.sidebar-collapsed .sidebar .nav-group { margin-top: 10px; }
    html.sidebar-collapsed .sidebar .nav-link,
    html.sidebar-collapsed .sidebar .logout-btn {
      justify-content: center;
      padding: 11px 0;
    }

    /* Hamburger */
    .hamburger-btn {
      background: #fff;
      border: 1px solid #DFE3EE;
      border-radius: 6px;
      width: 38px;
      height: 38px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s;
      flex-shrink: 0;
    }
    .hamburger-btn:hover { background: #F3F5FD; border-color: #C3CBF4; }
    .hamburger-btn .bar,
    .hamburger-btn span {
      display: block;
      width: 16px;
      height: 2px;
      background: #1A2B9E !important;
      border-radius: 2px;
    }

    /* Brand */
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 4px 8px 18px 8px;
      margin-bottom: 6px;
      position: relative;
    }
    .brand-badge {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: rgba(247, 226, 26, 0.12);
      border: 1px solid rgba(247, 226, 26, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .brand-mark { width: 24px; height: 24px; }
    .brand-text .brand-title {
      font-weight: 700;
      font-size: 14.5px;
      letter-spacing: 0.4px;
      line-height: 1.2;
    }
    .brand-text .brand-sub {
      font-size: 11px;
      color: var(--sb-muted);
      font-weight: 500;
      margin-top: 2px;
      letter-spacing: 0.3px;
    }

    /* Nav */
    .nav-items-container {
      display: flex;
      flex-direction: column;
    }
    .nav-group { margin-top: 14px; display: flex; flex-direction: column; gap: 2px; }
    .nav-group-title {
      font-size: 10.5px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--sb-muted);
      padding: 0 12px 6px 12px;
    }
    .nav-link, .logout-btn {
      display: flex;
      align-items: center;
      gap: 12px;
      color: var(--sb-text);
      text-decoration: none;
      padding: 10px 12px;
      border-radius: 8px;
      font-size: 13.5px;
      font-weight: 500;
      position: relative;
      transition: color 0.15s, background 0.15s;
      white-space: nowrap;
    }
    .nav-tick {
      position: absolute;
      left: -12px;
      top: 6px;
      bottom: 6px;
      width: 4px;
      border-radius: 0 4px 4px 0;
      background: transparent;
      transition: background 0.15s;
    }
    html.sidebar-collapsed .nav-tick { left: -8px; }
    .nav-link svg, .logout-btn svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }
    .nav-link:hover {
      color: #fff;
      background: var(--sb-hover);
    }
    .nav-link.active {
      color: #fff;
      font-weight: 600;
      background: var(--sb-active);
    }
    .nav-link.active svg { color: var(--sb-yellow); }
    .nav-link.active .nav-tick {
      background: var(--sb-yellow);
    }

    /* Signed-in user: name and department, above Sign Out */
    .sb-user { padding: 10px 12px 12px 12px; }
    .sb-user-name {
      font-size: 13px;
      font-weight: 600;
      color: #fff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sb-user-role {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.6px;
      text-transform: uppercase;
      color: var(--sb-yellow);
      margin-top: 2px;
    }
    html.sidebar-collapsed .sb-user { display: none !important; }

    /* Bottom: sign out + footer */
    .sidebar-bottom {
      margin-top: auto;
      padding-top: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }
    .logout-btn {
      width: 100%;
      box-sizing: border-box;
      cursor: pointer;
      color: var(--sb-muted);
    }
    .logout-btn:hover {
      color: #fff;
      background: rgba(179, 38, 30, 0.25);
    }
    .sidebar-footer {
      padding: 10px 12px 4px 12px;
      font-size: 10.5px;
      color: rgba(255, 255, 255, 0.32);
      line-height: 1.4;
    }


    /* Standard page header: same look on every page (matches the Dashboard) */
    .main-content > nav.page-header {
      background: #FFFFFF;
      border-bottom: 1px solid #DFE3EE;
      height: 64px;
      min-height: 64px;
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
      box-sizing: border-box;
    }
    .main-content > nav.page-header h1 {
      font-size: 18px;
      font-weight: 600;
      color: #141B3D;
      line-height: 1.25;
      margin: 0;
    }
    .main-content > nav.page-header p {
      font-size: 12px;
      color: #4A5372;
      margin: 0;
    }
    .page-header-right {
      display: flex;
      align-items: center;
      gap: 16px;
      font-size: 14px;
      color: #4A5372;
      font-family: 'IBM Plex Sans', system-ui, sans-serif;
    }
    .hdr-email { font-weight: 500; }
    .hdr-sep { width: 1px; height: 16px; background: #DFE3EE; }
    .hdr-clock { font-family: 'IBM Plex Mono', ui-monospace, monospace; font-size: 13px; }
    @media (max-width: 640px) {
      .page-header-right { display: none; }
    }

    /* Menu badges (Applications, Incident Reports) */
    .nav-count {
      display: none;
      margin-left: auto;
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      border-radius: 10px;
      align-items: center;
      justify-content: center;
      font-family: 'IBM Plex Mono', ui-monospace, monospace;
      font-size: 11px;
      font-weight: 600;
      background: rgba(255, 255, 255, 0.16);
      color: #fff;
      box-sizing: border-box;
    }
    .nav-count.show { display: inline-flex; }
    .nav-count.alert { background: #F7E21A; color: #0B1555; }   /* logo yellow */
    /* Collapsed sidebar: the number becomes a small dot on the icon */
    html.sidebar-collapsed .nav-count.show {
      position: absolute;
      top: 6px;
      right: 12px;
      min-width: 8px;
      width: 8px;
      height: 8px;
      padding: 0;
      font-size: 0;
    }

    /* Mobile */
    .sidebar-backdrop { display: none; }
    @media (max-width: 768px) {
      .sidebar {
        transform: translateX(-100%);
      }
      html.sidebar-open-mobile .sidebar {
        transform: translateX(0);
      }
      html.sidebar-open-mobile .sidebar-backdrop {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(7, 14, 58, 0.45);
        z-index: 150;
      }
      .main-content {
        margin-left: 0 !important;
        padding: 0;
      }
    }
  `;
  document.head.appendChild(styleTag);

  document.addEventListener("DOMContentLoaded", () => {
    // 2. I-inject ang sidebar sa root div
    const root = document.getElementById("sidebar-root");
    if (root) {
      root.outerHTML = sidebarHtml;
    } else {
      document.body.insertAdjacentHTML("afterbegin", sidebarHtml);
    }

    // Show the saved name right away, so it does not vanish while the page checks the database
    try {
      const saved = JSON.parse(sessionStorage.getItem("sb_user") || "null");
      if (saved) showSidebarUser(saved.name, saved.role);
    } catch (e) {}

    // 3. Isingit ang hamburger sa topbar kung wala pa
    const topbar = document.querySelector('.topbar');
    if (topbar && !document.getElementById('sidebarToggle')) {
      topbar.insertAdjacentHTML('afterbegin', hamburgerHtml);
    }

    // 4. Toggle handler + localStorage persistence
    const toggleBtn = document.getElementById("sidebarToggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        if (window.innerWidth <= 768) {
          document.documentElement.classList.toggle("sidebar-open-mobile");
        } else {
          document.documentElement.classList.toggle("sidebar-collapsed");
          const collapsed = document.documentElement.classList.contains("sidebar-collapsed");
          try { localStorage.setItem("sidebar_collapsed", collapsed); } catch (e) {}
        }
      });
    }

    // Close the mobile menu when tapping outside it
    const backdrop = document.getElementById("sidebarBackdrop");
    if (backdrop) {
      backdrop.addEventListener("click", () => {
        document.documentElement.classList.remove("sidebar-open-mobile");
      });
    }

    // 5. Same header on every page: white, same height, email + time on the right
    standardizeHeader();

    // Role check: show only the menu this role may use
    applyRoleMenu();

    // 6. Numbers next to "Applications" and "Incident Reports" in the menu
    loadNavCounts();

    // 6. Sentralisadong Logout Handler
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        try { sessionStorage.removeItem("sb_user"); } catch (err) {}

        // auth.js signs out and clears the saved login even if the network fails
        if (typeof window.adminSignOut === "function") { await window.adminSignOut(); return; }

        const client = findClient();
        if (client && client.auth) {
          try {
            await client.auth.signOut();
          } catch (err) {
            console.error("Logout error:", err);
            try { await client.auth.signOut({ scope: "local" }); } catch (e2) {}
          }
        }
        try { Object.keys(localStorage).forEach(k => { if (k.startsWith("sb-")) localStorage.removeItem(k); }); } catch (err) {}

        // replace(): the login page takes this page's place in the history
        window.location.replace("admin_login.html");
      });
    }
  });

  function showSidebarUser(name, roleText) {
    const box = document.getElementById("sbUser");
    if (!box) return;
    box.querySelector(".sb-user-name").textContent = name;
    box.querySelector(".sb-user-role").textContent = roleText;
    box.style.display = "";
  }

  /* ------------------------------------------------------------
     ROLE MENU
     Shows only the menu items this admin's role may use, and sends
     them back to the Dashboard if they open a page they cannot use.
     This is the first layer only. The database rules (RLS) must
     also be set, because hiding a menu is not real security.
     Items without "roles" are open to every signed-in admin.
     ------------------------------------------------------------ */
  // The page's Supabase connection. Pages name it _supabase or supabaseClient;
  // a page-level `const` is not on window, so look for both names directly.
  let ownClient = null;
  function findClient() {
    let client = window.supabaseClient || window._supabase || null;
    try { if (!client && typeof _supabase !== "undefined") client = _supabase; } catch (e) {}
    try { if (!client && typeof supabaseClient !== "undefined") client = supabaseClient; } catch (e) {}
    // Last resort: the menu makes its own connection (same project, same login)
    if (!client && window.supabase && window.supabase.createClient) {
      ownClient = ownClient || window.supabase.createClient(
        "https://zrnvivattocqvxlxzsld.supabase.co", "sb_publishable_PUfegf_zyb5B_gVas_SLyw_mto9NFGF");
      client = ownClient;
    }
    return client;
  }

  async function applyRoleMenu() {
    const client = findClient();
    // Client not ready yet: try again shortly (up to about 6 seconds)
    if (!client) {
      applyRoleMenu.tries = (applyRoleMenu.tries || 0) + 1;
      if (applyRoleMenu.tries < 20) { setTimeout(applyRoleMenu, 300); return; }
      // Still no connection: hide every role-only link and leave (fail closed)
      const items = NAV_GROUPS.flatMap(g => g.items);
      document.querySelectorAll(".nav-link").forEach(a => {
        const item = items.find(i => i.href === a.getAttribute("href"));
        if (item && item.roles) a.remove();
      });
      document.querySelectorAll(".nav-group").forEach(g => { if (!g.querySelector(".nav-link")) g.remove(); });
      return;
    }

    const { data: sessionData } = await client.auth.getSession();
    const session = sessionData && sessionData.session;

    // No session or no role yet: role stays empty, so every role-only menu item is hidden
    // (fail closed). Before, the menu returned early and showed everything.
    let row = null;
    if (session) {
      const res = await client
        .from("admins")
        .select("full_name, role, must_change_password, is_active")
        .eq("user_id", session.user.id)
        .maybeSingle();
      row = res.data;

      // Deactivated staff are signed out right away and sent to the login page
      if (row && row.is_active === false) {
        try { await client.auth.signOut(); } catch (e) { console.error("Sign out error:", e); }
        window.location.replace("admin_login.html");
        return;
      }
    }
    const role = row && row.role;

    // Staff with a temporary password must set their own password first
    if (row && row.must_change_password && currentPage !== "admin_change_password.html") {
      window.location.replace("admin_change_password.html");
      return;
    }

    // Show who is signed in, and their department, at the bottom of the sidebar
    const ROLE_NAMES = { admin: "Admin", cdmr: "CDMR", billing: "Billing", technical: "Technical", isd: "ISD" };
    // Department icon in the logo badge (Admin keeps the ZAMSURECO bolt)
    const DEPT_ICONS = {
      technical: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9l-3.8 3.8z"/>',
      cdmr: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2h6v4H9z"/><path d="M9 12h6M9 16h4"/>',
      billing: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
      isd: '<path d="M3 11l18-5v12L3 13v-2z"/><path d="M11 13v6a2 2 0 002 2h1"/>',
    };
    const markEl = document.querySelector(".brand-mark");
    if (markEl && role && DEPT_ICONS[role]) {
      markEl.setAttribute("viewBox", "0 0 24 24");
      markEl.setAttribute("fill", "none");
      markEl.setAttribute("stroke", "#F7E21A");
      markEl.setAttribute("stroke-width", "1.8");
      markEl.setAttribute("stroke-linecap", "round");
      markEl.setAttribute("stroke-linejoin", "round");
      markEl.innerHTML = DEPT_ICONS[role];
    }

    // The subtitle under the logo follows the department, e.g. "CDMR Department"
    const brandSub = document.querySelector(".brand-sub");
    if (brandSub && role) brandSub.textContent = (ROLE_NAMES[role] || role) + " Department";

    if (session) {
      const name = (row && row.full_name) || session.user.email;
      const roleText = role ? ((ROLE_NAMES[role] || role) + " Staff") : "No role yet";
      showSidebarUser(name, roleText);
      // Save only a successful lookup
      if (row) { try { sessionStorage.setItem("sb_user", JSON.stringify({ name, role: roleText })); } catch (e) {} }
    } else {
      try { sessionStorage.removeItem("sb_user"); } catch (e) {}
      const box = document.getElementById("sbUser");
      if (box) box.style.display = "none";
    }

    const items = NAV_GROUPS.flatMap(g => g.items);
    const allowed = (item) => !item.roles || (!!role && item.roles.includes(role));

    // 1. Pages this role cannot use go back to the Dashboard
    const current = items.find(i => i.href === currentPage);
    if (current && !allowed(current)) {
      window.location.replace("admin_dashboard.html");
      return;
    }

    // 2. Hide the menu links this role cannot use
    document.querySelectorAll(".nav-link").forEach(a => {
      const item = items.find(i => i.href === a.getAttribute("href"));
      if (item && !allowed(item)) a.remove();
    });

    // 3. Hide group titles that no longer have any link
    document.querySelectorAll(".nav-group").forEach(g => {
      if (!g.querySelector(".nav-link")) g.remove();
    });
  }

  // Kapag bumalik gamit ang Back arrow (galing sa cache), i-reload para ma-check ulit ang session
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) {
      window.location.reload();
    }
  });

  /* ------------------------------------------------------------
     MENU BADGES
     Small numbers next to "Applications" and "Incident Reports" in the
     sidebar, showing how many still need attention. Same rules as the
     Dashboard cards, so the numbers always match.
     ------------------------------------------------------------ */
  async function loadNavCounts() {
    const client = findClient();
    if (!client) return;

    const items = NAV_GROUPS.flatMap(g => g.items).filter(i => i.count);
    await Promise.all(items.map(async (item) => {
      const el = document.querySelector(`[data-nav-count="${item.count.table}"]`);
      if (!el) return;
      try {
        let q = client.from(item.count.table).select("*", { count: "exact", head: true });
        if (item.count.exclude) {
          q = q.not("status", "in", `(${item.count.exclude.map(x => `"${x}"`).join(",")})`);
        }
        const { count, error } = await q;
        if (!error && count > 0) {
          el.textContent = count > 99 ? "99+" : String(count);
          el.classList.add("show");
        } else {
          el.classList.remove("show");
        }
      } catch (e) {
        el.classList.remove("show");
      }
    }));
  }

  // Pages call this after they change data (e.g. after updating an application)
  window.refreshNavCounts = loadNavCounts;
  window.refreshOverviewTabs = loadNavCounts;   // older name used by some pages

  /* ------------------------------------------------------------
     STANDARD HEADER
     Every page has its own header markup. This makes the right side
     the same everywhere (current time), like the
     Dashboard. The size and colors are set in the CSS above.
     ------------------------------------------------------------ */
  function standardizeHeader() {
    const header = document.querySelector(".main-content > nav");
    if (!header) return;
    header.classList.add("page-header");

    // The Dashboard already has the email and clock
    if (document.getElementById("clockText")) return;

    const parts = header.children;
    if (parts.length < 2) return;
    const right = parts[parts.length - 1];
    // Keep headers that have their own buttons (e.g. the Billing alert bell)
    // (also when the right side IS a button, e.g. "Add personnel" on Field Personnel)
    if (right.matches("button") || right.querySelector("button")) return;
    right.className = "page-header-right";
    right.innerHTML = `
      <span class="hdr-clock" id="hdrClock">—</span>`;

    const tick = () => {
      const el = document.getElementById("hdrClock");
      if (el) el.textContent = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
    };
    tick();
    setInterval(tick, 30000);
  }
})();
