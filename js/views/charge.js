// 充能站：上方=今天到期的充能任务（可点）；下方=全部诗灵的复习计划路径
// 计划路径口径：学过的关按实际通关日期推 D+1/D+3；没学的显示「第 N 关 · 还没学到」
import { S, V, byDay, lessons, dueReviews, chargeDone, markChargeAll, doneDate, todayStr, addDays, diffDays } from '../engine.js?v=1224-171826';
import { dailyReport } from '../app.js?v=1224-171826';
import { renderReciteInline } from './lesson-inline.js?v=1224-171826';
import { sfx, confetti } from '../juice.js?v=1224-171826';

export function renderCharge(root, go){
  const due = dueReviews();
  const t = todayStr();
  const el = root;
  let html = `<h2 class="view-title kai">充能站</h2>
    <div class="map-note">诗灵的记忆会慢慢变暗——通关后第 2 天和第 4 天各回来充能一次（背一遍，约 2 分钟）。充能满 3 次，诗灵升级金色 ✨</div>`;
  if(due.length){
    html += `<h3 style="margin:12px 0 8px;">⚡ 今天到期的充能</h3>` + due.map(r=>`<div class="chg-card"><span class="chg-emo">${r.les.emo}</span>
      <div style="flex:1;"><b>${r.les.t}</b> · ${r.les.spirit} <span class="small">（第 ${r.gap===1?2:4} 天复习）</span></div>
      <button class="btn mini" data-gap="${r.gap}" data-d="${r.les.d}">去充能</button></div>`).join('');
  } else {
    html += '<div class="card" style="text-align:center;">今天没有到期的复习 ✅</div>';
  }
  html += `<h3 style="margin:16px 0 8px;">🗺 复习计划全路径</h3>`;
  html += lessons().map(x=>{
    const dd = doneDate(x.d);
    const c = S.charges[x.t]||0;
    if(!dd){
      return `<div class="chg-card plan-locked"><span class="chg-emo">${x.emo}</span>
        <div style="flex:1;"><b>${x.t}</b> · ${x.spirit}<div class="small">第 ${x.d} 关 · 还没学到，通关后自动排入</div></div></div>`;
    }
    const nodes = [1,3].map(gap=>{
      const dt = addDays(dd, gap);
      const done = !!S.reviewDone[x.d+':'+gap];
      const late = !done && diffDays(dt, t) > 0;
      const cls = done ? 'p-done' : (dt===t ? 'p-today' : (late ? 'p-late' : ''));
      const txt = done ? '✓ 已充' : (dt===t ? '⚡ 今天' : (late ? '待补' : dt.slice(5)));
      return `<span class="plan-node ${cls}">充${gap===1?'①':'②'} ${txt}</span>`;
    }).join('');
    const gold = c>=3 ? ' <b style="color:#D4A017;">✨ 金色诗灵</b>' : (c>0 ? `<span class="small">充能 ${c}/3</span>` : '');
    return `<div class="chg-card"><span class="chg-emo ${chgCls(x.t)}">${x.emo}</span>
      <div style="flex:1;"><b>${x.t}</b> · ${x.spirit}<div class="small">通关 ${dd.slice(5)}　${nodes}${gold}</div></div></div>`;
  }).join('');
  el.innerHTML = html;
  el.querySelectorAll('button[data-d]').forEach(b=>b.onclick=()=>{
    const les = byDay(+b.dataset.d); const gap = +b.dataset.gap;
    renderReciteInline(el, {
      title:`⚡ 充能任务：背一遍《${les.t}》`,
      note:'充能模式：看首字提示背，背完喊家长点「充能成功」。',
      les, lockGate:'first',
      onStamp(){
        chargeDone(les, gap);
        const c = S.charges[les.t];
        sfx('charge'); confetti(c>=3 ? 60 : 25);
        el.innerHTML = `<div style="text-align:center;padding:40px 0;">
          <div style="font-size:44px;">⚡</div>
          <div style="color:#3E7C4F;font-weight:bold;font-size:17px;">充能成功！${les.spirit} ${les.emo} ${c>=3?'已升到金色 ✨':'亮起来了'}（${c}/3）</div>
          <div style="margin-top:16px;"><button class="btn" id="chgBack">回充能站 →</button></div></div>`;
        el.querySelector('#chgBack').onclick = ()=>{ renderCharge(root, go); dailyReport(go); };
      }
    });
  });
  if(!due.length){ markChargeAll(); }
}
function chgCls(t){ const c = S.charges[t]||0; return c>=3?'gold':(c>0?'lit':''); }
