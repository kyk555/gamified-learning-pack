// 方言共享层：国内腔/国际腔两组 + PK 投票存取（本设备 localStorage，不进存档 schema）
// 国内腔：edge 免费端点四组（台湾腔=闽南系近似；四川/闽南原生/福州免费端点无声源，四川话付费源 backlog）
export const DIA_TABS = [
  { key:'domestic', label:'🀄 国内腔', items:[
    { id:'xiaochen', label:'🌀 台湾腔' },
    { id:'hiugaai',  label:'🏮 粤语' },
    { id:'xiaoni',   label:'🌶️ 陕西腔' },
    { id:'xiaobei',  label:'⛄ 东北腔' },
  ]},
  { key:'world', label:'🌏 国际腔', items:[
    { id:'emma',    label:'🇺🇸 英语' },
    { id:'nanami',  label:'🇯🇵 日语' },
    { id:'hyunsu',  label:'🇰🇷 韩语' },
  ]},
];
export const DIA_TAG = 'd2';   // v2：国际腔改译诗版   // 方言音频重生成时递增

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
