(() => {
  'use strict';

  const isDashboard = /dashboard\.html$/i.test(location.pathname) || Boolean(document.getElementById('setoresContainer'));
  const legacyCredentialKeys = new Set(['usuarios', 'users', 'rememberedUser', 'rememberedPass', 'loggedUser']);

  // Apenas módulos necessários para a primeira tela utilizável entram no warm-up.
  const dashboardCriticalScriptQueue = [
    '/js/supabase-config.js',
    '/js/theme-mode.js?v=20261109-18',
    '/js/preview-demo.js',
    '/js/icons-v2.js',
    '/js/icon-mutation-bridge.js',
    '/js/dashboard-ui.js',
    '/js/support-desk-link.js',
    '/js/settings-v2.js',
    '/js/maintenance-panel.js',
    '/js/maintenance-mobile-gesture-v3.js?v=20260814-1',
    '/js/transfer-v2.js',
    '/js/machine-details-v2.js?v=20260817-1017',
    '/js/user-rename-modal-layer-fix.js',
    '/js/ticket-author-bridge.js',
    '/js/asset-history.js?v=20260817-1108',
    '/js/devolucao-stock-io.js?v=20261228-1',
    '/js/dashboard-hotfix.js',
    '/js/equipment-list-performance.js',
    '/js/category-navigation-fix.js',
    '/js/sector-category-guard.js',
    '/js/trash-v2.js',
    '/js/trash-audit-bridge.js',
    '/js/profile-picture-v2.js',
    '/js/production-stability.js',
    '/js/grid-machine-details.js',
    '/js/compact-grid-actions.js',
    '/js/user-asset-linking.js?v=20260817-1017',
    '/js/responsible-autocomplete.js',
    '/js/dashboard-tabs.js',
    '/js/nav-label-fix.js?v=20260814-1',
    '/js/navbar-v5.js?v=20261109-3',
    '/js/search-center-v2.js',
    '/js/dashboard-quality-fixes.js',
    '/js/mobile-asset-page.js?v=20260817-1042',
    '/js/tenant-branding-runtime.js',
    '/js/maintenance-waiting-queue.js',
    '/js/tenant-runtime.js',
    '/js/remote-inventory-sync.js',
    '/js/agent-delete-bridge.js?v=20260814-1',
    '/js/agent-delete-choice.js?v=20260817-1',
    '/js/backend-v2.js',
    '/js/backend-status.js',
    '/js/password-management.js',
    '/js/dashboard-customize-v2.js'
  ];

  const lazyFeatures = Object.freeze({
    scanner: ['/js/scanner.js'],
    stock: ['/js/stock-inventory-v2.js?v=20260929-3'],
    settingsExtras: [
      '/js/backup-v3.js',
      '/js/reports-v2.js',
      '/js/inventory-snapshots.js'
    ],
    machineLocation: ['/js/machine-location-map.js?v=20260817-1017'],
    globalMap: ['/js/agent-global-map.js?v=20261109-4'],
    agents: ['/js/agent-management.js?v=20260816-2']
  });

  const lazyFeatureStyles = Object.freeze({
    globalMap: [['/style/agent-global-map.css?v=20261109-1', 'data-rrn-agent-global-map']],
    agents: [['/style/agent-management.css?v=20261109-1', 'data-rrn-agent-management']]
  });

  const lazyFeaturePromises = new Map();

  function addStylesheet(href, marker) {
    if (!isDashboard || document.querySelector(`link[${marker}]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.setAttribute(marker, '1');
    document.head.appendChild(link);
  }

  function ensureDashboardStyles() {
    addStylesheet('/style/enterprise.css', 'data-rrn-enterprise');
    addStylesheet('/style/dashboard-ui.css', 'data-rrn-dashboard-ui');
    addStylesheet('/style/dashboard-tabs.css', 'data-rrn-dashboard-tabs');
    addStylesheet('/style/dashboard-admin-tools.css', 'data-rrn-dashboard-admin-tools');
    addStylesheet('/style/grid-machine-details.css', 'data-rrn-grid-machine-details');
    addStylesheet('/style/asset-history.css?v=20260817-1108', 'data-rrn-asset-history');
    addStylesheet('/style/modal-refinement-v2.css?v=20260814-1', 'data-rrn-modal-refinement-v2');
    addStylesheet('/style/backend-status.css', 'data-rrn-backend-status');
    addStylesheet('/style/trash.css', 'data-rrn-trash');
    addStylesheet('/style/search-center-v2.css', 'data-rrn-search-center-v2');
    addStylesheet('/style/maintenance-drawer-v2.css', 'data-rrn-maintenance-drawer-v2');
    addStylesheet('/style/maintenance-mobile-ear-v3.css?v=20260814-1', 'data-rrn-maintenance-mobile-ear-v3');
    addStylesheet('/style/color-coherence-v3.css', 'data-rrn-color-coherence-v3');
  }

  function ensureBrandTheme() {
    if (document.querySelector('link[data-rrn-theme-v2]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/style/rrn-theme-v2.css';
    link.setAttribute('data-rrn-theme-v2', '1');
    document.head.appendChild(link);
  }

  function ensureTypography() {
    if (document.querySelector('link[data-rrn-typography-v2]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/style/typography-v2.css';
    link.setAttribute('data-rrn-typography-v2', '1');
    document.head.appendChild(link);
  }

  function ensureFooterStyles() {
    if (document.querySelector('link[data-rrn-footer-v2]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/style/footer-v2.css';
    link.setAttribute('data-rrn-footer-v2', '1');
    document.head.appendChild(link);
  }

  function warmDashboardScripts() {
    if (!isDashboard || window.__RRN_SCRIPT_WARMUP__) return;
    window.__RRN_SCRIPT_WARMUP__ = true;
    const seen = new Set();
    dashboardCriticalScriptQueue.forEach(src => {
      if (seen.has(src) || document.querySelector(`link[data-rrn-preload="${src}"]`)) return;
      seen.add(src);
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'script';
      link.href = src;
      link.fetchPriority = 'low';
      link.dataset.rrnPreload = src;
      document.head.appendChild(link);
    });
  }

  function suppressDuplicateLegacyLoadRender() {
    if (!isDashboard || window.__RRN_LEAN_WINDOW_LOAD__) return;
    if (typeof window.onload !== 'function') return;
    window.__RRN_LEAN_WINDOW_LOAD__ = true;
    window.onload = null;
    window.addEventListener('load', () => {
      const container = document.getElementById('setoresContainer');
      const toggle = document.getElementById('layoutToggle');
      if (container) {
        container.classList.add('grid-view');
        container.classList.remove('list-view');
      }
      if (toggle) toggle.checked = false;
    }, { once: true });
  }

  function containsPlaintextPassword(value) {
    try {
      const parsed = JSON.parse(value);
      return Boolean(parsed && typeof parsed === 'object' && ('senha' in parsed || 'password' in parsed));
    } catch { return false; }
  }

  function guardLegacyCredentials() {
    if (!isDashboard || window.__RRN_LEGACY_CREDENTIAL_GUARD__) return;
    window.__RRN_LEGACY_CREDENTIAL_GUARD__ = true;
    legacyCredentialKeys.forEach(key => { localStorage.removeItem(key); sessionStorage.removeItem(key); });
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      const normalizedKey = String(key);
      if (this === localStorage && legacyCredentialKeys.has(normalizedKey)) return;
      if (this === localStorage && normalizedKey === 'usuarioLogado' && containsPlaintextPassword(value)) return;
      return originalSetItem.call(this, key, value);
    };
  }

  function currentRole() {
    if (window.RRN_SESSION?.role) return window.RRN_SESSION.role;
    try { return JSON.parse(localStorage.getItem('usuarioLogado') || '{}').perfil || null; } catch { return null; }
  }

  window.verificarPermissoes = function verificarPermissoes() {
    const role = currentRole();
    const adminMenu = document.getElementById('adminMenu');
    const addSetor = document.getElementById('addSetorBtn');
    const deleteAll = document.querySelector('.excluir-tudo-btn');
    const canOperate = role === 'admin' || role === 'operador' || role == null;
    if (adminMenu) adminMenu.style.display = role === 'admin' ? 'block' : 'none';
    if (addSetor) addSetor.style.display = canOperate ? '' : 'none';
    if (deleteAll) deleteAll.style.display = role === 'admin' ? '' : 'none';
  };

  function cleanupLegacyMarkup() {
    if (!isDashboard) return;
    const configModal = document.getElementById('configModal');
    const saveButton = document.querySelector('.save-btn');
    if (configModal && saveButton && !configModal.contains(saveButton)) configModal.appendChild(saveButton);
    window.verificarPermissoes();
  }

  ensureDashboardStyles();
  ensureBrandTheme();
  addStylesheet('/style/settings-v2.css', 'data-rrn-settings-v2');
  addStylesheet('/style/settings-layout-v4.css', 'data-rrn-settings-layout-v4');
  ensureTypography();
  ensureFooterStyles();
  guardLegacyCredentials();
  suppressDuplicateLegacyLoadRender();
  warmDashboardScripts();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cleanupLegacyMarkup, { once: true });
  else cleanupLegacyMarkup();

  const load = src => new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-rrn-src="${src}"]`);
    if (existing) {
      if (existing.dataset.rrnLoaded === '1') return resolve();
      existing.addEventListener('load', resolve, { once: true });
      existing.addEventListener('error', () => reject(new Error(`Falha ao carregar ${src}`)), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    script.dataset.rrnSrc = src;
    script.onload = () => {
      script.dataset.rrnLoaded = '1';
      resolve();
    };
    script.onerror = () => reject(new Error(`Falha ao carregar ${src}`));
    document.head.appendChild(script);
  });

  function ensureFeatureStyles(name) {
    (lazyFeatureStyles[name] || []).forEach(([href, marker]) => addStylesheet(href, marker));
  }

  function ensureFeature(name) {
    if (!isDashboard) return Promise.resolve();
    if (lazyFeaturePromises.has(name)) return lazyFeaturePromises.get(name);
    const sources = lazyFeatures[name];
    if (!sources?.length) return Promise.reject(new Error(`Recurso desconhecido: ${name}`));

    const promise = (async () => {
      ensureFeatureStyles(name);
      for (const src of sources) await load(src);
    })().catch(error => {
      lazyFeaturePromises.delete(name);
      throw error;
    });

    lazyFeaturePromises.set(name, promise);
    return promise;
  }

  window.RRN_LAZY = Object.freeze({
    ensure: ensureFeature,
    loaded: name => lazyFeaturePromises.has(name)
  });

  function installLazyFunctionProxy(functionName, featureName) {
    if (!isDashboard || typeof window[functionName] === 'function') return;
    const proxy = async function(...args) {
      await ensureFeature(featureName);
      const actual = window[functionName];
      if (typeof actual === 'function' && actual !== proxy) return actual.apply(this, args);
    };
    proxy.__rrnLazyProxy = true;
    window[functionName] = proxy;
  }

  function installConfigLazyLoader() {
    if (!isDashboard) return;
    const original = window.openConfigModal;
    if (typeof original !== 'function' || original.__rrnLazySettingsWrapped) return;
    const wrapped = function(...args) {
      const result = original.apply(this, args);
      ensureFeature('settingsExtras').catch(error => console.warn('RRN Manager: extras de configuração indisponíveis.', error));
      return result;
    };
    wrapped.__rrnLazySettingsWrapped = true;
    wrapped.__rrnPrevious = original;
    window.openConfigModal = wrapped;
  }

  function ensureStockLazyTab() {
    if (!isDashboard || window.RRN_STOCK) return;
    const tabs = document.querySelector('.rrn-app-tabs');
    if (!tabs || tabs.querySelector('[data-app-tab="stock"]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rrn-app-tab';
    button.dataset.appTab = 'stock';
    button.dataset.rrnLazyStock = '1';
    button.dataset.rrnIcon = 'box';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', 'false');
    button.textContent = 'Máquinas em estoque';
    button.addEventListener('click', () => openLazyStock());
    tabs.appendChild(button);
    window.RRN_ICONS?.decorateStatic?.(button);
  }

  async function openLazyStock() {
    if (!isDashboard) return;
    document.querySelector('[data-rrn-lazy-stock]')?.remove();
    try {
      await Promise.all([ensureFeature('stock'), ensureFeature('scanner')]);
      window.RRN_STOCK?.open?.();
    } catch (error) {
      console.error('RRN Manager: falha ao carregar estoque.', error);
      ensureStockLazyTab();
      alert('Não foi possível abrir o estoque agora. Atualize a página e tente novamente.');
    }
  }

  function ensureMapLazyTab() {
    if (!isDashboard || window.RRN_AGENT_GLOBAL_MAP) return;
    const role = currentRole();
    if (!['admin', 'operador', 'monitoramento'].includes(role || '')) return;
    const tabs = document.querySelector('.rrn-app-tabs');
    if (!tabs || tabs.querySelector('[data-app-tab="map"]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rrn-app-tab';
    button.dataset.appTab = 'map';
    button.dataset.rrnLazyMap = '1';
    button.dataset.rrnIcon = 'map';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', 'false');
    button.textContent = 'Mapa';
    button.addEventListener('click', () => openLazyMap());
    tabs.appendChild(button);
    window.RRN_ICONS?.decorateStatic?.(button);
  }

  async function openLazyMap() {
    if (!isDashboard) return;
    document.querySelector('[data-rrn-lazy-map]')?.remove();
    try {
      await ensureFeature('globalMap');
      await window.RRN_AGENT_GLOBAL_MAP?.open?.();
    } catch (error) {
      console.error('RRN Manager: falha ao carregar mapa.', error);
      ensureMapLazyTab();
      alert('Não foi possível abrir o mapa agora. Atualize a página e tente novamente.');
    }
  }

  function ensureAgentsLazyTab() {
    if (!isDashboard || window.RRN_AGENT_MANAGEMENT) return;
    const role = currentRole();
    if (!['admin', 'operador'].includes(role || '')) return;
    const tabs = document.querySelector('.rrn-app-tabs');
    if (!tabs || tabs.querySelector('[data-app-tab="agents"]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rrn-app-tab';
    button.dataset.appTab = 'agents';
    button.dataset.rrnLazyAgents = '1';
    button.dataset.rrnIcon = 'monitor';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', 'false');
    button.textContent = 'Agentes RRN';
    button.addEventListener('click', () => openLazyAgents());
    tabs.appendChild(button);
    window.RRN_ICONS?.decorateStatic?.(button);
  }

  async function openLazyAgents() {
    if (!isDashboard) return;
    document.querySelector('[data-rrn-lazy-agents]')?.remove();
    try {
      await ensureFeature('agents');
      await window.RRN_AGENT_MANAGEMENT?.open?.();
    } catch (error) {
      console.error('RRN Manager: falha ao carregar agentes.', error);
      ensureAgentsLazyTab();
      alert('Não foi possível abrir Agentes RRN agora. Atualize a página e tente novamente.');
    }
  }

  function installMachineLocationLazyWrapper() {
    if (!isDashboard) return;
    const base = window.showInfo;
    if (typeof base !== 'function' || base.__rrnMachineLocationLazy || base.__rrnLocationMapWrapped) return;

    const lazy = async function(...args) {
      if (window.showInfo === lazy) window.showInfo = base;
      try {
        await ensureFeature('machineLocation');
        const actual = window.showInfo;
        if (typeof actual === 'function' && actual !== lazy) return actual.apply(this, args);
        return base.apply(this, args);
      } catch (error) {
        console.warn('RRN Manager: mapa do equipamento indisponível.', error);
        if (!window.showInfo || window.showInfo === base) window.showInfo = lazy;
        return base.apply(this, args);
      }
    };
    lazy.__rrnMachineLocationLazy = true;
    lazy.__rrnPrevious = base;
    window.showInfo = lazy;
  }

  function handleLazyHash() {
    const hash = location.hash.toLowerCase();
    if (hash === '#stock' || hash === '#estoque') openLazyStock();
    else if (hash === '#map') openLazyMap();
    else if (hash === '#agents') openLazyAgents();
  }

  installLazyFunctionProxy('abrirScanner', 'scanner');
  installLazyFunctionProxy('fecharScanner', 'scanner');
  installLazyFunctionProxy('exportarBackupJSON', 'settingsExtras');
  installLazyFunctionProxy('importarBackupJSON', 'settingsExtras');
  window.addEventListener('hashchange', handleLazyHash);
  window.addEventListener('rrn:session-ready', () => {
    ensureMapLazyTab();
    ensureAgentsLazyTab();
    handleLazyHash();
  });

  (async () => {
    if (!window.RRN_SUPABASE) await load('/js/supabase-config.js');
    await load('/js/theme-mode.js?v=20260929-17');
    await load('/js/preview-demo.js');
    window.verificarPermissoes?.();
    if (isDashboard && window.RRN_PREVIEW_DEMO) { window.loadSetoresAndMachines?.(); window.renderSetores?.(); }

    if (isDashboard) {
      await load('/js/icons-v2.js');
      await load('/js/icon-mutation-bridge.js');
      await load('/js/dashboard-ui.js');
      await load('/js/support-desk-link.js');
      await load('/js/settings-v2.js');
      installConfigLazyLoader();
      await load('/js/maintenance-panel.js');
      await load('/js/maintenance-mobile-gesture-v3.js?v=20260814-1');
      await load('/js/transfer-v2.js');
      await load('/js/machine-details-v2.js?v=20260817-1017');
      await load('/js/user-rename-modal-layer-fix.js');
      await load('/js/ticket-author-bridge.js');
      installMachineLocationLazyWrapper();
      await load('/js/asset-history.js?v=20260817-1108');
      await load('/js/devolucao-stock-io.js?v=20261228-1');
      await load('/js/dashboard-hotfix.js');
      await load('/js/equipment-list-performance.js');
      await load('/js/category-navigation-fix.js');
      await load('/js/sector-category-guard.js');
      await load('/js/trash-v2.js');
      await load('/js/trash-audit-bridge.js');
      await load('/js/profile-picture-v2.js');
      await load('/js/production-stability.js');
      await load('/js/grid-machine-details.js');
      await load('/js/compact-grid-actions.js');
      await load('/js/user-asset-linking.js?v=20260817-1017');
      await load('/js/responsible-autocomplete.js');
      await load('/js/dashboard-tabs.js');
      ensureStockLazyTab();
      ensureMapLazyTab();
      ensureAgentsLazyTab();
      handleLazyHash();
      await load('/js/nav-label-fix.js?v=20260814-1');
      await load('/js/navbar-v5.js?v=20261103-2');
      installConfigLazyLoader();
      await load('/js/search-center-v2.js');
      document.querySelector('link[data-rrn-search-center-v2]')?.setAttribute('data-rrn-search-center', '1');
      document.querySelector('script[data-rrn-src="/js/search-center-v2.js"]')?.setAttribute('data-rrn-search-center', '1');
      await load('/js/dashboard-quality-fixes.js');
      await load('/js/mobile-asset-page.js?v=20260817-1042');
    }

    if (!window.supabase?.createClient) await load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2');
    await load('/js/tenant-branding-runtime.js');
    if (isDashboard) await load('/js/maintenance-waiting-queue.js');

    if (document.getElementById('formLogin')) {
      await load('/js/tenant-login-context.js');
      await window.RRN_TENANT_LOGIN_READY;
      await load('/js/auth-v2.js');
      window.RRN_PREVIEW?.seed?.(false);
      return;
    }

    if (isDashboard) {
      await load('/js/tenant-runtime.js');
      await load('/js/remote-inventory-sync.js');
      await load('/js/agent-delete-bridge.js?v=20260814-1');
      await load('/js/agent-delete-choice.js?v=20260817-1');
      await load('/js/backend-v2.js');
      await load('/js/backend-status.js');

      // password-management costumava puxar agent-management automaticamente.
      // O marcador temporário impede esse side effect; a aba Agentes carrega sob demanda.
      const isolateAgentBoot = !window.RRN_AGENT_MANAGEMENT && !window.__RRN_AGENT_MANAGEMENT__;
      if (isolateAgentBoot) window.__RRN_AGENT_MANAGEMENT__ = true;
      await load('/js/password-management.js');
      if (isolateAgentBoot && !window.RRN_AGENT_MANAGEMENT) delete window.__RRN_AGENT_MANAGEMENT__;

      await load('/js/dashboard-customize-v2.js');
      installConfigLazyLoader();
      window.verificarPermissoes?.();
      window.RRN_UI?.updateOverview?.();
      window.RRN_TABS?.renderHome?.();
      window.RRN_DASHBOARD_CUSTOMIZE?.refresh?.();
      window.RRN_ICONS?.decorateStatic?.();
      window.RRN_GRID_DETAILS?.enhanceAll?.();
      window.RRN_COMPACT_ACTIONS?.enhance?.();
      window.RRN_USER_ASSETS?.refreshCards?.();
      window.RRN_RESPONSIBLE_AUTOCOMPLETE?.refresh?.();
      ensureStockLazyTab();
      ensureMapLazyTab();
      ensureAgentsLazyTab();
      handleLazyHash();
    }
  })().catch(error => {
    console.error('Falha ao inicializar o RRN Manager:', error);
    const notice = document.getElementById('backendNotice');
    if (notice) { notice.hidden = false; notice.textContent = error.message || 'Falha ao iniciar o backend.'; }
  });
})();
