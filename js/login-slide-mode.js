(() => {
  'use strict';

  const shell = document.getElementById('authShell');
  if (!shell) return;

  function setMode(mode) {
    const register = mode === 'register';
    shell.classList.toggle('is-register', register);

    // Mantém o formulário e a ação inferior sincronizados com o painel animado.
    const loginForm = document.getElementById('formLogin');
    const registerForm = document.getElementById('formRegister');
    loginForm?.classList.toggle('active', !register);
    registerForm?.classList.toggle('active', register);

    const loginTab = document.getElementById('tabLogin');
    const registerTab = document.getElementById('tabRegister');
    loginTab?.classList.toggle('active', !register);
    registerTab?.classList.toggle('active', register);
    loginTab?.setAttribute('aria-selected', String(!register));
    registerTab?.setAttribute('aria-selected', String(register));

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
