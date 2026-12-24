// 方言 PK 馆：独立模块随时玩——国内腔/国际腔双 tab（按钮带国家地图剪影），
// 卡内诗句常驻逐字 karaoke（国内=词边界，国际=比例），国际腔播放显示译文小字，投票选你家冠军
import { S, lessons } from '../engine.js?v=1224-164306';
import { sfx, confetti } from '../juice.js?v=1224-164306';
import { DIA_TABS, DIA_TAG, pkGet, pkSet, mapSVG } from '../dialects.js?v=1224-164306';
import { charUnits, karaokeByTime, setLineChars } from '../karaoke.js?v=1224-164306';

let curAudio = null;
let curKey = null;
let tab = 'domestic';

/* 各腔/各语的小人：国内=地域标志物，国际=国家装扮（播放蹦出，停播消失） */
const ACTORS = {
  xiaochen:{ emo:'🧋', hi:'呷冰欸！' },
  hiugaai: { emo:'🦐', hi:'得闲饮茶' },
  xiaoni:  { emo:'🍜', hi:'嘹咋咧！' },
  xiaobei: { emo:'🐯', hi:'老铁稳！' },
  emma:    { emo:'🤠', hi:'Howdy!' },
  nanami:  { emo:'🎎', hi:'こんにちは' },
  hyunsu:  { emo:'🥋', hi:'안녕하세요' },
  swara:   { emo:'🧘', hi:'नमस्ते' },
  salma:   { emo:'🧕', hi:'أهلاً' },
  svetlana:{ emo:'🐻', hi:'Привет!' },
  prem:    { emo:'🐘', hi:'สวัสดี' },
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
  root.querySelector('#diaNote').textContent = tab==='domestic'
    ? '同一条诗，四种腔调——台湾腔（闽南系）· 粤语 · 陕西腔 · 东北腔。都听完，投出你家冠军！'
    : '外语译诗版——英语 · 日语 · 韩语 · 印度语 · 阿拉伯语 · 俄语 · 泰语，朗读每首诗的译文，译文小字跟在诗句下面！';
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
        <button class="btn ghost mini dia-play" data-d="${x.d}" data-id="${d.id}">${mapSVG(d.ic)} ${d.label}</button>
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
      root.querySelectorAll('.dia-play').forEach(b=>{ const d = items.find(x=>x.id===b.dataset.id); if(d) b.innerHTML = mapSVG(d.ic) + ' ' + d.label; });
      root.querySelectorAll('.pk-poem .pchar').forEach(u=>u.classList.remove('said','cur'));
      root.querySelectorAll('.world-actor').forEach(x=>x.remove());
      root.querySelectorAll('.pk-trans').forEach(x=>x.remove());
    }
  };
  root.querySelectorAll('.dia-play').forEach(b=>b.onclick=()=>{
    const key = b.dataset.d + ':' + b.dataset.id;
    const d = items.find(x=>x.id===b.dataset.id);
    if(curKey === key){ stop(); return; }          // 点正在播的 → 停止
    stop();
    const units = (unitsBy[b.dataset.d] || []).flat();
    units.forEach(u=>u.classList.remove('said','cur'));
    const a = new Audio(`audio/dialect/${S.ver}/d${b.dataset.d}-${b.dataset.id}.mp3?v=${DIA_TAG}`);
    curAudio = a; curKey = key;
    b.innerHTML = '⏹ ' + d.label;
    /* 国家/地域小人蹦场 */
    const act = ACTORS[b.dataset.id];
    if(act){
      const box = b.closest('.pk-card').querySelector('.pk-poem');
      const actor = document.createElement('div');
      actor.className = 'world-actor';
      actor.innerHTML = `<span class="wa-emo">${act.emo}</span><span class="wa-hi">${act.hi}</span>`;
      box.appendChild(actor);
    }
    /* 音频 + karaoke（国内=词边界时间戳；国际=比例） + 国际腔译文小字 */
    fetch(`audio/dialect/${S.ver}/d${b.dataset.d}-${b.dataset.id}.json?v=${DIA_TAG}`)
      .then(r=>r.ok ? r.json() : null).catch(()=>null)
      .then(times=>{
        const w = times && times.w && times.w.length ? times.w : null;
        if(times && times.lines){
          b.closest('.pk-card').querySelectorAll('.poem-line').forEach((el,i)=>{
            const t = document.createElement('div');
            t.className = 'pk-trans';
            t.textContent = times.lines[i] || '';
            el.appendChild(t);
          });
        }
        a.ontimeupdate = ()=>{
          if(curAudio !== a) return;
          if(w) karaokeByTime(units, w, a.currentTime * 1000);
          else if(a.duration) setLineChars(units, a.currentTime / a.duration);
        };
        a.onended = a.onerror = ()=>{
          if(curAudio === a){ curAudio = null; curKey = null; }
          b.innerHTML = mapSVG(d.ic) + ' ' + d.label;
          if(w) karaokeByTime(units, w, 1e9); else setLineChars(units, 1);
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
