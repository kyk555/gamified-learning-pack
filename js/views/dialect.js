// 百变诗声 · PK 台（方案一舞台式 + 方案二吸底播放条）：
// 诗 pill 横滑选诗 → 舞台恒在（诗句 karaoke + 国家/地域小人 + 国际腔译文小字）
// → 声控条点谁谁上台换装 → 吸底播放条（播放/暂停+进度）→ chip 角标投票选你家冠军
import { S, lessons, curDay } from '../engine.js?v=1224-172122';
import { sfx, confetti } from '../juice.js?v=1224-172122';
import { DIA_TABS, DIA_TAG, pkGet, pkSet, mapSVG } from '../dialects.js?v=1224-172122';
import { charUnits, karaokeByTime, setLineChars } from '../karaoke.js?v=1224-172122';
import { POEM_SCENES, sceneKey } from '../poem-scenes.js?v=1224-172122';

const DOMESTIC = DIA_TABS[0].items;
const WORLD = DIA_TABS[1].items;

/* 各腔/各语的小人：国内=地域标志物，国际=国家装扮 */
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

let sel = null;            // 当前选中的课（d）
let curAudio = null, curKey = null, paused = false;
let units = [], chipRoot = null, rootRef = null;

const plainOf = l => l.replace(/<rt>[\s\S]*?<\/rt>/g, '').replace(/<[^>]+>/g, '');
const voiceLabel = id => {
  const d = [...DOMESTIC, ...WORLD].find(x=>x.id===id);
  return d ? d.label : id;
};

export function renderDialect(root, go){
  rootRef = root;
  if(sel === null) sel = Math.min(curDay(), 7);
  curAudio = null; curKey = null;
  window.addEventListener('route-stop', stop);   // 切页面时收音频
  render(root);
}

function render(root){
  const les = lessons();
  const cur = les.find(x=>x.d===sel) || les[0];
  const sc = POEM_SCENES[sceneKey(S.ver, cur.d)] || { sky:['#EAF2EE','#F7FBF9'] };
  const votes = lessons().filter(x=>pkGet(S.ver, x.d));
  root.innerHTML = `
    <h2 class="view-title kai">🎭 百变诗声 · PK 台</h2>
    <div class="pk-banner">🏆 ${votes.length
      ? '你家冠军：' + votes.map(x=>`《${x.t}》=${voiceLabel(pkGet(S.ver,x.d))}`).join(' · ')
      : '还没投过冠军——每首诗听完随手投一票，凑齐七首开总决赛！'}</div>
    <div class="pk-pills">${les.map(x=>`
      <button class="pk-pill ${x.d===sel?'on':''}" data-d="${x.d}">${x.t}${S.done[x.d]?' ✓':''}</button>`).join('')}
    </div>
    <div class="pk-stage" id="pkStage" style="background:linear-gradient(150deg, ${sc.sky[0]}aa, ${sc.sky[1]}dd);">
      ${cur.lines.map(l=>`<div class="poem-line">${l}</div>`).join('')}
    </div>
    <div class="grp-t">—— 家乡话 ——</div>
    <div class="voice-chips" id="chipsHome">${DOMESTIC.map(d=>chip(cur, d)).join('')}</div>
    <div class="grp-t">—— 外国话 ——</div>
    <div class="voice-chips" id="chipsWorld">${WORLD.map(d=>chip(cur, d)).join('')}</div>
    <div class="pk-playbar" id="pkBar" hidden>
      <span class="pp" id="pkPP">⏸</span>
      <div style="flex:1;min-width:0;">
        <div id="pkNow" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">…</div>
        <div class="pb-bar"><i id="pkFill"></i></div>
      </div>
    </div>`;
  units = [...root.querySelectorAll('#pkStage .poem-line')].map(el=>charUnits(el)).flat();
  bind(root, cur);
}

function chip(cur, d){
  const my = pkGet(S.ver, cur.d);
  const voted = my === d.id;
  return `<span class="voice-chip ${voted?'crown':''}" data-id="${d.id}" data-d="${cur.d}">
    ${mapSVG(d.ic)} ${d.label} <span class="vp">▶</span><span class="cr" data-vote="${d.id}">${voted?'👑':'🗳'}</span>
  </span>`;
}

