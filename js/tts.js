// 听读模块：优先播放预生成的神经语音 MP3（audio/<版本>/d<N>-l<i>.mp3），逐句高亮；
// 文件缺失时降级为浏览器本地 TTS。声音优选逻辑保留作兜底。
import { stripTags } from './dom.js?v=1224-1701';

let speaking = false;
const AUDIO_TAG = 'hsiaoyu3';   // 晓雨 v3（词边界时间戳+降速版）：重生成语音时递增此标签
let audioMode = null; // 'audio' | 'tts' | null(未检测)
let currentAudio = null;

export function isSpeaking(){ return speaking; }

/* 检测预生成音频是否可用（启动时调用；Audio 探测对 file:// 离线版同样有效）；promise 化消除竞态 */
let detectPromise = null;
export function detectAudioMode(ver){
  if(!detectPromise) detectPromise = (async () => {
    audioMode = await probeAudio(`audio/${ver}/d1-l0.mp3`) ? 'audio' : 'tts';
    return audioMode;
  })();
  return detectPromise;
}
function probeAudio(url){
  return new Promise(res => {
    const a = new Audio();
    let done = false;
    const finish = v => { if(!done){ done = true; res(v); } };
    a.onloadedmetadata = () => finish(true);
    a.onerror = () => finish(false);
    setTimeout(() => finish(false), 4000);
    a.src = url;
  });
}

/* —— 预生成音频播放（onDone：自然播完才回调；chars=逐字单元；times=词边界时间戳 json） —— */
function playFiles(lineEls, urls, onDone, chars, times){
  speaking = true;
  currentAudio = currentAudio || new Audio();
  let i = 0;
  const next = () => {
    if(!speaking || i >= urls.length){
      const finished = speaking && i >= urls.length;
      lineEls.forEach(e=>e&&e.classList.remove('cur'));
      speaking = false;
      if(finished && onDone) onDone();
      return;
    }
    const w = times && times[i] && times[i].w && times[i].w.length ? times[i].w : null;
    if(chars && chars[i]){ setLineChars(chars[i], 0); }
    else { lineEls.forEach(e=>e&&e.classList.remove('cur')); if(lineEls[i]) lineEls[i].classList.add('cur'); }
    currentAudio.src = urls[i] + '?v=' + AUDIO_TAG;
    currentAudio.ontimeupdate = () => {
      if(!speaking || !chars || !chars[i]) return;
      if(w){ karaokeByTime(chars[i], w, currentAudio.currentTime * 1000); return; }
      const d = currentAudio.duration;
      if(d) setLineChars(chars[i], currentAudio.currentTime / d);
    };
    currentAudio.onended = () => { if(chars && chars[i]) setLineChars(chars[i], 1); i++; next(); };
    currentAudio.onerror = () => { i++; next(); };
    currentAudio.play().catch(()=>{ speaking = false; });
  };
  next();
  return true;
}
/* 词边界时间戳版 karaoke：w=[[unitIdx,startMs,endMs],...]，按真实发音时间点亮 */
function karaokeByTime(units, w, t){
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
/* 逐字点亮（无时间戳时的比例兜底）：p∈[0,1] → 前段 .said、当前 .cur、未读浅色 */
function setLineChars(units, p){
  const k = Math.max(0, Math.min(units.length - 1, Math.floor(p * units.length)));
  units.forEach((u, idx)=>{
    u.classList.toggle('said', idx < k);
    u.classList.toggle('cur', idx === k && p < 1);
  });
  if(p >= 1) units.forEach(u=>{ u.classList.remove('cur'); u.classList.add('said'); });
}

/* —— TTS 兜底 —— */
function scoreVoice(v){
  const n = v.name;
  let s = 0;
  if(/natural/i.test(n)) s += 100;
  if(/(xiaoxiao|yunxi|yunyang|xiaoyi|yunjian|yunfeng)/i.test(n)) s += 80;
  if(/google/i.test(n)) s += 60;
  if(/xiaobei|liang/i.test(n)) s += 40;
  if(/huihui|kangkang|yaoyao|ting-?ting/i.test(n)) s += 10;
  if(v.localService) s += 1;
  return s;
}
function bestVoice(){
  const vs = (speechSynthesis.getVoices()||[]).filter(v=>v.lang && v.lang.toLowerCase().startsWith('zh'));
  return vs.length ? vs.sort((a,b)=>scoreVoice(b)-scoreVoice(a))[0] : null;
}
export function voiceByName(name){
  return ((speechSynthesis.getVoices()||[]).filter(v=>v.lang && v.lang.toLowerCase().startsWith('zh'))).find(v=>v.name===name) || null;
}
export function getZhVoices(){
  if(!('speechSynthesis' in window)) return [];
  return speechSynthesis.getVoices().filter(v=>v.lang && v.lang.toLowerCase().startsWith('zh'));
}
export function speakOnce(text, voiceName=null, rate=1){
  if(!('speechSynthesis' in window)) return false;
  const vs = getZhVoices();
  const v = (voiceName && voiceByName(voiceName)) || bestVoice();
  if(!v) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.voice = v; u.lang = v.lang; u.rate = rate;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
  return true;
}

/* —— 统一入口：音频优先，TTS 兜底（onDone：自然播完才回调；chars=逐字单元；times=词边界时间戳） —— */
export async function playPoem(lineEls, plainLines, rate=0.9, voiceName=null, urls=null, onDone=null, chars=null, times=null){
  await Promise.race([detectPromise || Promise.resolve(), new Promise(r=>setTimeout(r,4000))]);
  if(urls && audioMode === 'audio') return playFiles(lineEls, urls, onDone, chars, times);
  if(!('speechSynthesis' in window)) return false;
  stopSpeak();
  const v = (voiceName && voiceByName(voiceName)) || bestVoice();
  if(!v) return false;
  speaking = true;
  let i = 0;
  const next = () => {
    if(!speaking || i >= plainLines.length){
      const finished = speaking && i >= plainLines.length;
      lineEls.forEach(e=>e&&e.classList.remove('cur'));
      speaking = false;
      if(finished && onDone) onDone();
      return;
    }
    if(chars && chars[i]){ setLineChars(chars[i], 0); }
    else { lineEls.forEach(e=>e&&e.classList.remove('cur')); if(lineEls[i]) lineEls[i].classList.add('cur'); }
    const u = new SpeechSynthesisUtterance(plainLines[i]);
    u.voice = v; u.lang = v.lang; u.rate = rate; u.pitch = 1;
    if(chars && chars[i]) u.onboundary = ev => {
      if(typeof ev.charIndex === 'number') setLineChars(chars[i], ev.charIndex / Math.max(plainLines[i].length, 1));
    };
    u.onend = () => { if(chars && chars[i]) setLineChars(chars[i], 1); i++; next(); };
    u.onerror = () => { speaking = false; };
    speechSynthesis.speak(u);
  };
  next();
  return true;
}
export function stopSpeak(){
  speaking = false;
  if(currentAudio){ currentAudio.pause(); }
  if('speechSynthesis' in window) speechSynthesis.cancel();
  document.querySelectorAll('.poem-line.cur').forEach(e=>e.classList.remove('cur'));
}
if('speechSynthesis' in window) speechSynthesis.onvoiceschanged = ()=>{};
export { stripTags };
