// 证书：屏显 + 打印版 + 考考家长彩蛋（费曼效应：孩子出题家长答）
import { S, V, lessons } from '../engine.js?v=1224-155101';
import { showModal } from '../app.js?v=1224-155101';
import { sfx, confetti } from '../juice.js?v=1224-155101';

export function renderCert(root, go, { full, first, miss }){
  sfx('fanfare'); confetti(90);
  const isSenior = S.ver==='senior';
  const gradeTxt = isSenior
    ? (S.grade==='top'?'诗境上将':(S.grade==='mid'?'诗境校尉':'诗境门徒'))
    : (full===7?'古诗大侠':(full+first>=5?'背诗小达人':'坚持小英雄'));
  root.innerHTML = `
    <div class="noprint" style="text-align:center;margin-top:20px;">
      <div style="font-size:52px;">🏆</div>
      <h2 class="kai" style="font-size:26px;">授勋完成！</h2>
      <div style="font-size:22px;margin:10px 0;"><b style="color:#B03A2E;">${gradeTxt}</b></div>
      <div class="small">全遮背出 ${full} 首 · 看首字 ${first} 首 · 没过 ${miss} 首</div>
      <div style="margin-top:16px;">
        <button class="btn" onclick="window.print()">🖨 打印 / 存 PDF</button>
        <button class="btn ghost" id="btnQuiz">🎤 考考家长（彩蛋）</button>
        <button class="btn ghost" data-go="map">回地图</button>
      </div>
    </div>
    <div id="cert-print">
      <h2>通 关 证 书</h2>
      <div style="color:#B03A2E;">寒假古诗挑战 · ${V().name} · 七天七首</div>
      <div class="body">
        兹证明<br><span class="slot">${S.name}</span>（孩子名字）<br>
        已完成 7 天古诗挑战，并在 Boss 检中完成七首连背。<br>
        ${isSenior?'段位评定：':'成就评定：'}<b>${gradeTxt}</b><br>
        ${lessons().map(x=>x.t).join(' ｜ ')}
      </div>
      <div class="body">家长签字：<span class="slot">　</span>　日期：<span class="slot">　</span></div>
    </div>`;
  root.querySelector('#btnQuiz').onclick = ()=>quizParents(root);
  const bm = root.querySelector('[data-go="map"]'); if(bm) bm.onclick = ()=>go('map');
}

export function quizParents(root){
  const all = lessons();
  const les = all[Math.floor(Math.random()*all.length)];
  const lines = les.lines.map(l=>{
    const d = document.createElement('div');
    d.innerHTML = l.replace(/<rt[\s\S]*?<\/rt>/g, '');
    return d.textContent.trim();
  });
  const first = lines[0];
  const q = first.split(/[，。]/)[0];
  showModal(`<h3>🎤 考考家长</h3>
    <div class="small">孩子当考官，家长当考生——答错由孩子讲评（这是学习效果最好的环节！）</div>
    <div class="card kai" style="font-size:18px;">考题：《${les.t}》——「${q}」，下一句是什么？</div>
    <div id="quizAns" class="card kai" hidden><b>答案：</b>${lines.join('<br>')}</div>
    <div style="margin-top:10px;">
      <button class="btn ghost mini" id="quizShow">亮答案</button>
      <button class="btn mini" id="quizRight">家长答对了</button>
      <button class="btn mini" id="quizWrong">家长没答上</button>
    </div>`);
  document.getElementById('quizShow').onclick = ()=>{ document.getElementById('quizAns').hidden = false; };
  document.getElementById('quizRight').onclick = ()=>setQuizResult('家长答对了！孩子小讲师讲评加分 ⭐');
  document.getElementById('quizWrong').onclick = ()=>setQuizResult('家长没答上——请孩子讲评，讲对了诗星 +1！');
  function setQuizResult(msg){
    S.stars += 1; save();
    showModal(`<div class="big">🎤</div><div style="margin:12px 0;">${msg}</div><div class="small">现在的目标：让孩子把家长讲明白——讲得出才是真的会了。</div><button class="btn" onclick="document.getElementById('overlay').hidden=true">收下</button>`);
  }
}
