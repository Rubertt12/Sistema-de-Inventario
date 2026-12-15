(() => {
  'use strict';

  const shell = document.getElementById('authShell');
  if (!shell) return;

  function setMode(mode) {
    const register = mode === 'register';
    shell.classList.toggle('is-register', register);

    // O conteúdo institucional do painel permanece igual nos dois modos.
  }

  document.addEventListener('click', event => {
    const tab = event.target.closest?.('.auth-tab');
    if (tab?.dataset.target) setMode(tab.dataset.target);

    if (event.target.closest?.('#forgotPasswordButton,[data-auth-back]')) {
      setMode('login');
    }
  });

  const requestedMode = new URLSearchParams(location.search).get('mode');
  setMode(requestedMode === 'register' ? 'register' : 'login');
})();
