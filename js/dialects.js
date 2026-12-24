// 方言共享层：腔调清单 + PK 投票存取（本设备 localStorage，不进存档 schema）
export const DIALECTS = [
  { id:'xiaochen', label:'🌀 台湾腔' },
  { id:'xiaoni',   label:'🌶️ 陕西腔' },
  { id:'xiaobei',  label:'⛄ 东北腔' },
];
export const DIA_TAG = 'd1';   // 方言音频重生成时递增

const PK_KEY = 'gushi_dialect_pk';
export function pkAll(){ try { return JSON.parse(localStorage.getItem(PK_KEY) || '{}'); } catch(e){ return {}; } }
export function pkGet(ver, d){ return pkAll()[ver+':'+d] || null; }
export function pkSet(ver, d, id){
  try {
    const o = pkAll();
    o[ver+':'+d] = id;
    localStorage.setItem(PK_KEY, JSON.stringify(o));
  } catch(e){}
}
