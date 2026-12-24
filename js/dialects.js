// 方言共享层：国内腔/国际腔两组（按钮带国家/地区地图剪影=知识点）+ PK 投票存取
// 国内腔：edge 免费端点四组（台湾腔=闽南系近似；四川/闽南原生/福州无声源，付费源 backlog）
// 国际腔：全部译诗版（母语声读该语译文，译文 json 由 gen-world-i18n.py 生成）
export const DIA_TABS = [
  { key:'domestic', label:'🀄 国内腔', items:[
    { id:'xiaochen', label:'台湾腔', ic:'cn' },
    { id:'hiugaai',  label:'粤语',   ic:'cn' },
    { id:'xiaoni',   label:'陕西腔', ic:'cn' },
    { id:'xiaobei',  label:'东北腔', ic:'cn' },
  ]},
  { key:'world', label:'国际腔', items:[
    { id:'emma',     label:'英语',   ic:'us' },
    { id:'nanami',   label:'日语',   ic:'jp' },
    { id:'hyunsu',   label:'韩语',   ic:'kr' },
    { id:'swara',    label:'印度语', ic:'in' },
    { id:'salma',    label:'阿拉伯语', ic:'sa' },
    { id:'svetlana', label:'俄语',   ic:'ru' },
    { id:'prem',     label:'泰语',   ic:'th' },
  ]},
];
/* 国家/地区地图剪影（简化示意，知识点向；fill 用 currentColor） */
export const MAP_ICONS = {
  cn: 'M7 4 L13 2 L19 3 L24 6 L28 10 L26 15 L20 17 L15 21 L9 19 L4 15 L3 9 Z',
  us: 'M2 8 L12 5 L22 5 L30 8 L29 13 L21 17 L9 17 L3 12 Z',
  jp: 'M22 3 L26 6 L27 11 L23 15 L18 16 L15 13 L16 9 L13 7 L15 4 Z',
  kr: 'M13 4 Q20 3 21 8 L22 13 Q19 18 15 20 Q11 18 12 13 Q11 8 13 4 Z',
  in: 'M10 4 L21 4 L24 9 L19 12 L20 18 L16 22 L13 18 L12 12 L8 8 Z',
  sa: 'M4 9 L18 6 L28 9 L27 15 L14 18 L5 15 Z',
  ru: 'M2 5 L16 3 L30 6 L29 11 L20 10 L16 14 L8 12 L4 8 Z',
  th: 'M8 5 Q16 3 20 7 L23 11 L18 12 L19 17 L16 22 L14 17 L11 12 L7 9 Z',
};
export function mapSVG(ic){
  const d = MAP_ICONS[ic] || MAP_ICONS.cn;
  return '<svg class="dia-ic" viewBox="0 0 32 24" aria-hidden="true"><path d="' + d + '" fill="currentColor" stroke="none"/></svg>';
}
export const DIA_TAG = 'd3';   // v3：国际腔全线译诗版+新增四语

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
