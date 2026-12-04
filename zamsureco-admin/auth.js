/* ============================================================
   auth.js — login check for EVERY admin page (runs by itself)
   Based on your original guard, plus:
     - checks that the account is in the `admins` table (not just logged in)
     - requireAdmin() so a page can wait for the check and get the role
     - skips the login page itself

   Add ONE line to the <head> of each admin page, right after supabase-js:
     <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
     <script src="auth.js"></script>

   Sign Out button:  onclick="adminSignOut()"
   ============================================================ */
(function () {
  const SUPABASE_URL = 'https://zrnvivattocqvxlxzsld.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_PUfegf_zyb5B_gVas_SLyw_mto9NFGF';
  const LOGIN_PAGE = 'admin_login.html';   // the staff login page

  const authClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const goLogin = () => location.replace(LOGIN_PAGE);

  // Sign out: works on every page, wipes local state even if the network fails
  window.adminSignOut = async function () {
    try {
      await authClient.auth.signOut();
    } catch (e) {
      await authClient.auth.signOut({ scope: 'local' });
    }
    Object.keys(localStorage).forEach(function (k) {
      if (k.startsWith('sb-')) localStorage.removeItem(k);
    });
    goLogin();
  };

  // Never guard the login page itself
  const path = location.pathname.toLowerCase();
  if (path === '/' || path.endsWith('/' + LOGIN_PAGE) || path.endsWith('/admin_login.html')) {
    window.requireAdmin = async () => null;
    return;
  }

  // Hide the page immediately to prevent a flash of content
  document.documentElement.style.visibility = 'hidden';

  async function checkAuth() {
    try {
      const { data: { session } } = await authClient.auth.getSession();
      if (!session) { goLogin(); return null; }

      // Logged in is not enough: the account must be an admin/staff account
      const { data: row, error } = await authClient
        .from('admins')
        .select('role')
        .eq('user_id', session.user.id)
        .maybeSingle();

      if (error) { goLogin(); return null; }   // can't verify → fail closed
      if (!row || !row.role) {                 // member account, not staff
        await authClient.auth.signOut({ scope: 'local' });
        goLogin();
        return null;
      }

      document.documentElement.style.visibility = 'visible';
      return row.role;
    } catch (err) {
      goLogin();                               // Supabase unreachable → fail closed
      return null;
    }
  }

  // Pages can wait for the result and get the role:
  //   const role = await requireAdmin();  if (!role) return;
  // (an argument is ignored, so requireAdmin(_supabase) also works)
  let current = checkAuth();
  window.requireAdmin = () => current;

  // Back/Forward: page may come from the back/forward cache with old content.
  // Hide it and check again.
  window.addEventListener('pageshow', function (e) {
    const navType = performance.getEntriesByType('navigation')[0]?.type;
    if (e.persisted || navType === 'back_forward') {
      document.documentElement.style.visibility = 'hidden';
      current = checkAuth();
    }
  });

  // Logged out in another tab → leave this one too
  authClient.auth.onAuthStateChange(function (event) {
    if (event === 'SIGNED_OUT') goLogin();
  });
})();
