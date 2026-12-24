// 方言 PK 馆：独立模块，随时可玩——任意一课 × 三种腔调，试听 + 投票选你家冠军
import { S, V, lessons } from '../engine.js?v=1224-1701';
import { sfx, confetti } from '../juice.js?v=1224-1701';
import { DIALECTS, DIA_TAG, pkGet, pkSet } from '../dialects.js?v=1224-1701';

let curAudio = null;
let curKey = null;

export function renderDialect(root, go){
  const les = lessons();
  root.innerHTML = `<h2 class="view-title kai">🎭 方言 PK 馆</h2>
    <div class="map-note">同一条诗，三种腔调——台湾腔 · 陕西腔 · 东北腔。都听完，投出你家冠军，随时可改票！</div>
    ${les.map(x=>card(x)).join('')}
    <div class="small" style="text-align:center;margin-top:16px;">冠军只记在这台设备上——换台设备，重新开战。</div>`;
  bind(root);
}

function card(x){
  const my = pkGet(S.ver, x.d);
  return `<div class="card pk-card" data-d="${x.d}">
    <div class="pk-head"><b class="kai">《${x.t}》</b><span class="small">${x.spirit} ${x.emo}</span></div>
    <div class="pk-row">${DIALECTS.map(d=>`
      <div class="pk-item">
        <button class="btn ghost mini dia-play" data-d="${x.d}" data-id="${d.id}">${d.label}</button>
        <button class="btn ghost mini dia-vote ${my===d.id?'sel':''}" data-d="${x.d}" data-id="${d.id}">${my===d.id?'👑 冠军':'🗳 投票'}</button>
      </div>`).join('')}
    </div>
  </div>`;
}

function bind(root){
  const stop = ()=>{
    if(curAudio){ try{ curAudio.pause(); }catch(e){} curAudio = null; curKey = null;
      root.querySelectorAll('.dia-play').forEach(b=>b.textContent = DIALECTS.find(d=>d.id===b.dataset.id).label);
    }
  };
  root.querySelectorAll('.dia-play').forEach(b=>b.onclick=()=>{
    const key = b.dataset.d + ':' + b.dataset.id;
    const label = DIALECTS.find(d=>d.id===b.dataset.id).label;
    if(curKey === key){ stop(); return; }          // 点正在播的 → 停止
    stop();                                         // 换播别的
    const a = new Audio(`audio/dialect/${S.ver}/d${b.dataset.d}-${b.dataset.id}.mp3?v=${DIA_TAG}`);
    curAudio = a; curKey = key;
    b.textContent = '⏹ ' + label;
    a.onended = a.onerror = ()=>{ if(curAudio === a){ curAudio = null; curKey = null; } b.textContent = label; };
    a.play();
  });
  root.querySelectorAll('.dia-vote').forEach(b=>b.onclick=()=>{
    pkSet(S.ver, b.dataset.d, b.dataset.id);
    sfx('collect'); confetti(18);
    const cardEl = b.closest('.pk-card');
    cardEl.querySelectorAll('.dia-vote').forEach(x=>{
      const mine = pkGet(S.ver, x.dataset.d) === x.dataset.id;
      x.textContent = mine ? '👑 冠军' : '🗳 投票';
      x.classList.toggle('sel', mine);
    });
  });
}
