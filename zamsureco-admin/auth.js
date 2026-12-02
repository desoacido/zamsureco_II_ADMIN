(function () {
  // Hide body immediately to prevent flash of content from bfcache
  document.documentElement.style.visibility = 'hidden';

  const authClient = window.supabase.createClient(
    'https://zrnvivattocqvxlxzsld.supabase.co',
    'sb_publishable_PUfegf_zyb5B_gVas_SLyw_mto9NFGF'
  );

  async function checkAuth() {
    try {
      const { data: { session } } = await authClient.auth.getSession();
      if (!session) {
        location.replace('index.html');
        return;
      }
      document.documentElement.style.visibility = 'visible';
    } catch (err) {
      // If Supabase is unreachable, fail closed (safer)
      location.replace('index.html');
    }
  }

  // Register pageshow BEFORE running checkAuth
  window.addEventListener('pageshow', function (e) {
    const navType = performance.getEntriesByType('navigation')[0]?.type;
    if (e.persisted || navType === 'back_forward') {
      document.documentElement.style.visibility = 'hidden';
      checkAuth();
    }
  });

  authClient.auth.onAuthStateChange(function (event) {
    if (event === 'SIGNED_OUT') {
      location.replace('index.html');
    }
  });

  window.adminSignOut = async function () {
    try {
      await authClient.auth.signOut();
    } catch (e) {
      // Even if signOut fails on the network, wipe local state
      await authClient.auth.signOut({ scope: 'local' });
    }
    // Clear any leftover Supabase storage keys
    Object.keys(localStorage).forEach(function (k) {
      if (k.startsWith('sb-')) localStorage.removeItem(k);
    });
    location.replace('index.html');
  };

  checkAuth();
})();
