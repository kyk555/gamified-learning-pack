// Juice 套件：Web Audio 合成音效 + 彩带粒子 + 飘字（零素材文件）
import { S } from './engine.js?v=1224-204848';

let ctx = null;
function ac(){
  if(!ctx){ try{ ctx = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; } }
  if(ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(f, t0, dur, type='sine', vol=0.2, slideTo=null){
  const c = ac(); if(!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, c.currentTime + t0);
  if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + t0 + dur);
  g.gain.setValueAtTime(vol, c.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + t0);
  o.stop(c.currentTime + t0 + dur + 0.05);
}
export function sfx(name){
  if(S && S.sfxOn === false) return;
  try{
    switch(name){
      case 'correct': tone(880,0,.09,'sine',.25); tone(1174.7,.08,.14,'sine',.25); break;
      case 'wrong':   tone(196,0,.18,'square',.12,150); break;
      case 'click':   tone(700,0,.05,'sine',.1); break;
      case 'collect': [523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,i*.09,.16,'triangle',.22)); break;
      case 'stamp':   tone(110,0,.15,'sine',.4,80); break;
      case 'charge':  tone(220,0,.35,'sawtooth',.14,880); break;
      case 'fanfare': [392,523.25,659.25].forEach((f,i)=>tone(f,i*.12,.22,'square',.16)); tone(1046.5,.36,.4,'triangle',.2); break;
      case 'shield':  tone(500,0,.22,'square',.15,110); break;
    }
  }catch(e){}
}
export function floatStar(x, y, text='⭐+1'){
  const el = document.createElement('div');
  el.className = 'float-star';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  document.body.appendChild(el);
  setTimeout(()=>el.remove(), 900);
}
export function confetti(count=40){
  const colors = ['#B03A2E','#D4A017','#3E7C4F','#3E5C76','#E67E22','#C0392B'];
  for(let i=0;i<count;i++){
    const p = document.createElement('div');
    p.className = 'confetti-p';
    p.style.left = Math.random()*100 + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = (Math.random()*0.4) + 's';
    p.style.animationDuration = (1.4 + Math.random()*1.2) + 's';
    const s = 6 + Math.random()*7;
    p.style.width = s + 'px';
    p.style.height = s*1.5 + 'px';
    document.body.appendChild(p);
    setTimeout(()=>p.remove(), 3000);
  }
}
