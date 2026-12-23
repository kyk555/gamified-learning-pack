// 充能站：到期复习（D+1/D+3）逐个充能；诗灵按充能次数点亮→金色
import { S, V, byDay, lessons, dueReviews, chargeDone, markChargeAll } from '../engine.js?v=20261223f';
import { dailyReport } from '../app.js?v=20261223f';
import { renderReciteInline } from './lesson-inline.js?v=20261223f';
import { sfx, confetti } from '../juice.js?v=20261223f';

export function renderCharge(root, go){
  const due = dueReviews();
  const el = root;
  const done = lessons().filter(x=>S.done[x.d]);
  let html = `<h2 class="view-title kai">充能站</h2>
    <div class="map-note">诗灵的记忆会慢慢变暗——按记忆规律，第 2 天和第 4 天各回来充能一次（背一遍，约 2 分钟）。充能满 3 次，诗灵升级金色 ✨</div>`;
  if(!due.length){
    html += '<div class="card" style="text-align:center;">今天没有到期的复习 ✅</div>';
    html += done.map(x=>`<div class="chg-card"><span class="chg-emo ${chgCls(x.t)}">${x.emo}</span><div style="flex:1;"><b>${x.t}</b> · ${x.spirit}<div class="small">已充能 ${S.charges[x.t]||0}/3 次</div></div></div>`).join('')
      || '<div class="small" style="text-align:center;">先去闯第 1 关吧！</div>';
  } else {
    html += due.map(r=>`<div class="chg-card"><span class="chg-emo">${r.les.emo}</span>
      <div style="flex:1;"><b>${r.les.t}</b> · ${r.les.spirit} <span class="small">（第 ${r.gap===1?2:4} 天复习）</span></div>
      <button class="btn mini" data-gap="${r.gap}" data-d="${r.les.d}">去充能</button></div>`).join('');
  }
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
