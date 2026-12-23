// 家长周报：最近 7 天完成情况 + 连击 + 未来复习预告
import { S, lessons, addDays, todayStr, dueReviews, collectedCount } from '../engine.js?v=20261223g';

export function renderWeek(root, go){
  const t = todayStr();
  const rows = [];
  for(let i=6;i>=0;i--){
    const ds = addDays(t, -i);
    const dayNum = diffFromStart(ds);
    const les = dayNum>=1 && dayNum<=7 ? lessons().find(x=>x.d===dayNum) : null;
    rows.push(`<tr><td>${ds}</td><td>${les?`第${les.d}关 ${les.t}`:'—'}</td><td>${S.done[les?les.d:'x']&&les&&S.done[les.d]?'✓ 通关 '+('★'.repeat(S.starsByDay[les.d]||1)):'—'}</td><td>${S.rest[ds]?'休战':'—'}</td></tr>`);
  }
  const upcoming = [];
  for(let i=1;i<=7;i++){
    const ds = addDays(t, i);
    lessons().forEach(x=>{
      if(!S.done[x.d]) return;
      const gap = diffFromStart(ds) - x.d;
      if(gap===1 || gap===3) upcoming.push(`${ds}：《${x.t}》第 ${gap===1?2:4} 天复习`);
    });
  }
  const dueNow = dueReviews();
  root.innerHTML = `<h2 class="view-title kai">家长周报</h2>
    <div class="card">小侠：<b>${S.name}</b>（${S.ver ? '版本见地图' : ''}）· 连击 <b>${S.streak}</b> 天 · 总诗星 <b>${S.stars}</b> · 收集 <b>${collectedCount()}/7</b></div>
    <div class="map-note">${dueNow.length?`今天有 ${dueNow.length} 个到期复习，记得进充能站`:'今天没有到期复习'}</div>
    <table class="wk-table"><tr><th>日期</th><th>当日关卡</th><th>完成</th><th>休战</th></tr>${rows.join('')}</table>
    <h3 style="margin-top:14px;">未来 7 天复习预告</h3>
    <div class="card small">${upcoming.length?upcoming.join('<br>'):'暂无（通关后自动排入）'}</div>
    <div class="small" style="text-align:center;margin-top:10px;">家长每天只有一个动作：验收盖章。其余交给系统。</div>`;
}
function diffFromStart(ds){
  const p = s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d);};
  const [y,m,d] = S.start.split('-').map(Number);
  return Math.round((p(ds)-p(new Date(y,m-1,d)))/86400000)+1;
}
