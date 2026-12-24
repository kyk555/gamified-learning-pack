// 听读模块：优先播放预生成的神经语音 MP3（audio/<版本>/d<N>-l<i>.mp3），逐句高亮；
// 文件缺失时降级为浏览器本地 TTS。声音优选逻辑保留作兜底。
import { stripTags } from './dom.js?v=1224-1700';

let speaking = false;
const AUDIO_TAG = 'hsiaoyu1';   // 晓雨 v1：重生成语音时递增此标签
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

/* —— 预生成音频播放 —— */
function playFiles(lineEls, urls){
  speaking = true;
  currentAudio = currentAudio || new Audio();
  let i = 0;
  const next = () => {
    if(!speaking || i >= urls.length){
      lineEls.forEach(e=>e&&e.classList.remove('cur'));
      speaking = false;
      return;
    }
    lineEls.forEach(e=>e&&e.classList.remove('cur'));
    if(lineEls[i]) lineEls[i].classList.add('cur');
    currentAudio.src = urls[i] + '?v=' + AUDIO_TAG;
    currentAudio.onended = () => { i++; next(); };
    currentAudio.onerror = () => { i++; next(); };
    currentAudio.play().catch(()=>{ speaking = false; });
  };
  next();
  return true;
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

/* —— 统一入口：音频优先，TTS 兜底 —— */
export async function playPoem(lineEls, plainLines, rate=0.9, voiceName=null, urls=null){
  await Promise.race([detectPromise || Promise.resolve(), new Promise(r=>setTimeout(r,4000))]);
  if(urls && audioMode === 'audio') return playFiles(lineEls, urls);
  if(!('speechSynthesis' in window)) return false;
  stopSpeak();
  const v = (voiceName && voiceByName(voiceName)) || bestVoice();
  if(!v) return false;
  speaking = true;
  let i = 0;
  const next = () => {
    if(!speaking || i >= plainLines.length){
      lineEls.forEach(e=>e&&e.classList.remove('cur'));
      speaking = false;
      return;
    }
    lineEls.forEach(e=>e&&e.classList.remove('cur'));
    if(lineEls[i]) lineEls[i].classList.add('cur');
    const u = new SpeechSynthesisUtterance(plainLines[i]);
    u.voice = v; u.lang = v.lang; u.rate = rate; u.pitch = 1;
    u.onend = () => { i++; next(); };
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
