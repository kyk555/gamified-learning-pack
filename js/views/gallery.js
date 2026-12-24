// 图鉴：收集进度 + 充能状态（点亮/金色）
import { S, V, lessons } from '../engine.js?v=1224-1701';

export function renderGallery(root, go){
  const L7 = lessons();
  const got = L7.filter(x=>S.done[x.d]).length;
  root.innerHTML = `<h2 class="view-title kai">${V().unit}图鉴</h2>
    <div class="small" style="text-align:center;">点亮 = 学会 · 金色 = 充能满 3 次 · 收集进度 ${got}/7</div>
    <div class="gal-grid">${L7.map(x=>{
      const c = S.charges[x.t]||0;
      return `<div class="gal-cell ${S.done[x.d]?'got':''} ${c>=3?'g3':''}"><div class="e">${x.emo}</div>
        <div class="n">${x.spirit}</div><div class="n small">${S.done[x.d]?(c>=3?'金色 ✨':(c>0?'已点亮':'已收服')):'未解锁'}</div></div>`;
    }).join('')}</div>
    <div style="text-align:center;margin-top:18px;">${got===7?'<button class="btn" data-go="boss">🏆 去 Boss 检 · 授勋</button>':''}</div>`;
  const b = root.querySelector('[data-go="boss"]');
  if(b) b.onclick = ()=>go('boss');
}
