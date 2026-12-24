// 复用组件：诗卡 + 递减三档 + 验收按钮（充能站/Boss 均复用）
import { playPoem, stopSpeak } from '../tts.js?v=1224-204848';
import { stripTags } from '../dom.js?v=1224-204848';

export function renderReciteInline(root, { title, note, les, lockGate, onStamp }){
  root.innerHTML = `
    <div class="map-note"><b>${title}</b> · ${note}</div>
    <div class="poem-box" id="inlineBox"><div class="poem-title">${les.t}</div>
      <div class="poem-author">〔${les.dy}〕${les.a}</div>
      ${les.lines.map(l=>`<div class="poem-line">${l}</div>`).join('')}</div>
    <div class="gate-btns">
      <button class="gate-btn" data-g="full">👁 看全句背（1★）</button>
      <button class="gate-btn" data-g="first">🅰 只看首字（2★）</button>
      <button class="gate-btn" data-g="none">🙈 全遮盲背（3★）</button>
    </div>
    <div style="text-align:center;margin-top:10px;"><button class="btn" id="inlineStamp" disabled>🙋 家长验收</button></div>
    <div id="inlineStampArea"></div>`;
  const box = root.querySelector('#inlineBox');
  const btns = root.querySelectorAll('.gate-btn');
  btns.forEach(b=>b.onclick=()=>{
    btns.forEach(x=>x.classList.remove('sel'));
    b.classList.add('sel');
    box.classList.remove('masked','hint-first');
    if(b.dataset.g==='none') box.classList.add('masked');
    if(b.dataset.g==='first'){
      box.classList.add('hint-first');
      box.querySelectorAll('.poem-line').forEach(pl=>{
        const txt = pl.textContent.trim().replace(/[，。、！？；：]/g,'');
        pl.innerHTML = '<span class="hd0">'+txt[0]+'</span>'+'　'.repeat(Math.max(2,Math.min(8,Math.floor(txt.length/2))));
      });
    }
    root.querySelector('#inlineStamp').disabled = false;
  });
  if(lockGate){
    btns.forEach(x=>{ x.disabled = true; });
    const target = Array.from(btns).find(x=>x.dataset.g===lockGate);
    if(target) target.click();
  }
  root.querySelector('#inlineStamp').onclick = ()=>{ stopSpeak(); onStamp(); };
}
