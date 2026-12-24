// 图鉴：大卡霸气版——收集的诗灵大幅点亮，没收集的灰剪影做悬念
import { S, V, lessons } from '../engine.js?v=1224-171826';

export function renderGallery(root, go){
  const L7 = lessons();
  const got = L7.filter(x=>S.done[x.d]).length;
  root.innerHTML = `<h2 class="view-title kai">${V().unit}图鉴</h2>
    <div class="small" style="text-align:center;">点亮 = 学会 · 金色 = 充能满 3 次 · 收集进度 <b>${got}/7</b></div>
    <div class="gal-hero-grid">${L7.map(x=>{
      const c = S.charges[x.t]||0;
      const g = !!S.done[x.d];
      const st = g ? (c>=3 ? '★ 金色诗灵 ✨' : (c>0 ? '已点亮 · 充能 '+c+'/3' : '已收服')) : `第 ${x.d} 关等你来收`;
      return `<div class="gal-hero ${g?'got':''} ${c>=3?'g3':''}">
        <div class="e">${x.emo}</div>
        <div class="n">${g ? x.spirit : '？？？'}</div>
        <div class="t">${st}</div>
      </div>`;
    }).join('')}</div>
    <div style="text-align:center;margin-top:20px;">${got===7?'<button class="btn" data-go="boss">🏆 去 Boss 检 · 授勋</button>':`<span class="small">收齐 7 位诗灵，解锁 Boss 检授勋仪式</span>`}</div>`;
  const b = root.querySelector('[data-go="boss"]');
  if(b) b.onclick = ()=>go('boss');
}
