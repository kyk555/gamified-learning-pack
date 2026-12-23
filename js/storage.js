// 存储适配层：现在=localStorage（无账号不上传）；未来量大可换云同步实现，视图层不用改
const KEY = 'gushi_app_v1';
export function loadState(){ try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch(e){ return null; } }
export function saveState(s){ try { localStorage.setItem(KEY, JSON.stringify(s)); } catch(e){ console.warn('保存失败', e); } }
export function clearState(){ try { localStorage.removeItem(KEY); } catch(e){} }
