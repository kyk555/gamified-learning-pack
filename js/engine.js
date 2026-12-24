// 核心引擎：状态 · 日程 · 连击/守护符 · 诗星经济 · 充能排程 · 任务面板
import { loadState, saveState } from './storage.js?v=1224-165802';
import { VERSIONS } from '../data/index.js?v=1224-165802';

export let S = null;
export function save(){ saveState(S); }
export function init(){ S = loadState(); return S; }
export function startNew({ ver, name, start }){
  S = { ver, name, start, stars:0, streak:0, lastActive:null, voiceName:'zh-TW-HsiaoYuNeural', sfxOn:true,
        shields:0, coupons:[], redeemed:[],
        done:{}, starsByDay:{}, charges:{}, reviewDone:{}, boss:{}, grade:null,
        rest:{}, reported:{}, daily:{} };
  save(); return S;
}
export function V(){ return VERSIONS[S.ver]; }
export function lessons(){ return V().lessons; }
export function byDay(d){ return lessons().find(x=>x.d===d); }

export function todayStr(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
export function addDays(ds,n){ const[y,m,d]=ds.split('-').map(Number); const dt=new Date(y,m-1,d+n); return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0'); }
export function diffDays(a,b){ const p=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d);}; return Math.round((p(b)-p(a))/86400000); }
export function curDay(){ return Math.min(Math.max(diffDays(S.start, todayStr())+1, 1), 7); }
export function isUnlocked(d){ return d <= curDay(); }

/* 连击与守护符 */
export function touchActive(){
  const t = todayStr();
  if(!S.lastActive){ S.streak = 1; }
  else if(S.lastActive === t){ /* 今天已活跃 */ }
  else {
    const gap = diffDays(S.lastActive, t);
    let broken = false;
    for(let i=1;i<gap;i++){ if(!S.rest[addDays(S.lastActive,i)]) broken = true; }
    if(broken && S.shields > 0){ S.shields--; broken = false; }
    S.streak = broken ? 1 : S.streak + 1;
  }
  S.lastActive = t; save();
}
export function buyShield(){
  if(S.shields >= 2) return { ok:false, msg:'守护符最多囤 2 张（留一点紧迫感才灵）' };
  if(S.stars < 5) return { ok:false, msg:'诗星不够（需要 5 颗）' };
  S.stars -= 5; S.shields += 1; save();
  return { ok:true, msg:`守护符到手！断签那天会自动用掉一张（现有 ${S.shields} 张）` };
}

/* 充能排程：每课 D+1 / D+3（按实际通关日期推算；老存档回退开始日期推算） */
export function doneDate(d){
  const v = S.done[d];
  return typeof v === 'string' ? v : (v ? addDays(S.start, d-1) : null);
}
export function dueReviews(){
  const t = todayStr(); const out = [];
  lessons().forEach(x=>{
    const dayDate = doneDate(x.d);
    if(!dayDate) return;
    const gap = diffDays(dayDate, t);
    if((gap===1 || gap===3) && !S.reviewDone[x.d+':'+gap]) out.push({ les:x, gap });
  });
  return out;
}
export function chargeDone(les, gap){
  S.reviewDone[les.d+':'+gap] = true;
  S.charges[les.t] = (S.charges[les.t]||0)+1;
  S.stars += 1; touchActive(); save();
}

/* 每日任务面板：学新关 / 充能 / 朗读 */
export function todayTasks(){
  const t = todayStr(); const d = S.daily[t] = S.daily[t] || {};
  const cd = curDay();
  const due = dueReviews();
  return {
    learn: !!S.done[cd],
    charge: due.length === 0 || !!d.chargeAll,
    speak: !!d.speak,
    cd, due
  };
}
export function markSpeak(){ const t=todayStr(); S.daily[t] = S.daily[t]||{}; S.daily[t].speak = true; save(); }
export function markChargeAll(){ const t=todayStr(); S.daily[t] = S.daily[t]||{}; S.daily[t].chargeAll = true; save(); }

/* 奖励券 */
export function setCoupons(list){ S.coupons = list; save(); }
export function redeemCoupon(idx){
  const COST = 10;
  const c = S.coupons[idx];
  if(!c) return { ok:false, msg:'没有这张券' };
  if(S.stars < COST) return { ok:false, msg:'诗星不够（兑换一张需要 10 颗）' };
  S.stars -= COST;
  S.redeemed.push({ name:c, date: todayStr() });
  save();
  return { ok:true, msg:`兑换成功：${c}！找家长兑现吧 🎁` };
}

/* 通关（S.done 存实际通关日期，充能与周报按它推算） */
export function finishLesson(les, star){
  const prev = S.starsByDay[les.d] || 0;
  if(star > prev){ S.stars += (star - prev); S.starsByDay[les.d] = star; }
  if(!S.done[les.d]){ S.done[les.d] = todayStr(); }
  touchActive(); save();
}
export function collectedCount(){ return lessons().filter(x=>S.done[x.d]).length; }
