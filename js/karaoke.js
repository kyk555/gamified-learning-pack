// karaoke 共享层：逐字单元构建 + 点亮（时间戳版/比例兜底） + 音频探测
// lesson.js 与 dialect.js（方言馆）共用

export const PUNCT_RE = /[，。、！？；：“”‘’（）《》〈〉…—·\u3000\s,.!?;:()"]/;

/* 逐字单元：行内非标点字符包成 .pchar（ruby 整体为一个单元），标点不高亮不参与 */
export function charUnits(el){
  const units = [];
  (function walk(node){
    [...node.childNodes].forEach(ch=>{
      if(ch.nodeType === 3){
        const frag = document.createDocumentFragment();
        [...ch.textContent].forEach(c=>{
          if(PUNCT_RE.test(c)){ frag.appendChild(document.createTextNode(c)); return; }
          const s = document.createElement('span');
          s.className = 'pchar';
          s.textContent = c;
          frag.appendChild(s);
          units.push(s);
        });
        node.replaceChild(frag, ch);
      } else if(ch.nodeType === 1){
        if(ch.tagName === 'RUBY'){ ch.classList.add('pchar'); units.push(ch); }
        else walk(ch);
      }
    });
  })(el);
  return units;
}

/* 词边界时间戳版 karaoke：w=[[unitIdx,startMs,endMs],...]，按真实发音时间点亮 */
export function karaokeByTime(units, w, t){
  let k = -1;
  for(let i = 0; i < w.length; i++){ if(w[i][1] <= t) k = i; else break; }
  if(k < 0){ units.forEach(u=>u.classList.remove('said','cur')); return; }
  const from = w[k][0];
  const to = k + 1 < w.length ? w[k+1][0] : units.length;
  units.forEach((u, ui)=>{
    u.classList.toggle('said', ui < from);
    u.classList.toggle('cur', ui >= from && ui < Math.max(to, from + 1));
  });
}

/* 逐字点亮（无时间戳时的比例兜底）：p∈[0,1] */
export function setLineChars(units, p){
  const k = Math.max(0, Math.min(units.length - 1, Math.floor(p * units.length)));
  units.forEach((u, idx)=>{
    u.classList.toggle('said', idx < k);
    u.classList.toggle('cur', idx === k && p < 1);
  });
  if(p >= 1) units.forEach(u=>{ u.classList.remove('cur'); u.classList.add('said'); });
}

/* 音频存在性探测（2.5s 超时） */
export function probeURL(url){
  return new Promise(res=>{
    const a = new Audio(); let done = false;
    const fin = v => { if(!done){ done = true; res(v); } };
    a.onloadedmetadata = () => fin(true);
    a.onerror = () => fin(false);
    setTimeout(()=>fin(false), 2500);
    a.src = url;
  });
}
