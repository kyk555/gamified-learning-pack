// 学练测视图：六步成诵法（识→听→讲→跟→练→背）
// 沉浸规则（灿歌定）：学习时单一目标——除「退出」外导航全部隐藏；
// 每步只呈现一个大动作按钮，「继续」在该步核心动作完成后才出现（按进程引导）。
import { S, V, byDay, save, finishLesson, markSpeak } from '../engine.js?v=1224-171826';
import { playPoem, stopSpeak, isSpeaking } from '../tts.js?v=1224-171826';
import { stripTags } from '../dom.js?v=1224-171826';
import { sfx, floatStar, confetti } from '../juice.js?v=1224-171826';
import { FollowRecorder } from '../recorder.js?v=1224-171826';
import { POEM_SCENES, sceneKey, sceneHTML } from '../poem-scenes.js?v=1224-171826';
import { charUnits, probeURL } from '../karaoke.js?v=1224-171826';

const STAGES = [
  { key:'shi',  label:'识', name:'诗境导入' },
  { key:'ting', label:'听', name:'听读正音' },
  { key:'jiang',label:'讲', name:'诗意趣解' },
  { key:'gen',  label:'跟', name:'录音跟读' },
  { key:'lian', label:'练', name:'练习闯关' },
  { key:'bei',  label:'背', name:'背诵验收' },
];
const NARR_TAG = 'n5';  // 讲解旁白音频缓存戳（v2 讲故事口吻）
const LES_TAG = 'hsiaoyu4';  // 课程朗读音频缓存戳（与 tts.js AUDIO_TAG 一致）

let cur = null, stage = 0, gateMode = null;
let drillState = [];
let blankOK = {};
let rec = null;
let sideAudio = null;   // 页内独立音频（讲解/方言/跟读示范），翻页即停
function stopSide(){ if(sideAudio){ try{ sideAudio.pause(); }catch(e){} sideAudio = null; } }

export function renderLesson(root, go, d){
  cur = byDay(d); stage = 0; gateMode = null;
  drillState = cur.drills.map(()=>false);
  blankOK = {};
  rec = new FollowRecorder();
  root.innerHTML = `
    <div class="lesson-top">
      <button class="exit-btn" id="btnExit">← 退出</button>
      <div class="stage-dots">${STAGES.map((_,i)=>`<span class="sdot" id="sd${i}"></span>`).join('')}</div>
      <span class="sp"></span>
    </div>
    <div id="stageBody"></div>`;
  document.getElementById('btnExit').onclick = ()=>{ sfx('click'); stopSpeak(); go('map'); };
  setStage(0, root, go);
}
function setStage(n, root, go){
  stage = n;
  STAGES.forEach((_,i)=>{
    const dot = root.querySelector('#sd'+i);
    if(dot){ dot.classList.toggle('on', i===n); dot.classList.toggle('done', i<n); }
  });
  const B = root.querySelector('#stageBody');
  stopSpeak();
  stopSide();
  if(n===0){ B.innerHTML = viewShi(); bindShi(B, root, go); }
  if(n===1){ B.innerHTML = viewTing(); bindTing(B, root, go); }
  if(n===2){ B.innerHTML = viewJiang(); bindJiang(B, root, go); }
  if(n===3){ B.innerHTML = viewGen(); bindGen(B, root, go); }
  if(n===4){ B.innerHTML = viewLian(); bindLian(B, go); }
  if(n===5){ B.innerHTML = viewBei(); bindBei(B, go); }
  B.scrollIntoView({ behavior:'smooth', block:'start' });
}
function nextStage(B, root, go){ if(stage < STAGES.length-1) setStage(stage+1, root, go); }

