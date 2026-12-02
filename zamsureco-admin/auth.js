(function () {
  const authClient = window.supabase.createClient(
    'https://zrnvivattocqvxlxzsld.supabase.co',
    
    'sb_publishable_PUfegf_zyb5B_gVas_SLyw_mto9NFGF'
  );

  async function checkAuth() {
    const { data: { session } } = await authClient.auth.getSession();
    if (!session) {
      location.replace('index.html'); // palitan kung ano ang login page mo
    } else {
      document.body.style.visibility = 'visible';
    }
  }

  checkAuth();

  window.addEventListener('pageshow', function (e) {
    if (e.persisted) checkAuth();
  });

  authClient.auth.onAuthStateChange(function (event) {
    if (event === 'SIGNED_OUT') location.replace('index.html');
  });

  window.adminSignOut = async function () {
    await authClient.auth.signOut();
    location.replace('index.html');
  };
})();
