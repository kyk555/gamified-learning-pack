// 地图主页：蜿蜒闯关地图（场景感）+ 向导诗灵 + 今日任务面板 + Boss 入口 + 守护符/奖励券
import { S, V, lessons, curDay, dueReviews, todayTasks, save, buyShield, redeemCoupon } from '../engine.js?v=20261224b';
import { showModal, hideModal } from '../app.js?v=20261224b';
import { sfx } from '../juice.js?v=20261224b';
import { regionOf } from '../scene.js?v=20261224b';
import { mountMap3D, webglOK, disposeMap3D } from './map3d.js?v=20261224b';

const POS = [[60,400],[250,300],[420,200],[600,110],[130,150],[320,80],[510,40]];
const SVG_POS = [[70,80],[230,80],[390,80],[550,80],[550,250],[390,250],[230,250]];

export function renderMap(root, go){
  const ver = V();
  const cd = curDay();
  const due = dueReviews();
  const tasks = todayTasks();
  const collected = lessons().filter(x=>S.done[x.d]).length;
  const svgNodes = lessons().map(x=>{
    const [px,py] = SVG_POS[x.d-1];
    const st = S.done[x.d];
    const cls = st ? 'done' : (x.d<=cd ? 'today' : 'locked');
    const fill = st ? '#DFF0E9' : (x.d<=cd ? '#fff' : '#DDEBE4');
    const stroke = st ? '#1F8A6F' : (x.d<=cd ? '#177E6B' : '#9FB8AE');
    return `<g class="mapnode ${cls}" data-d="${x.d}">
      ${x.d===cd ? `<circle cx="${px}" cy="${py}" r="42" fill="#177E6B" opacity=".14"/>` : ''}
      <circle cx="${px}" cy="${py}" r="31" fill="${fill}" stroke="${stroke}" stroke-width="3"/>
      <text x="${px}" y="${py+6}" text-anchor="middle" font-size="17" font-weight="bold" fill="${st?'#1F8A6F':'#177E6B'}">${st?'✓':x.d}</text>
      <text x="${px}" y="${py+52}" text-anchor="middle" font-size="14" fill="#2F4038">${x.t}</text>
      <text x="${px}" y="${py+70}" text-anchor="middle" font-size="14">${x.emo}</text>
    </g>`;
  }).join('');
  root.querySelectorAll('.vmap, .svgmap-wrap').forEach(el=>el.setAttribute('data-region', regionOf(cd)));
  const guideLine = cd>7 ? '七天挑战已完成！随时刷星级、去 Boss 检授勋。'
    : `今天是第 ${cd} 天，${S.name}！${tasks.learn?'今日关卡已闯 ✓':'今日关卡就绪 →'}${due.length?` 充能站还等着 ${due.length} 个复习任务。`:''}`;
  const taskCell = (ok,label)=>`<div class="task-cell ${ok?'ok':'todo'}"><b>${ok?'✓ '+label:label}</b>${ok?'已完成':'待完成'}</div>`;

  const nodes = lessons().map(x=>{
    const st = S.done[x.d];
    const cls = st ? 'done' : (x.d<=cd ? 'today' : 'locked');
    const isBoss = x.d===7;
    const dotTxt = st ? '✓' : x.d;
    return `<div class="vnode ${cls} ${x.d%2 ? 'side-l' : 'side-r'}" data-d="${x.d}">
      <div class="dot${isBoss ? ' boss' : ''}">${isBoss ? '🧨' : dotTxt}</div>
      <div class="info"><b>${x.t}</b> <span>${x.emo}</span> ${st?'<span class="st-ok">✓ '+('★'.repeat(S.starsByDay[x.d]||1))+'</span>':''}<div class="small">${x.grade}</div></div>
    </div>`;
  }).join('');

  root.innerHTML = `
    <div class="guide-bar"><span class="g-emo">🧙</span><div><b>向导诗灵：</b>${guideLine}</div></div>
    <h2 class="view-title kai">今日任务</h2>
    <div class="task-panel">${taskCell(tasks.learn,'学新关')} ${taskCell(tasks.charge,'给诗灵充能')} ${taskCell(tasks.speak,'朗读挑战')}</div>
    <div class="map-note">${due.length?`⚡ 充能站有 <b>${due.length}</b> 个到期复习（每首约 2 分钟）`:'今天没有到期的复习，充能站很安静。'} · 已收 ${ver.unit} ${collected}/7</div>
    <h2 class="view-title kai">七天挑战地图</h2>
    ${webglOK() ? '<div class="map3d-mount" style="height:520px;border-radius:14px;overflow:hidden;box-shadow:0 4px 18px rgba(46,94,74,.18);cursor:pointer;"></div>'
                : '<div class="vmap"><div class="vmap-spine"></div>' + nodes + '</div>'}
    <div style="display:flex;gap:3mm;margin:4px 0 8px;">
      <div class="task-cell" style="border:1px solid #E3D7C3;"><b>过关标准</b>递减背出＝3★</div>
      <div class="task-cell" style="border:1px solid #E3D7C3;"><b>每关过关</b>${ver.unit}入图鉴</div>
      <div class="task-cell" style="border:1px solid #E3D7C3;"><b>Day7 Boss</b>连背＋授勋</div>
    </div>
    <div id="bossEntry" style="text-align:center;margin-top:12px;">
      ${cd>=7 ? '<button class="btn" data-go="boss">🏆 进 Boss 检 · 七首连背授勋</button>'
              : `<span class="small">第 7 天解锁 Boss 检（七首连背${S.ver==='senior'?'授勋':''}）</span>`}
    </div>
    <div style="display:flex;gap:8px;justify-content:center;margin-top:16px;">
      <button class="btn ghost mini" id="btnShield">🛡 守护符 ×${S.shields}/2（5 诗星）</button>
      <button class="btn ghost mini" id="btnCoupon">🎁 奖励券（10 诗星兑换）</button>
    </div>`;

  const MAP3D_ENABLED = false; // three.js 保留给构造类学习包（人体/地球/汽车）；古诗包走 2D 诗境长卷
  if(MAP3D_ENABLED && webglOK()){
    disposeMap3D();
    mountMap3D(root.querySelector('.map3d-mount'), {
      lessons: lessons(), done: S.done, stars: S.starsByDay, today: cd,
      avatar: S.avatar || '#177E6B', region: regionOf(cd),
      onNodeClick: d => { if(d <= cd){ sfx('click'); go('lesson', d); } else alert('还没解锁，到那天再来！'); }
    });
    return;
  }
  root.querySelectorAll('.svgmap-wrap').forEach(el=>el.remove());
  const meepleHTML = `<div class="meeple" style="--av:${S.avatar||'#177E6B'}">🧒</div>`;
  root.querySelectorAll('.vnode.today').forEach(el=>{ el.insertAdjacentHTML('beforeend', meepleHTML); });
  root.querySelectorAll('.mapnode, .vnode').forEach(el=>el.onclick=()=>{
    const d = +el.dataset.d;
    if(d<=cd){ sfx('click'); go('lesson', d); } else alert('还没解锁，到那天再来！');
  });
  const bb = root.querySelector('[data-go="boss"]');
  if(bb) bb.onclick = ()=>{ sfx('click'); go('boss'); };
  root.querySelector('#btnShield').onclick = ()=>{
    const r = buyShield();
    showModal(`<div class="big">🛡</div><h3>守护符</h3><div style="margin:10px 0;">${r.msg}</div><button class="btn" onclick="document.getElementById('overlay').hidden=true">好的</button>`);
    if(r.ok){ sfx('collect'); renderMap(root, go); }
  };
  root.querySelector('#btnCoupon').onclick = ()=>showCoupons(go);
}

