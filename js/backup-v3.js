(() => {
  'use strict';
  const KEYS = ['setores','rrn_stock_assets','chamados','asset_history','asset_trash'];
  function safeParse(key, fallback) { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } }
  function currentTenant() { return window.RRN_SESSION?.tenantId || safeParse('usuarioLogado', {})?.tenant_id || null; }
  function collectBackup() {
    let setores = safeParse('setores', []);
    try { if (typeof window.setores !== 'undefined' && Array.isArray(window.setores)) setores = window.setores; } catch {}
    return { product:'RRN Manager', version:6, exportedAt:new Date().toISOString(), tenantId:currentTenant(),
      setores, rrn_stock_assets:safeParse('rrn_stock_assets',[]), chamados:safeParse('chamados',[]),
      asset_history:safeParse('asset_history',[]), asset_trash:safeParse('asset_trash',[]) };
  }
  function download(blob, filename) {
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function exportTxt() {
    const data=collectBackup();
    download(new Blob([JSON.stringify(data,null,2)],{type:'text/plain;charset=utf-8'}),`sustein-backup-${new Date().toISOString().slice(0,10)}.txt`);
  }
  function loadXlsx() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    if (window.__RRN_XLSX_PROMISE__) return window.__RRN_XLSX_PROMISE__;
    window.__RRN_XLSX_PROMISE__=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
      script.onload=()=>window.XLSX?resolve(window.XLSX):reject(new Error('Biblioteca Excel indisponível.'));
      script.onerror=()=>reject(new Error('Não foi possível carregar o suporte a arquivos Excel. Verifique sua conexão.'));
      document.head.appendChild(script);
    });
    return window.__RRN_XLSX_PROMISE__;
  }
  async function exportExcel() {
    const XLSX=await loadXlsx(), data=collectBackup(), wb=XLSX.utils.book_new();
    const meta=[['Campo','Valor'],['Produto',data.product],['Versão',data.version],['Exportado em',data.exportedAt],['Workspace',data.tenantId||'']];
    XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(meta),'Informações');
    KEYS.forEach(key=>{
      const rows=[['Registro JSON'],...(Array.isArray(data[key])?data[key]:[]).map(item=>[JSON.stringify(item)])];
      XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows),key.slice(0,31));
    });
    const bytes=XLSX.write(wb,{bookType:'xlsx',type:'array'});
    download(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),`sustein-backup-${new Date().toISOString().slice(0,10)}.xlsx`);
  }
  function validateBackup(data) {
    if(!data||typeof data!=='object'||!Array.isArray(data.setores)) throw new Error('O arquivo não contém um backup válido do Sustein.');
    if(data.tenantId&&currentTenant()&&data.tenantId!==currentTenant()){
      if(!confirm('Este backup pertence a outro workspace. Deseja restaurá-lo no workspace atual?')) throw new Error('Importação cancelada.');
    }
  }
  function saveBackup(data) {
    validateBackup(data);
    KEYS.forEach(key=>localStorage.setItem(key,JSON.stringify(Array.isArray(data[key])?data[key]:[])));
    alert('Backup completo restaurado: inventário, estoque de TI, chamados, histórico e lixeira.');
    location.reload();
  }
  function importTxt(file) {
    const reader=new FileReader();
    reader.onload=()=>{try{saveBackup(JSON.parse(String(reader.result||'')));}catch(e){if(!/cancelada/i.test(e.message||''))alert('Falha na importação: '+e.message);}};
    reader.onerror=()=>alert('Não foi possível ler o arquivo TXT.');
    reader.readAsText(file,'UTF-8');
  }
  async function importExcel(file) {
    try {
      const XLSX=await loadXlsx(), bytes=await file.arrayBuffer(), wb=XLSX.read(bytes,{type:'array'}), data={};
      KEYS.forEach(key=>{
        const sheet=wb.Sheets[key.slice(0,31)];
        if(!sheet){data[key]=[];return;}
        const rows=XLSX.utils.sheet_to_json(sheet,{header:1,defval:''});
        data[key]=rows.slice(1).filter(row=>row[0]).map(row=>JSON.parse(String(row[0])));
      });
      const info=wb.Sheets['Informações'];
      if(info){const rows=XLSX.utils.sheet_to_json(info,{header:1,defval:''});const meta=Object.fromEntries(rows.slice(1).map(r=>[r[0],r[1]]));data.tenantId=meta.Workspace||null;}
      data.product='RRN Manager';data.version=6;
      saveBackup(data);
    } catch(e) { if(!/cancelada/i.test(e.message||'')) alert('Falha ao importar Excel: '+e.message); }
  }
  function importBackup(event) {
    const file=event?.target?.files?.[0]; if(!file)return;
    const ext=file.name.split('.').pop().toLowerCase();
    if(ext==='xlsx'||ext==='xls') importExcel(file);
    else importTxt(file);
    event.target.value='';
  }
  function install() {
    window.exportarBackupJSON=exportTxt;
    window.exportarBackupTXT=exportTxt;
    window.exportarBackupExcel=exportExcel;
    window.importarBackupJSON=importBackup;
    window.importarBackupArquivo=importBackup;
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
  window.addEventListener('load',install);
})();