function bind(root, cur){
  /* 诗 pill 切换 */
  root.querySelectorAll('.pk-pill').forEach(b=>b.onclick=()=>{
    if(+b.dataset.d === sel) return;
    sfx('click'); stop();
    sel = +b.dataset.d;
    render(rootRef);
  });
  /* 声 chip：主体=播放/停止，角标=投票 */
  root.querySelectorAll('.voice-chip').forEach(ch=>{
    ch.onclick = ()=>playVoice(root, cur, ch);
    const cr = ch.querySelector('.cr');
    if(cr) cr.onclick = e=>{
      e.stopPropagation();
      pkSet(S.ver, cur.d, cr.dataset.vote);
      sfx('collect'); confetti(18);
      root.querySelectorAll('.voice-chip').forEach(x=>{
        const mine = pkGet(S.ver, cur.d) === x.dataset.id;
        x.classList.toggle('crown', mine);
        const c = x.querySelector('.cr');
        if(c) c.textContent = mine ? '👑' : '🗳';
      });
      render(rootRef);
    };
  });
}

function playVoice(root, cur, ch){
  const id = ch.dataset.id;
  const key = cur.d + ':' + id;
  if(curKey === key && curAudio){ togglePause(); return; }
  stop();
  units.forEach(u=>u.classList.remove('said','cur'));
  const a = new Audio(`audio/dialect/${S.ver}/d${cur.d}-${id}.mp3?v=${DIA_TAG}`);
  curAudio = a; curKey = key;
  ch.classList.add('now');
  ch.querySelector('.vp').textContent = '⏹';
  /* 小人蹦场 */
  const act = ACTORS[id];
  if(act){
    const box = root.querySelector('#pkStage');
    const actor = document.createElement('div');
    actor.className = 'world-actor';
    actor.innerHTML = `<span class="wa-emo">${act.emo}</span><span class="wa-hi">${act.hi}</span>`;
    box.appendChild(actor);
  }
  /* 播放条 */
  const bar = root.querySelector('#pkBar');
  if(bar){
    bar.hidden = false; paused = false;
    root.querySelector('#pkPP').onclick = togglePause;
    root.querySelector('#pkPP').textContent = '⏸';
    root.querySelector('#pkNow').textContent = `${voiceLabel(id)} · ${plainOf(cur.lines[0]).slice(0,12)}…`;
    root.querySelector('#pkFill').style.width = '0%';
  }
  /* 译文小字（国际腔）+ karaoke（国内词边界/国际比例） */
  fetch(`audio/dialect/${S.ver}/d${cur.d}-${id}.json?v=${DIA_TAG}`)
    .then(r=>r.ok ? r.json() : null).catch(()=>null)
    .then(times=>{
      const w = times && times.w && times.w.length ? times.w : null;
      const cardEl = root.querySelector('#pkStage');
      if(times && times.lines){
        cardEl.querySelectorAll('.poem-line').forEach((el,i)=>{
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
        const fill = root.querySelector('#pkFill');
        if(fill && a.duration) fill.style.width = Math.round(a.currentTime / a.duration * 100) + '%';
      };
      a.onended = a.onerror = ()=>{
        if(curAudio === a){ curAudio = null; curKey = null; }
        ch.classList.remove('now');
        ch.querySelector('.vp').textContent = '▶';
        if(w) karaokeByTime(units, w, 1e9); else setLineChars(units, 1);
        root.querySelectorAll('.world-actor').forEach(x=>x.remove());
        const pp = root.querySelector('#pkPP');
        if(pp) pp.textContent = '▶';
      };
      a.play();
    });
}
function togglePause(){
  if(!curAudio) return;
  if(paused){ curAudio.play(); paused = false; }
  else { curAudio.pause(); paused = true; }
  const pp = rootRef && rootRef.querySelector('#pkPP');
  if(pp) pp.textContent = paused ? '▶' : '⏸';
}
function stop(){
  if(curAudio){ try{ curAudio.pause(); }catch(e){} curAudio = null; curKey = null; }
  if(chipRoot){
    chipRoot.querySelectorAll('.voice-chip').forEach(x=>{
      x.classList.remove('now');
      const vp = x.querySelector('.vp');
      if(vp) vp.textContent = '▶';
      const d = [...DOMESTIC, ...WORLD].find(v=>v.id===x.dataset.id);
      if(d) x.innerHTML = mapSVG(d.ic) + ' ' + d.label + ' <span class="vp">▶</span><span class="cr" data-vote="' + d.id + '">' + (pkGet(S.ver, +x.dataset.d)===d.id?'👑':'🗳') + '</span>';
    });
    chipRoot.querySelectorAll('#pkStage .pchar').forEach(u=>u.classList.remove('said','cur'));
    chipRoot.querySelectorAll('.world-actor').forEach(x=>x.remove());
    chipRoot.querySelectorAll('.pk-trans').forEach(x=>x.remove());
    const bar = chipRoot.querySelector('#pkBar');
    if(bar) bar.hidden = true;
  }
}