/* —— 识 · 场景导入：会动的小世界 + 作者印章款 + 意象标签 —— */
function viewShi(){
  const sc = POEM_SCENES[sceneKey(S.ver, cur.d)] || { sky:['#EAF2EE','#F7FBF9'], part:'none', keys:[] };
  return stageHead('识', '推开门，走进这首诗') + `
  <div class="poem-scene big-mode" data-part="${sc.part}" style="background:linear-gradient(${sc.sky[0]}, ${sc.sky[1]});">
    ${sceneHTML(sc)}
    <div class="ps-title"><div class="poem-title kai">${cur.t.split('').join('　')}</div></div>
    <div class="ps-poet"><span class="seal kai">${cur.a}</span><span class="pt">${cur.dy} · ${cur.grade}</span></div>
    <div class="ps-parts"></div>
  </div>
  ${(sc.keys && sc.keys.length) ? `<div class="ps-keys">${sc.keys.map(k=>`<span class="ps-key">${k}</span>`).join('')}</div>` : ''}
  <div class="card"><b style="color:#177E6B;">写诗的人　</b><span class="py-body">${cur.bio}</span></div>
  <div style="text-align:center;margin:14px;"><button class="btn big" id="btnNext">听一听这首诗 →</button></div>`;
}
function bindShi(B, root, go){
  B.querySelector('#btnNext').onclick = ()=>{ sfx('click'); nextStage(B, root, go); };
  loadPinyin().then(()=>{
    B.querySelectorAll('.py-body').forEach(sp=>{ sp.innerHTML = rubyText(sp.textContent); });
  }).catch(()=>{});
}
/* —— 听 · 听读正音（听完整首才解锁「继续」） —— */
function viewTing(){
  return stageHead('听', '听读正音 · 跟着念 3 遍') + `
  <div class="poem-box" id="poemBox">
    ${cur.lines.map((l,i)=>`<div class="poem-line" id="pl${i}">${l}</div>`).join('')}
  </div>
  <div style="text-align:center;margin:16px 0;">
    <button class="btn big" id="btnTTS">🔊 听一听</button>
    <div class="small" id="tingHint" style="margin-top:8px;">听完一首，「继续」按钮会自己亮起来</div>
  </div>
  <div style="text-align:center;margin:14px;"><button class="btn" id="btnNext" hidden>读熟了 → 了解诗意</button></div>`;
}
function bindTing(B, root, go){
  B.querySelector('#btnNext').onclick = ()=>{ sfx('click'); nextStage(B, root, go); };
  const btn = B.querySelector('#btnTTS');
  const units = cur.lines.map((_,i)=>charUnits(B.querySelector('#pl'+i)));
  const startPlay = async ()=>{
    if(isSpeaking()){ stopSpeak(); btn.textContent = '🔊 听一听'; return; }
    btn.textContent = '⏹ 停一下';
    const els = cur.lines.map((_,i)=>B.querySelector('#pl'+i));
    const urls = cur.lines.map((_,i)=>`audio/${S.ver}/d${cur.d}-l${i}.mp3`);
    /* 词边界时间戳（逐字精准同步）；拿不到就退化比例高亮 */
    const times = await Promise.all(cur.lines.map((_,i)=>
      fetch(`audio/${S.ver}/d${cur.d}-l${i}.json`).then(r=>r.ok ? r.json() : null).catch(()=>null)));
    playPoem(els, cur.lines.map(l=>stripTags(l.replace(/<rt>[\s\S]*?<\/rt>/g,''))), S.ver==='junior'?0.8:0.9, S.voiceName, urls, ()=>{
      btn.textContent = '🔊 再听一遍';
      const nx = B.querySelector('#btnNext');
      const hint = B.querySelector('#tingHint');
      if(nx) nx.hidden = false;
      if(hint) hint.textContent = '✓ 听完了！多听几遍更好，准备好了就继续';
    }, units, times);
  };
  btn.onclick = startPlay;
  startPlay();   // 刚点过「听一听这首诗」，进页直接播，不再要第二次点击
}
/* —— 讲 · 诗意趣解（文人画像 + 场景色故事卡 + 讲解旁白 + 解读全量注音） —— */
/* 水墨文人剪影（自创 SVG：幞头帽+长袍+袖手，零素材） */
function poetSVG(){
  return `<svg class="poet-fig" viewBox="0 0 80 130" aria-hidden="true">
    <g>
      <path d="M26 16 Q40 3 54 16 L56 25 L24 25 Z" fill="#3A4A42"/>
      <path d="M23 19 L9 15 L11 21 L25 24 Z" fill="#3A4A42"/>
      <path d="M57 19 L71 15 L69 21 L55 24 Z" fill="#3A4A42"/>
      <circle cx="40" cy="35" r="12.5" fill="#F6ECDA" stroke="#3A4A42" stroke-width="1.4"/>
      <path d="M31 31 Q40 26 49 31 L49 28 Q40 24 31 28 Z" fill="#3A4A42"/>
      <path d="M33 43 Q40 55 47 43 L45 49 Q40 54 35 49 Z" fill="#3A4A42"/>
      <path d="M40 48 Q57 54 63 80 L67 122 L13 122 L17 80 Q23 54 40 48 Z" fill="#3A4A42"/>
      <path d="M31 51 L40 64 L49 51 L45 49 L40 57 L35 49 Z" fill="#F6ECDA"/>
      <ellipse cx="40" cy="86" rx="13" ry="8.5" fill="#F6ECDA" stroke="#3A4A42" stroke-width="1.2"/>
      <path d="M13 122 L67 122 L66 126 L14 126 Z" fill="#2F4038" opacity=".35"/>
    </g>
  </svg>`;
}
function viewJiang(){
  const sc = POEM_SCENES[sceneKey(S.ver, cur.d)] || { sky:['#EAF2EE','#F7FBF9'] };
  return stageHead('讲', '诗意趣解 · 听一听诗里的故事') + `
  <div style="text-align:center;margin:0 0 12px;"><button class="btn ghost" id="btnNarr">🔊 听讲解</button></div>
  <div class="story-card" style="background:linear-gradient(150deg, ${sc.sky[0]}66, ${sc.sky[1]}cc);">
    <div class="story-fig">
      ${poetSVG()}
      <div class="story-seal kai">${cur.a}</div>
    </div>
    <div class="story-body">
      <div class="story-row"><b style="color:#177E6B;">这首诗说</b><span class="py-body">${cur.meaning}</span></div>
      <div class="story-row"><b style="color:#177E6B;">写诗的人</b><span class="py-body">${cur.bio}</span></div>
    </div>
    <span class="story-wm">${(POEM_SCENES[sceneKey(S.ver, cur.d)]||{}).big || ''}</span>
  </div>
  <div style="text-align:center;margin:14px;"><button class="btn big" id="btnNext">懂了 → 录音跟读</button></div>`;
}
function bindJiang(B, root, go){
  B.querySelector('#btnNext').onclick = ()=>{ sfx('click'); nextStage(B, root, go); };
  const nb = B.querySelector('#btnNarr');
  const url = `audio/narr/${S.ver}/d${cur.d}.mp3?v=${NARR_TAG}`;
  probeURL(url).then(ok=>{ if(!ok) nb.hidden = true; });
  nb.onclick = function(){
    if(sideAudio){ stopSide(); this.textContent = '🔊 听讲解'; return; }
    const a = new Audio(url);
    sideAudio = a;
    this.textContent = '⏹ 停';
    a.onended = a.onerror = ()=>{ if(sideAudio === a) sideAudio = null; this.textContent = '🔊 听讲解'; };
    a.play();
  };
  /* 注音升级：词库加载成功后把解读替换成带拼音的 ruby（失败保持纯文本） */
  loadPinyin().then(()=>{
    B.querySelectorAll('.py-body').forEach(sp=>{ sp.innerHTML = rubyText(sp.textContent); });
  }).catch(()=>{});
}
/* —— 跟 · 录音跟读：小句粒度（逗号一句，每课约 4 步；听示范→自动开录→录完自动下一句） —— */
function genClauses(){
  const raw = [];
  /* 直接切原始行（ruby 标签内无标点，切分安全）——拼音保持在字头上方 */
  cur.lines.forEach(l=>l.split(/(?<=[，。！？；、])/).forEach(s=>{ if(s.trim()) raw.push(s); }));
  const out = [];
  raw.forEach(seg=>{
    const core = stripTags(seg.replace(/<rt>[\s\S]*?<\/rt>/g,'')).replace(/[，。！？；、\u3000\s]/g,'');
    if(core.length < 2 && out.length) out[out.length-1] += seg;
    else out.push(seg);
  });
  return out;
}
function viewGen(){
  const cls = genClauses();
  return stageHead('跟', '录音跟读 · 一句一句来') + `
  <div class="poem-box mini-box" id="genBox">
    ${cls.map((c,j)=>`<div class="poem-line cl" id="cl${j}">${c}</div>`).join('')}
  </div>
  <div style="text-align:center;margin:12px 0;">
    <div class="small" id="genPos" style="margin-bottom:12px;">第 1 / ${cls.length} 句</div>
    <button class="btn big" id="btnLine">🎤 第 1 句 · 听完跟着读</button>
    <div class="small" id="followHint" style="margin-top:10px;">点按钮 → 先听这句 → 自动开始录音，跟着大声读 → 读完点「读完了」</div>
    <div id="followResult"></div>
  </div>
  <div style="text-align:center;margin:14px;"><button class="btn" id="btnNext" hidden>跟读完成 → 练习闯关</button></div>`;
}
function bindGen(B, root, go){
  B.querySelector('#btnNext').onclick = ()=>{ sfx('click'); nextStage(B, root, go); };
  const btn = B.querySelector('#btnLine');
  const hint = B.querySelector('#followHint');
  const pos = B.querySelector('#genPos');
  const res = B.querySelector('#followResult');
  const CLS = genClauses();
  let li = 0, recCount = 0, recording = false, busy = false, selfAudio = null;

  const hi = ()=>CLS.forEach((_,i)=>{ const e = B.querySelector('#cl'+i); if(e) e.classList.toggle('cur', i===li); });
  const advance = ()=>{
    if(selfAudio){ selfAudio.pause(); selfAudio = null; }
    res.innerHTML = '';
    li++;
    if(li >= CLS.length){ finishAll(); return; }
    pos.textContent = `第 ${li+1} / ${CLS.length} 句`;
    hi();
    btn.textContent = `🎤 第 ${li+1} 句 · 听完跟着读`;
    btn.hidden = false; btn.disabled = false;
    if(hint) hint.textContent = '准备好了就点下一句';
  };
  const finishAll = ()=>{
    stopSide();
    hi();
    btn.hidden = true;
    B.querySelector('#btnNext').hidden = false;
    if(recCount > 0){ markSpeak(); bumpHd(); if(hint) hint.textContent = '✓ 全部跟读完成，真棒！'; }
    else if(hint) hint.textContent = '录音没开成——可以直接继续，下次再试也行';
  };

  btn.onclick = async function(){
    if(busy) return;
    /* 跳过态（麦克风开失败后出现） */
    if(!recording && this.textContent.indexOf('⏭') === 0){ advance(); return; }
    busy = true; this.disabled = true;
    if(recording){
      recording = false;
      const r = await rec.stop();
      recCount++;
      const el = B.querySelector('#cl'+li);
      if(el) el.classList.add('did');
      res.innerHTML = `<div style="margin-top:8px;"><button class="btn ghost mini" id="btnSelf">▶ 听听自己这句</button></div>`;
      const sa = new Audio(URL.createObjectURL(r.blob)); selfAudio = sa;
      const bSelf = res.querySelector('#btnSelf');
      if(bSelf) bSelf.onclick = ()=>sa.play();
      btn.textContent = '✓ 这句录好了';
      if(hint) hint.textContent = '✓ 好！马上到下一句…';
      setTimeout(()=>{ busy = false; advance(); }, 1300);
      return;
    }
    /* 听示范 → 自动开录 */
    hi();
    if(hint) hint.textContent = '🔊 先听这句示范，听完自动开始录…';
    stopSide();
    const demo = new Audio(`audio/clause/${S.ver}/d${cur.d}-c${li}.mp3?v=c1`);
    sideAudio = demo;
    const startRec = async ()=>{
      try { await rec.start(); }
      catch(e){
        busy = false;
        if(hint) hint.textContent = '麦克风没开（浏览器弹授权时选「允许」）';
        btn.textContent = '⏭ 跳过这句'; btn.disabled = false;
        return;
      }
      recording = true; busy = false;
      btn.textContent = '⏹ 读完了'; btn.disabled = false;
      if(hint) hint.innerHTML = '<span style="color:#B03A2E;font-weight:bold;">● 录音中，跟着大声读！读亮点「读完了」</span>';
    };
    demo.onended = startRec;
    demo.onerror = startRec;
    try { await demo.play(); } catch(e){ startRec(); }
  };
}
/* —— 练 · 练习闯关（全过自动进背，不再停在原地） —— */
function viewLian(){
  const all = cur.drills.map((dr,i)=>{
    if(dr.type==='circle'){
      return `<div class="drill-q" data-i="${i}">${dr.label}<br>${dr.opts.map((o,j)=>`<span class="opt-btn" data-i="${i}" data-j="${j}">${o}</span>`).join('')} <span class="fb"></span></div>`;
    }
    if(dr.type==='fill'){
      let h = '';
      dr.parts.forEach((p,k)=>{
        h += p;
        if(k < dr.parts.length-1 && k < dr.ans.length) h += `<span class="blank" id="bk${i}_${k}">　</span>`;
      });
      h += `<div class="chip-row">${fillChips(dr).map(c=>`<span class="chip" data-i="${i}" data-c="${c}">${c}</span>`).join('')}</div>`;
      return `<div class="drill-q" data-i="${i}">${h} <span class="fb"></span></div>`;
    }
    if(dr.type==='open'){
      return `<div class="drill-q" data-i="${i}">${dr.label}<br><button class="btn ghost mini open-ok" data-i="${i}">我说出我的理解了 ✓</button></div>`;
    }
    return `<div class="drill-q" data-i="${i}">🗣 ${dr.label}<br><button class="btn ghost mini speak-ok" data-i="${i}">完成了 ✓</button></div>`;
  }).join('');
  return stageHead('练', '练习闯关 · 过关小题') + `
  <div class="card">${all}
    <div class="small" id="lianDone" hidden style="text-align:center;margin-top:14px;"></div></div>`;
}
function bindLian(B, go){
  const fb = el => el.closest('.drill-q').querySelector('.fb');
  const completeItem = i=>{
    if(drillState[i]) return;
    drillState[i] = true; S.stars += 1; save(); bumpHd();
    if(drillState.every(Boolean)){
      sfx('collect');
      const tip = B.querySelector('#lianDone');
      if(tip){ tip.hidden = false; tip.textContent = '✨ 小题全过！马上进入背诵验收…'; }
      setTimeout(()=>setStage(5, B.closest('#view'), go), 1500);
    }
  };
  B.querySelectorAll('.opt-btn').forEach(b=>b.onclick=(e)=>{
    const i = +b.dataset.i, j = +b.dataset.j, dr = cur.drills[i];
    const ok = j === dr.ans;
    b.classList.add(ok?'right':'wrong');
    if(!ok) setTimeout(()=>b.classList.remove('wrong'),700);
    if(ok){ sfx('correct'); floatStar(e.clientX, e.clientY); fb(b).innerHTML='<span class="drill-ok">✓ 对！诗星+1</span>'; completeItem(i); }
    else { sfx('wrong'); fb(b).innerHTML='<span class="drill-no">再想想～</span>'; }
  });
  /* 选字块：点字填下一格，对了锁绿，错了抖一下（不打字） */
  B.querySelectorAll('.chip').forEach(ch=>ch.onclick=(e)=>{
    const i = +ch.dataset.i, c = ch.dataset.c, dr = cur.drills[i];
    blankOK[i] = blankOK[i] || new Set();
    const k = dr.ans.findIndex((_,kk)=>!blankOK[i].has(kk));
    if(k < 0) return;
    if(c === dr.ans[k]){
      blankOK[i].add(k);
      const bk = B.querySelector(`#bk${i}_${k}`);
      if(bk){ bk.textContent = c; bk.classList.add('ok'); }
      sfx('correct');
      const rr = ch.getBoundingClientRect();
      floatStar(rr.left + rr.width/2, rr.top);
      const need = dr.ans.length, got = blankOK[i].size;
      fb(ch).innerHTML = got>=need
        ? '<span class="drill-ok">✓ 全对！诗星+1</span>'
        : `<span class="drill-ok">✓ 对了一个（${got}/${need}）</span>`;
      if(got>=need) completeItem(i);
    } else {
      sfx('wrong');
      ch.classList.add('shake');
      setTimeout(()=>ch.classList.remove('shake'), 420);
      fb(ch).innerHTML = '<span class="drill-no">再想想～</span>';
    }
  });
  B.querySelectorAll('.open-ok,.speak-ok').forEach(b=>b.onclick=()=>{
    if(b.classList.contains('speak-ok')) markSpeak();
    sfx('click');
    b.outerHTML='<span class="drill-ok">✓ 完成</span>'; completeItem(+b.dataset.i);
  });
}
/* —— 背 · 背诵验收：玩法说明三步走，避免突兀 —— */
function viewBei(){
  return stageHead('背', '背诵验收 · 最后一步') + `
  <div class="howto card">
    <b>怎么玩</b><br>
    1️⃣ 下面选一个挑战档——遮得越多，星星越多<br>
    2️⃣ 看着屏幕上的提示，大声背给家长听<br>
    3️⃣ 背完一整首，喊家长点「验收盖章」
  </div>
  <div class="poem-box" id="reciteBox"><div class="poem-title">${cur.t}</div>
    ${cur.lines.map(l=>`<div class="poem-line">${l}</div>`).join('')}</div>
  <div class="gate-btns">
    <button class="gate-btn" data-g="full">👁 看全句背（1★）</button>
    <button class="gate-btn" data-g="first">🅰 只看首字（2★）</button>
    <button class="gate-btn" data-g="none">🙈 全遮盲背（3★）</button>
  </div>
  <div style="text-align:center;margin-top:10px;"><button class="btn" id="btnStamp" disabled>🙋 喊家长来验收盖章</button></div>
  <div id="stampArea"></div>`;
}
function bindBei(B, go){
  const box = B.querySelector('#reciteBox');
  B.querySelectorAll('.gate-btn').forEach(b=>b.onclick=()=>{
    sfx('click');
    B.querySelectorAll('.gate-btn').forEach(x=>x.classList.remove('sel'));
    b.classList.add('sel'); gateMode = b.dataset.g;
    box.classList.remove('masked','hint-first');
    if(gateMode==='none') box.classList.add('masked');
    if(gateMode==='first'){
      box.classList.add('hint-first');
      box.querySelectorAll('.poem-line').forEach(pl=>{
        const txt = pl.textContent.trim().replace(/[，。、！？；：]/g,'');
        pl.innerHTML = '<span class="hd0">'+txt[0]+'</span>'+'　'.repeat(Math.max(2,Math.min(8,Math.floor(txt.length/2))));
      });
    }
    B.querySelector('#btnStamp').disabled = false;
  });
  B.querySelector('#btnStamp').onclick = ()=>{
    const starMap = {full:1, first:2, none:3};
    const got = starMap[gateMode]||1;
    finishLesson(cur, got);
    sfx('stamp'); confetti(70);
    setTimeout(()=>sfx('collect'), 400);
    B.querySelector('#stampArea').innerHTML = `
      <div style="text-align:center;font-size:30px;">✅</div>
      <div style="text-align:center;color:#1F8A6F;font-weight:bold;">家长已验收 · ${'★'.repeat(got)} · ${cur.spirit} ${cur.emo} 入${V().unit}图鉴！</div>
      <div style="text-align:center;margin-top:12px;"><button class="btn" id="btnDone">完成今日关卡 →</button></div>
      <div class="small" style="text-align:center;margin-top:10px;">还有余力？顶栏「方言」馆里，三腔 PK 随时开战</div>`;
    B.querySelector('#btnDone').onclick = ()=>{ stopSpeak(); go('map'); };
  };
}
/* —— 解读注音（pinyin-pro 本地词库，多音字按语境；经典 script 注入，加载失败静默退纯文本） —— */
let pyLoading = null;
function loadPinyin(){
  if(globalThis.pinyinPro) return Promise.resolve();
  if(pyLoading) return pyLoading;
  pyLoading = new Promise((res, rej)=>{
    const s = document.createElement('script');
    s.src = 'vendor/pinyin-pro/umd.js?v=pp1';
    s.onload = res;
    s.onerror = ()=>rej(new Error('pinyin lib 加载失败'));
    document.head.appendChild(s);
  });
  return pyLoading;
}
function rubyText(text){
  const P = globalThis.pinyinPro;
  if(!P) return text;
  try{
    const arr = P.pinyin(text, { toneType:'symbol', type:'array' });
    return [...text].map((ch,i)=> /[\u4e00-\u9fff]/.test(ch) ? `<ruby>${ch}<rt>${arr[i]}</rt></ruby>` : ch).join('');
  }catch(e){ return text; }
}
/* —— 共用 —— */
function stageHead(label, name){
  return `<div style="display:flex;align-items:center;gap:12px;margin:16px 0 10px;">
    <span style="background:#177E6B;color:#fff;border-radius:12px;padding:6px 16px;font-weight:bold;font-size:18px;">${label}</span>
    <span style="font-size:15px;color:#5E7A70;">${name}</span></div>`;
}
function bumpHd(){ window.dispatchEvent(new CustomEvent('stars-changed')); }
window.addEventListener('route-stop', stopSide);   // 退出学习页时收页内独立音频（幽灵音修复）
