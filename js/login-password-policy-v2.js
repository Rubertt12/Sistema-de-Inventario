(() => {
  'use strict';
  if (window.__RRN_LOGIN_PASSWORD_POLICY_V2__) return;
  window.__RRN_LOGIN_PASSWORD_POLICY_V2__ = true;
  if (!/login\\.html$/i.test(location.pathname)) return;

  const RULES = [
    { id: 'length', label: 'Pelo menos 12 caracteres', test: value => value.length >= 12 },
    { id: 'lower', label: 'Uma letra minúscula', test: value => /[a-z]/.test(value) },
    { id: 'upper', label: 'Uma letra maiúscula', test: value => /[A-Z]/.test(value) },
    { id: 'number', label: 'Pelo menos um número', test: value => /\\d/.test(value) },
    { id: 'symbol', label: 'Pelo menos um símbolo (ex.: ! @ # $ %)', test: value => /[^A-Za-z0-9]/.test(value) }
  ];

  function missingRules(password) {
    const value = String(password || '');
    return RULES.filter(rule => !rule.test(value));
  }

  function validate(password) {
    const missing = missingRules(password);
    return missing.length ? 'Sua senha precisa ter: ' + missing.map(rule => rule.label.toLowerCase()).join(', ') + '.' : '';
  }

  function ensureHint(input) {
    if (!input) return null;
    const id = input.id + 'PolicyHint';
    let hint = document.getElementById(id);
    if (hint) return hint;
    hint = document.createElement('div');
    hint.id = id;
    hint.className = 'rrn-password-policy-hint';
    hint.setAttribute('aria-live', 'polite');
    hint.innerHTML = '<span class="rrn-password-policy-title">Sua senha deve conter:</span><ul>' +
      RULES.map(rule => '<li data-rule="' + rule.id + '"><span aria-hidden="true">○</span><span>' + rule.label + '</span></li>').join('') +
      '</ul>';
    input.closest('.field')?.appendChild(hint);
    input.setAttribute('aria-describedby', id);
    return hint;
  }

  function updateHint(input, forceShow = false) {
    if (!input) return;
    const hint = ensureHint(input);
    if (!hint) return;
    const value = input.value || '';
    hint.classList.toggle('is-visible', forceShow || document.activeElement === input || value.length > 0);
    const missing = missingRules(value);
    hint.querySelectorAll('[data-rule]').forEach(item => {
      const rule = RULES.find(entry => entry.id === item.dataset.rule);
      const passed = rule?.test(value);
      item.classList.toggle('is-met', Boolean(passed));
      const marker = item.querySelector('[aria-hidden="true"]');
      if (marker) marker.textContent = passed ? '✓' : '○';
    });
  }

  function applyInputs(root = document) {
    const inputs = [];
    const register = root.querySelector?.('#registerPassword');
    if (register) inputs.push(register);
    root.querySelectorAll?.('#resetPassword').forEach(input => inputs.push(input));
    root.querySelectorAll?.('#registerPasswordConfirm,#resetPasswordConfirm').forEach(input => {
      input.minLength = 12;
      input.placeholder = 'Confirmar senha';
    });

    inputs.forEach(input => {
      input.minLength = 12;
      input.placeholder = 'Senha';
      ensureHint(input);
      updateHint(input);
      if (!input.dataset.rrnPolicyBound) {
        input.dataset.rrnPolicyBound = '1';
        input.addEventListener('focus', () => updateHint(input, true));
        input.addEventListener('input', () => updateHint(input, true));
        input.addEventListener('blur', () => updateHint(input));
      }
    });
  }

  function messageFor(form) {
    return form?.id === 'formResetPassword'
      ? document.getElementById('resetPasswordMsg')
      : document.getElementById('registerMsg');
  }

  document.addEventListener('submit', event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.id !== 'formRegister' && form.id !== 'formResetPassword') return;

    const input = document.getElementById(form.id === 'formRegister' ? 'registerPassword' : 'resetPassword');
    const error = validate(input?.value || '');
    if (!error) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    updateHint(input, true);
    const msg = messageFor(form);
    if (msg) {
      msg.textContent = error;
      msg.classList.remove('success');
      msg.classList.add('error');
    }
    input?.focus();
  }, true);

  const style = document.createElement('style');
  style.id = 'rrnLoginPasswordPolicyStyle';
  style.textContent = `
    .rrn-password-policy-hint{display:none;margin-top:8px;padding:10px 12px;border:1px solid rgba(149,177,194,.14);border-radius:9px;background:rgba(12,24,33,.42);color:#aab9c2;font-size:.72rem;line-height:1.5}
    .rrn-password-policy-hint.is-visible{display:block}
    .rrn-password-policy-title{display:block;margin-bottom:5px;color:#c5d2d9;font-weight:700}
    .rrn-password-policy-hint ul{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;margin:0;padding:0;list-style:none}
    .rrn-password-policy-hint li{display:flex;align-items:center;gap:6px;color:#9aabb6}
    .rrn-password-policy-hint li [aria-hidden=true]{width:13px;color:#8b9aa4;font-weight:800}
    .rrn-password-policy-hint li.is-met{color:#72d0b9}
    .rrn-password-policy-hint li.is-met [aria-hidden=true]{color:#72d0b9}
    @media(max-width:520px){.rrn-password-policy-hint ul{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);

  const observer = new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) applyInputs(node);
      }
    }
  });

  function boot() {
    applyInputs(document);
    observer.observe(document.body, { childList: true, subtree: true });
  }

  window.RRN_LOGIN_PASSWORD_POLICY = Object.freeze({ validate, missingRules });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();