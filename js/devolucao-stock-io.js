(() => {
  'use strict';
  if (window.__RRN_DEVOLUCAO_STOCK_IO__) return;
  window.__RRN_DEVOLUCAO_STOCK_IO__ = true;

  const KEYS = ['setores', 'rrn_stock_assets', 'asset_history'];
  const LABELS = {
    setores: 'Máquinas em uso',
    rrn_stock_assets: 'Estoque TI',
    asset_history: 'Devoluções e movimentações'
  };
  const today = () => new Date().toISOString().slice(0, 10);
  const parse = key => {
    try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; }
    catch { return []; }
  };
  const tenantId = () => window.RRN_SESSION?.tenantId || (() => {
    try { return JSON.parse(localStorage.getItem('usuarioLogado') || '{}')?.tenant_id || null; } catch { return null; }
  })();
  const collect = () => ({
    product: 'Sustein - Devolução / Estoque TI',
    version: 1,
    exportedAt: new Date().toISOString(),
    tenantId: tenantId(),
    setores: (() => { try { return Array.isArray(window.setores) ? window.setores : parse('setores'); } catch { return parse('setores'); } })(),
    rrn_stock_assets: parse('rrn_stock_assets'),
    asset_history: parse('asset_history')
  });
  function download(blob, name) {
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }
  function notify(message) {
    const node = document.createElement('div');
    node.textContent = message;
    Object.assign(node.style, {position:'fixed',right:'20px',bottom:'20px',zIndex:999999,padding:'12px 16px',borderRadius:'10px',background:'#163A4D',color:'#fff',font:'600 13px Inter, sans-serif',boxShadow:'0 8px 24px #0003'});
    document.body.appendChild(node); setTimeout(() => node.remove(), 3500);
  }
  function exportTxt() {
    const data = collect();
    download(new Blob([JSON.stringify(data, null, 2)], {type:'text/plain;charset=utf-8'}), 'sustein-devolucao-estoque-ti-' + today() + '.txt');
    notify('Exportação TXT concluída.');
  }
  function loadXlsx() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    if (!window.__RRN_XLSX_PROMISE__) window.__RRN_XLSX_PROMISE__ = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
      s.onload = () => window.XLSX ? resolve(window.XLSX) : reject(new Error('Biblioteca Excel indisponível.'));
      s.onerror = () => reject(new Error('Não foi possível carregar o suporte a Excel. Verifique a conexão.'));
      document.head.appendChild(s);
    });
    return window.__RRN_XLSX_PROMISE__;
  }
  async function exportExcel() {
    try {
      const XLSX = await loadXlsx(), data = collect(), wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Campo','Valor'],['Produto',data.product],['Exportado em',data.exportedAt],['Workspace',data.tenantId || '']]), 'Informações');
      KEYS.forEach(key => {
        const rows = [['Registro JSON'], ...data[key].map(item => [JSON.stringify(item)])];
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), LABELS[key].slice(0,31));
      });
      const bytes = XLSX.write(wb, {bookType:'xlsx', type:'array'});
      download(new Blob([bytes], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), 'sustein-devolucao-estoque-ti-' + today() + '.xlsx');
      notify('Exportação Excel concluída.');
    } catch (error) { alert(error.message || 'Falha ao exportar Excel.'); }
  }
  function chooser(mode) {
    document.getElementById('rrnDevStockFormatModal')?.remove();
    const overlay = document.createElement('div');
    overlay.id = 'rrnDevStockFormatModal';
    Object.assign(overlay.style, {position:'fixed',inset:'0',zIndex:999998,display:'grid',placeItems:'center',background:'#071923aa',padding:'18px'});
    overlay.innerHTML = '<div style="width:min(420px,100%);padding:22px;border-radius:16px;background:var(--rrn-surface,#fff);color:var(--rrn-text,#163A4D);box-shadow:0 20px 60px #0005"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><strong style="font-size:17px">' + (mode === 'export' ? 'Exportar devolução / estoque TI' : 'Importar devolução / estoque TI') + '</strong><button type="button" data-close style="border:0;background:transparent;font-size:24px;cursor:pointer;color:inherit">×</button></div><p style="font-size:13px;opacity:.75;margin:8px 0 18px">Escolha o formato do arquivo.</p><div style="display:flex;gap:10px"><button type="button" data-format="txt" style="flex:1;padding:12px;border-radius:9px;border:1px solid #9aaab3;background:transparent;color:inherit;font-weight:700">TXT</button><button type="button" data-format="xlsx" style="flex:1;padding:12px;border:0;border-radius:9px;background:#2f7d78;color:white;font-weight:700">Excel (.xlsx)</button></div></div>';
    document.body.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.addEventListener('click', e => { if (e.target === overlay || e.target.closest('[data-close]')) close(); });
    overlay.querySelector('[data-format="txt"]').addEventListener('click', () => {
      close();
      if (mode === 'export') exportTxt(); else chooseImportFile('.txt, text/plain');
    });
    overlay.querySelector('[data-format="xlsx"]').addEventListener('click', () => {
      close();
      if (mode === 'export') exportExcel(); else chooseImportFile('.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel');
    });
  }
  function chooseImportFile(accept) {
    const input = document.createElement('input'); input.type = 'file'; input.accept = accept; input.hidden = true;
    document.body.appendChild(input);
    input.addEventListener('change', async () => {
      const file = input.files?.[0]; input.remove();
      if (file) await importFile(file);
    }, {once:true});
    input.click();
  }
  function validate(data) {
    if (!data || typeof data !== 'object' || !Array.isArray(data.setores) || !Array.isArray(data.rrn_stock_assets) || !Array.isArray(data.asset_history)) {
      throw new Error('Arquivo inválido: não contém os dados de máquinas, estoque e histórico.');
    }
    if (data.tenantId && tenantId() && data.tenantId !== tenantId() && !confirm('Este arquivo pertence a outro workspace. Deseja importar mesmo assim?')) throw new Error('Importação cancelada.');
    if (!confirm('A importação substituirá os dados atuais de Máquinas em uso, Estoque TI e Histórico de devoluções/movimentações. Deseja continuar?')) throw new Error('Importação cancelada.');
  }
  function save(data) {
    validate(data);
    KEYS.forEach(key => localStorage.setItem(key, JSON.stringify(data[key])));
    try { if (Array.isArray(window.setores)) window.setores = data.setores; } catch {}
    alert('Importação concluída. Máquinas em uso, Estoque TI e histórico foram atualizados.');
    location.reload();
  }
  async function importFile(file) {
    try {
      let data;
      if (/\.xlsx?$/i.test(file.name)) {
        const XLSX = await loadXlsx(), wb = XLSX.read(await file.arrayBuffer(), {type:'array'});
        data = {};
        const sheetNames = {setores:'Máquinas em uso',rrn_stock_assets:'Estoque TI',asset_history:'Devoluções e movimentações'};
        KEYS.forEach(key => {
          const sheet = wb.Sheets[sheetNames[key]];
          if (!sheet) throw new Error('A planilha não contém a aba "' + sheetNames[key] + '".');
          data[key] = XLSX.utils.sheet_to_json(sheet, {header:1,defval:''}).slice(1).filter(row => row[0]).map(row => JSON.parse(String(row[0])));
        });
        const info = wb.Sheets['Informações'];
        if (info) { const rows = XLSX.utils.sheet_to_json(info,{header:1,defval:''}); const meta = Object.fromEntries(rows.slice(1).map(row => [row[0],row[1]])); data.tenantId = meta.Workspace || null; }
      } else {
        data = JSON.parse(await file.text());
      }
      save(data);
    } catch (error) { if (!/cancelada/i.test(error.message || '')) alert('Falha na importação: ' + error.message); }
  }
  function findPanel() {
    const candidates = [...document.querySelectorAll('h1,h2,h3,p,span,div,section')];
    return candidates.find(el => {
      if (el.dataset.rrnDevStockIo || el.children.length > 8) return false;
      const text = (el.innerText || '').trim().toLowerCase();
      return text.includes('registrar devolução') || text.includes('registrar devolucao') || text.includes('devolução / estoque ti') || text.includes('devolucao / estoque ti');
    });
  }
  function installButtons() {
    if (document.getElementById('rrnDevStockIoToolbar')) return true;
    const anchor = findPanel();
    if (!anchor) return false;
    let host = anchor.closest('section,article,.panel,.card') || anchor.parentElement;
    if (!host || host === document.body) host = anchor.parentElement;
    if (!host) return false;
    const bar = document.createElement('div');
    bar.id = 'rrnDevStockIoToolbar';
    bar.setAttribute('aria-label','Importar e exportar devolução e estoque TI');
    Object.assign(bar.style,{display:'flex',flexWrap:'wrap',gap:'9px',alignItems:'center',margin:'12px 0 16px'});
    bar.innerHTML = '<button type="button" data-dev-stock-export style="border:0;border-radius:9px;padding:10px 14px;background:#2f7d78;color:#fff;font-weight:750;cursor:pointer">⬇ Exportar</button><button type="button" data-dev-stock-import style="border:1px solid currentColor;border-radius:9px;padding:10px 14px;background:transparent;color:inherit;font-weight:750;cursor:pointer">⬆ Importar</button><small style="opacity:.7">Devolução / Estoque TI · TXT ou Excel</small>';
    bar.querySelector('[data-dev-stock-export]').addEventListener('click', () => chooser('export'));
    bar.querySelector('[data-dev-stock-import]').addEventListener('click', () => chooser('import'));
    host.insertBefore(bar, host.firstChild);
    return true;
  }
  function boot() {
    installButtons();
    const observer = new MutationObserver(() => installButtons());
    observer.observe(document.body, {childList:true,subtree:true});
    setTimeout(() => observer.disconnect(), 30000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true}); else boot();
})();