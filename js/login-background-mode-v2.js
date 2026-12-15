(() => {
  'use strict';
  if (window.__RRN_LOGIN_BACKGROUND_MODE_V2__) return;
  window.__RRN_LOGIN_BACKGROUND_MODE_V2__ = true;

  const cfg = window.RRN_SUPABASE || {};
  const params = new URLSearchParams(location.search);
  const requestedSlug = params.get('org');
  const panel = () => document.querySelector('.brand-panel');

  // Fundos padrão: a cada alternância Login/Criar acesso, avança para
  // outra fotografia. A imagem personalizada da empresa nunca é alternada.
  const DEFAULT_BACKGROUNDS = [
    'https://images.pexels.com/photos/4484072/pexels-photo-4484072.jpeg?auto=compress&cs=tinysrgb&w=1800',
    'https://images.pexels.com/photos/4484071/pexels-photo-4484071.jpeg?auto=compress&cs=tinysrgb&w=1800',
    'https://images.pexels.com/photos/4484155/pexels-photo-4484155.jpeg?auto=compress&dpr=1&h=1000&w=1600'
  ];
  let lastMode = null;
  let backgroundIndex = -1;
  let lastBackground = '';
  let lastCustomBackground = '';

  function hexToRgba(hex, alpha) {
    const raw = String(hex || '#163A4D').replace('#', '').trim();
    const normalized = raw.length === 3 ? raw.split('').map(c => c + c).join('') : raw;
    const value = /^[0-9a-f]{6}$/i.test(normalized) ? normalized : '163A4D';
    const n = parseInt(value, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
  }

  function cssUrl(url) {
    return `url(${JSON.stringify(String(url || ''))})`;
  }

  function nextDefaultBackground() {
    if (DEFAULT_BACKGROUNDS.length < 2) return DEFAULT_BACKGROUNDS[0];
    let next = (backgroundIndex + 1) % DEFAULT_BACKGROUNDS.length;
    if (DEFAULT_BACKGROUNDS[next] === lastBackground) next = (next + 1) % DEFAULT_BACKGROUNDS.length;
    backgroundIndex = next;
    lastBackground = DEFAULT_BACKGROUNDS[next];
    return lastBackground;
  }

  function applyBrandBackground(brand = {}, forceInitial = false) {
    const el = panel();
    if (!el) return;

    const registering = document.getElementById('authShell')?.classList.contains('is-register');
    const mode = registering ? 'register' : 'login';
    const customBackground = String(brand.login_background_url || '').trim();
    const modeChanged = lastMode !== mode;
    if (customBackground) {
      lastBackground = customBackground;
      lastCustomBackground = customBackground;
    } else if (forceInitial || modeChanged || !lastBackground || lastCustomBackground) {
      lastMode = mode;
      lastCustomBackground = '';
      lastBackground = nextDefaultBackground();
    }
    if (modeChanged) lastMode = mode;

    // A imagem enviada pela própria empresa é fixa nos dois modos.
    // Sem imagem personalizada, o fundo padrão muda a cada alternância.
    const bg = customBackground || lastBackground || DEFAULT_BACKGROUNDS[0];
    const clean = brand.login_background_overlay === false;

    if (clean) {
      el.style.setProperty('background-image', cssUrl(bg), 'important');
      el.dataset.rrnBackgroundMode = 'clean';
    } else {
      const primary = hexToRgba(brand.primary_color || '#123b68', .82);
      const secondary = hexToRgba(brand.secondary_color || '#24588a', .70);
      el.style.setProperty('background-image', `linear-gradient(145deg,${primary},${secondary}),${cssUrl(bg)}`, 'important');
      el.dataset.rrnBackgroundMode = 'overlay';
    }

    el.style.setProperty('background-size', 'cover', 'important');
    el.style.setProperty('background-position', 'center', 'important');
    el.style.setProperty('background-repeat', 'no-repeat', 'important');
  }

  async function loadPublicPreference() {
    if (!requestedSlug || !window.supabase?.createClient || !cfg.url || !cfg.anonKey) return;
    const client = window.RRN_SUPABASE_CLIENT || window.supabase.createClient(cfg.url, cfg.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    window.RRN_SUPABASE_CLIENT = client;
    const { data, error } = await client.rpc('get_public_tenant_branding_v2', { p_slug: requestedSlug });
    if (error) return console.warn('RRN background mode:', error.message || error);
    const brand = Array.isArray(data) ? data[0] : data;
    if (brand) applyBrandBackground(brand, false);
  }

  window.addEventListener('rrn:tenantbranding', event => {
    const brand = event.detail || {};
    // Atualização da identidade visual não deve trocar a foto por conta própria.
    applyBrandBackground(brand, false);
  });

  if (window.RRN_TENANT_BRANDING) {
    applyBrandBackground(window.RRN_TENANT_BRANDING, true);
  } else {
    applyBrandBackground({}, true);
  }

  const shell = document.getElementById('authShell');
  if (shell) {
    new MutationObserver(() => applyBrandBackground(window.RRN_TENANT_BRANDING || {}))
      .observe(shell, { attributes: true, attributeFilter: ['class'] });
  }

  loadPublicPreference().catch(error => console.warn('RRN background mode:', error));
  if (requestedSlug) {
    setTimeout(() => loadPublicPreference().catch(() => undefined), 450);
    setTimeout(() => loadPublicPreference().catch(() => undefined), 1100);
  }
})();