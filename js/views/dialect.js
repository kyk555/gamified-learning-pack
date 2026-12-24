// 方言 PK 馆：独立模块随时玩——国内腔/国际腔两个 tab，
// 每课卡片内常驻诗句（逐字单元），播放即 karaoke 高亮，投票选你家冠军（本设备记忆）
import { S, lessons } from '../engine.js?v=1224-153748';
import { sfx, confetti } from '../juice.js?v=1224-153748';
import { DIA_TABS, DIA_TAG, pkGet, pkSet } from '../dialects.js?v=1224-153748';
import { charUnits, karaokeByTime, setLineChars } from '../karaoke.js?v=1224-153748';

let curAudio = null;
let curKey = null;
let tab = 'domestic';

/* 国际腔国家小人：播放即蹦出（固定角色换装，一眼认国） */
const WORLD_ACTORS = {
  emma:   { emo:'🤠', hi:'Howdy!' },
  nanami: { emo:'🎎', hi:'こんにちは' },
  hyunsu: { emo:'🥋', hi:'안녕하세요' },
};

export function renderDialect(root, go){
  curAudio = null; curKey = null; tab = 'domestic';
  window.addEventListener('route-stop', stop);   // 切页面时收音频（幽灵音修复）
  root.innerHTML = `<h2 class="view-title kai">🎭 方言 PK 馆</h2>
    <div class="dia-tabs">
      ${DIA_TABS.map(t=>`<button class="dia-tab ${t.key===tab?'on':''}" data-t="${t.key}">${t.label}</button>`).join('')}
    </div>
    <div class="map-note" id="diaNote"></div>
    <div id="pkList"></div>
    <div class="small" style="text-align:center;margin-top:16px;">冠军只记在这台设备上——换台设备，重新开战。</div>`;
  root.querySelectorAll('.dia-tab').forEach(b=>b.onclick=()=>{
    sfx('click');
    tab = b.dataset.t;
    root.querySelectorAll('.dia-tab').forEach(x=>x.classList.toggle('on', x.dataset.t===tab));
    renderList(root);
  });
  renderList(root);
}

function note(root){
  const t = DIA_TABS.find(t=>t.key===tab);
  root.querySelector('#diaNote').textContent = t.key==='domestic'
    ? '同一条诗，四种腔调——台湾腔（闽南系）· 粤语 · 陕西腔 · 东北腔。都听完，投出你家冠军！'
    : '外语译诗版——英语 · 日语 · 韩语朗读每首诗的译文，听听三家谁译得最有味道！';
}

function renderList(root){
  stop();   // 切 tab 先收音频，防幽灵音
  note(root);
  const items = DIA_TABS.find(t=>t.key===tab).items;
  root.querySelector('#pkList').innerHTML = lessons().map(x=>card(x, items)).join('');
  bind(root);
}

function card(x, items){
  const my = pkGet(S.ver, x.d);
  return `<div class="card pk-card" data-d="${x.d}">
    <div class="pk-head"><b class="kai">《${x.t}》</b><span class="small">${x.spirit} ${x.emo}</span></div>
    <div class="poem-box pk-poem" id="pkpoem_${x.d}">
      ${x.lines.map(l=>`<div class="poem-line">${l}</div>`).join('')}
    </div>
    <div class="pk-row">${items.map(d=>`
      <div class="pk-item">
        <button class="btn ghost mini dia-play" data-d="${x.d}" data-id="${d.id}">${d.label}</button>
        <button class="btn ghost mini dia-vote ${my===d.id?'sel':''}" data-d="${x.d}" data-id="${d.id}">${my===d.id?'👑 冠军':'🗳 投票'}</button>
      </div>`).join('')}
    </div>
  </div>`;
}

function bind(root){
  const items = DIA_TABS.find(t=>t.key===tab).items;
  /* 每张卡的诗句逐字单元（karaoke 用），进页建一次 */
  const unitsBy = {};
  root.querySelectorAll('.pk-card').forEach(c=>{
    const d = c.dataset.d;
    unitsBy[d] = [...c.querySelectorAll('.poem-line')].map(el=>charUnits(el));
  });
  const stop = ()=>{
    if(curAudio){ try{ curAudio.pause(); }catch(e){} curAudio = null; curKey = null;
      root.querySelectorAll('.dia-play').forEach(b=>b.textContent = items.find(d=>d.id===b.dataset.id).label);
      root.querySelectorAll('.pk-poem .pchar').forEach(u=>u.classList.remove('said','cur'));
      root.querySelectorAll('.world-actor').forEach(x=>x.remove());
    }
  };
  root.querySelectorAll('.dia-play').forEach(b=>b.onclick=()=>{
    const key = b.dataset.d + ':' + b.dataset.id;
    const label = items.find(d=>d.id===b.dataset.id).label;
    if(curKey === key){ stop(); return; }          // 点正在播的 → 停止
    stop();
    const units = unitsBy[b.dataset.d] || [];
    units.forEach(u=>u.classList.remove('said','cur'));
    const a = new Audio(`audio/dialect/${S.ver}/d${b.dataset.d}-${b.dataset.id}.mp3?v=${DIA_TAG}`);
    curAudio = a; curKey = key;
    b.textContent = '⏹ ' + label;
    /* 国家小人蹦场 */
    const act = WORLD_ACTORS[b.dataset.id];
    if(act){
      const box = b.closest('.pk-card').querySelector('.pk-poem');
      const actor = document.createElement('div');
      actor.className = 'world-actor';
      actor.innerHTML = `<span class="wa-emo">${act.emo}</span><span class="wa-hi">${act.hi}</span>`;
      box.appendChild(actor);
    }
    /* karaoke：优先词边界时间戳，缺 json 退化比例点亮 */
    fetch(`audio/dialect/${S.ver}/d${b.dataset.d}-${b.dataset.id}.json?v=${DIA_TAG}`)
      .then(r=>r.ok ? r.json() : null).catch(()=>null)
      .then(times=>{
        const w = times && times.w && times.w.length ? times.w : null;
        const all = units.flat();
        a.ontimeupdate = ()=>{
          if(curAudio !== a) return;
          if(w) karaokeByTime(all, w, a.currentTime * 1000);
          else if(a.duration) setLineChars(all, a.currentTime / a.duration);
        };
        a.onended = a.onerror = ()=>{
          if(curAudio === a){ curAudio = null; curKey = null; }
          b.textContent = label;
          if(w) karaokeByTime(all, w, 1e9); else setLineChars(all, 1);
          root.querySelectorAll('.world-actor').forEach(x=>x.remove());
        };
        a.play();
      });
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
