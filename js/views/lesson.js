// 学练测视图：学（听读跟读）→ 练（过关小题）→ 测（提示递减背诵验收）
import { S, V, byDay, save, finishLesson, markSpeak } from '../engine.js?v=1224-1701';
import { playPoem, stopSpeak } from '../tts.js?v=1224-1701';
import { stripTags } from '../dom.js?v=1224-1701';
import { sfx, floatStar, confetti } from '../juice.js?v=1224-1701';
import { FollowRecorder } from '../recorder.js?v=1224-1701';
import { POEM_SCENES, sceneKey } from '../poem-scenes.js?v=1224-1701';

let cur = null, step = 1, gateMode = null;
let drillState = [];
let blankOK = {};

export function renderLesson(root, go, d){
  cur = byDay(d); step = 1; gateMode = null;
  drillState = cur.drills.map(()=>false);
  blankOK = {};
  root.innerHTML = `
    <div class="steps" id="stepTabs">
      <div class="step-tab" data-s="1">① 学 · 听读跟读</div>
      <div class="step-tab" data-s="2">② 练 · 过关小题</div>
      <div class="step-tab" data-s="3">③ 测 · 背诵验收</div>
    </div>
    <div id="lessonBody"></div>`;
  root.querySelectorAll('.step-tab').forEach(t=>t.onclick=()=>{ if(+t.dataset.s<=step) setStep(+t.dataset.s, root, go); });
  setStep(1, root, go);
}
function setStep(n, root, go){
  step = n;
  root.querySelectorAll('.step-tab').forEach(t=>{
    t.classList.toggle('on', +t.dataset.s===n);
    t.classList.toggle('ok', +t.dataset.s < n);
  });
  const B = root.querySelector('#lessonBody');
  stopSpeak();
  if(n===1){ B.innerHTML = viewLearn(); bindLearn(B, root, go); }
  if(n===2){ B.innerHTML = viewDrill(); bindDrill(B, go); }
  if(n===3){ B.innerHTML = viewRecite(); bindRecite(B, go); }
}
function headHTML(){
  return `<div style="display:flex;align-items:center;gap:10px;margin:12px 0 6px;">
    <span style="background:#177E6B;color:#fff;border-radius:10px;padding:4px 12px;font-weight:bold;">Day ${cur.d}</span>
    <span class="small">${V().unit}：${cur.spirit} ${cur.emo} · ${'★'.repeat(cur.rare)}</span></div>`;
}
function spawnParticles(sc){
  const type = sc.dataset.part;
  if(!type || type === 'none') return;
  const kind = type === 'ember' ? 'ps-ember' : (type === 'petal' ? 'ps-petal' : 'ps-snow');
  const n = type === 'ember' ? 10 : 14;
  for(let i = 0; i < n; i++){
    const p = document.createElement('span');
    p.className = 'ps-p ' + kind;
    p.style.left = Math.random()*100 + '%';
    p.style.animationDelay = (Math.random()*4).toFixed(2) + 's';
    p.style.animationDuration = (4 + Math.random()*3).toFixed(2) + 's';
    const sz = 4 + Math.random()*5;
    p.style.width = sz + 'px'; p.style.height = sz + 'px';
    sc.appendChild(p);
  }
}
/* —— 学 —— */
function viewLearn(){
  const scKey = POEM_SCENES[sceneKey(S.ver, cur.d)] || { sky:['#EAF2EE','#F7FBF9'], big:'', part:'none' };
  const band = `<div class="poem-scene" data-part="${scKey.part}" style="background:linear-gradient(${scKey.sky[0]}, ${scKey.sky[1]});">
    <span class="ps-big">${scKey.big}</span>
    <div class="ps-title"><div class="poem-title kai">${cur.t.split('').join('　')}</div>
    <div class="poem-author">〔${cur.dy}〕${cur.a} · ${cur.grade}</div></div>
    <div class="ps-parts"></div>
  </div>`;
  return headHTML() + band + `
  <div class="poem-box" id="poemBox">
    ${cur.lines.map((l,i)=>`<div class="poem-line" id="pl${i}">${l}</div>`).join('')}
  </div>
  <div style="text-align:center;margin:10px 0;">
    <button class="btn" id="btnTTS">🔊 听读（跟着读 3 遍）</button>
    <button class="btn ghost" id="btnStopTTS">停</button>
  </div>
  <div class="card" id="followCard">
    <b style="color:#177E6B;">🎤 录音跟读　</b><span class="small">点录音，跟着晓晓读这首诗，读完听听自己的声音</span>
    <div id="followUI" style="margin-top:10px;text-align:center;">
      <button class="btn" id="btnRec">🎤 开始录音跟读</button>
    </div>
  </div>
  <div class="card"><b style="color:#177E6B;">这一句是啥意思　</b>${cur.meaning}</div>
  <div class="card"><b style="color:#177E6B;">写诗的人　</b>${cur.bio}</div>
  <div style="text-align:center;margin:14px;"><button class="btn" id="btnTo2">我读完了 → 去练一练</button></div>`;
}
function bindLearn(B, root, go){
  const rec = new FollowRecorder();
  B.querySelector('#btnRec').onclick = async ()=>{
    const ui = B.querySelector('#followUI');
    try {
      await rec.start();
      ui.innerHTML = '<span style="color:#B03A2E;font-weight:bold;">● 录音中…跟晓晓一起读！</span> <button class="btn ghost" id="btnRecStop">读完点我</button>';
      B.querySelector('#btnRecStop').onclick = async ()=>{
        const r = await rec.stop();
        markSpeak(); bumpHd();
        ui.innerHTML = `
          <div style="text-align:center;margin:6px 0;">
            <button class="btn" id="btnSelf">▶ 播放你自己的声音</button>
          </div>
          <div class="small" style="text-align:center;margin-top:4px;">对比晓晓的原声，像不像？录音不保存，换页即消失。</div>`;
        const self = new Audio(URL.createObjectURL(r.blob));
        document.getElementById('btnSelf').onclick = ()=> self.play();
      };
    } catch(e){
      ui.innerHTML = '<div class="small">麦克风没打开（浏览器会弹授权提示，选「允许」）。</div>';
    }
  };
  B.querySelector('#btnTo2').onclick = ()=>setStep(2, root, go);
  B.querySelector('#btnStopTTS').onclick = stopSpeak;
  B.querySelector('#btnTTS').onclick = ()=>{
    const els = cur.lines.map((_,i)=>B.querySelector('#pl'+i));
    const urls = cur.lines.map((_,i)=>`audio/${S.ver}/d${cur.d}-l${i}.mp3`);
    playPoem(els, cur.lines.map(stripTags), S.ver==='junior'?0.8:0.9, S.voiceName, urls).then(ok => {
      if(!ok) alert('音频加载失败——跟家长一起大声读 3 遍，效果一样！');
    });
  };
}
/* —— 练 —— */
function viewDrill(){
  const all = cur.drills.map((dr,i)=>{
    if(dr.type==='circle'){
      return `<div class="drill-q" data-i="${i}">${dr.label}<br>${dr.opts.map((o,j)=>`<span class="opt-btn" data-i="${i}" data-j="${j}">${o}</span>`).join('')} <span class="fb"></span></div>`;
    }
    if(dr.type==='fill'){
      let h = '';
      dr.parts.forEach((p,k)=>{
        h += p;
        if(k < dr.parts.length-1 && k < dr.ans.length) h += `<input data-i="${i}" data-k="${k}" style="width:${Math.max(64,dr.ans[k].length*22)}px">`;
      });
      return `<div class="drill-q" data-i="${i}">${h} <span class="fb"></span></div>`;
    }
    if(dr.type==='open'){
      return `<div class="drill-q" data-i="${i}">${dr.label}<br><button class="btn ghost mini open-ok" data-i="${i}">我说出我的理解了 ✓</button></div>`;
    }
    return `<div class="drill-q" data-i="${i}">🗣 ${dr.label}<br><button class="btn ghost mini speak-ok" data-i="${i}">完成了 ✓</button></div>`;
  }).join('');
  const allDone = drillState.every(Boolean);
  return `<div class="card"><b style="color:#177E6B;">练一练</b><div class="small">选一选/填一填，答对立刻知道；说一说完成打勾就行。</div>${all}
    <div style="text-align:center;margin-top:14px;"><button class="btn" id="btnTo3" ${allDone?'':'disabled'}>题目完成 → 去背诵验收</button></div></div>`;
}
function bindDrill(B, go){
  const fb = el => el.closest('.drill-q').querySelector('.fb');
  const setBtn = ()=>{
    const b = B.querySelector('#btnTo3');
    if(b) b.disabled = !drillState.every(Boolean);
  };
  const completeItem = i=>{
    if(drillState[i]) return;
    drillState[i] = true; S.stars += 1; save(); bumpHd();
    setBtn();
  };
  B.querySelectorAll('.opt-btn').forEach(b=>b.onclick=(e)=>{
    const i = +b.dataset.i, j = +b.dataset.j, dr = cur.drills[i];
    const ok = j === dr.ans;
    b.classList.add(ok?'right':'wrong');
    if(!ok) setTimeout(()=>b.classList.remove('wrong'),700);
    if(ok){ sfx('correct'); floatStar(e.clientX, e.clientY); fb(b).innerHTML='<span class="drill-ok">✓ 对！诗星+1</span>'; completeItem(i); }
    else { sfx('wrong'); fb(b).innerHTML='<span class="drill-no">再想想～</span>'; }
  });
  B.querySelectorAll('.drill-q input').forEach(inp=>{
    const judge = ()=>{
      const i = +inp.dataset.i, k = +inp.dataset.k, dr = cur.drills[i];
      if(blankOK[i] && blankOK[i].has(k)) return;
      if(inp.value.trim() === dr.ans[k]){
        blankOK[i] = blankOK[i] || new Set();
        blankOK[i].add(k);
        inp.disabled = true; inp.style.color = '#1F8A6F';
        sfx('correct');
        const r = inp.getBoundingClientRect();
        floatStar(r.left + r.width/2, r.top);
        const need = dr.ans.length, got = blankOK[i].size;
        fb(inp).innerHTML = got>=need
          ? '<span class="drill-ok">✓ 全对！诗星+1</span>'
          : `<span class="drill-ok">✓ 对了一个（${got}/${need}）</span>`;
        if(got>=need) completeItem(i);
      }
    };
    inp.addEventListener('input', judge);
    inp.addEventListener('change', judge);
  });
  B.querySelectorAll('.open-ok').forEach(b=>b.onclick=()=>{
    sfx('click');
    b.outerHTML='<span class="drill-ok">✓ 说得真好</span>'; completeItem(+b.dataset.i);
  });
  B.querySelectorAll('.speak-ok').forEach(b=>b.onclick=()=>{
    markSpeak(); sfx('click');
    b.outerHTML='<span class="drill-ok">✓ 完成</span>'; completeItem(+b.dataset.i);
  });
  B.querySelector('#btnTo3').onclick = ()=>setStep(3, B.closest('#view'), go);
}
/* —— 测：提示递减 —— */
function viewRecite(){
  return headHTML() + `
  <div class="poem-box" id="reciteBox"><div class="poem-title">${cur.t}</div>
    <div class="small">选一个挑战档，看着屏幕背给家长听</div>
    ${cur.lines.map(l=>`<div class="poem-line">${l}</div>`).join('')}</div>
  <div class="gate-btns">
    <button class="gate-btn" data-g="full">👁 看全句背（1★）</button>
    <button class="gate-btn" data-g="first">🅰 只看首字（2★）</button>
    <button class="gate-btn" data-g="none">🙈 全遮盲背（3★）</button>
  </div>
  <div style="text-align:center;margin-top:10px;"><button class="btn" id="btnStamp" disabled>🙋 喊家长来验收盖章</button></div>
  <div id="stampArea"></div>`;
}
function bindRecite(B, go){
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
      <div class="flip-wrap"><div class="flip-card" style="--rar:${cur.rare>=3?'#D4A017':(cur.rare===2?'#5F74B0':'#1F8A6F')}">
        <div class="face back">❓</div>
        <div class="face front"><span class="e">${cur.emo}</span><span class="n">${cur.spirit}</span><span class="r">${'★'.repeat(cur.rare)} ${cur.rare>=3?'传说':''}</span><span class="small">${cur.t} · ${cur.a}</span></div>
      </div></div>
      <div style="text-align:center;margin-top:12px;"><button class="btn" id="btnDone">完成今日关卡 →</button></div>`;
    B.querySelector('#btnDone').onclick = ()=>{ stopSpeak(); go('map'); };
  };
}
function bumpHd(){ window.dispatchEvent(new CustomEvent('stars-changed')); }