function showCoupons(go){
  const list = S.coupons.length
    ? S.coupons.map((c,i)=>`<div class="coupon-card"><div style="flex:1;">🎟 ${c}</div><button class="btn mini" data-r="${i}">10 ⭐ 兑换</button></div>`).join('')
    : '<div class="card">还没有奖励券——请在「设置」里由家长填写（比如：动画片 30 分钟 / 公园一次 / 挑一个晚餐菜）。</div>';
  const redeemed = S.redeemed.length ? `<div class="small" style="margin-top:10px;">已兑换：${S.redeemed.map(r=>r.name+'（'+r.date+'）').join('、')}</div>` : '';
  showModal(`<h3>🎁 诗星奖励券</h3><div class="small">攒诗星，兑家长手写的奖励——虚拟努力换现实回报。</div>
    <div style="margin:10px 0;">${list}${redeemed}</div>
    <button class="btn ghost" onclick="document.getElementById('overlay').hidden=true">关闭</button>`);
  document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{
    const r = redeemCoupon(+b.dataset.r);
    if(r.ok){ sfx('collect'); hideModal(); renderMap(document.getElementById('view'), go); showModal(`<div class="big">🎉</div><div style="margin:10px 0;">${r.msg}</div><button class="btn" onclick="document.getElementById('overlay').hidden=true">好耶！</button>`); }
    else alert(r.msg);
  });
}
