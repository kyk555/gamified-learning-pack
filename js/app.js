// 入口：路由 + 头部 + 日报结算 + 向导诗灵
import { init, S, V, save, lessons, todayStr, curDay, dueReviews } from './engine.js?v=1224-172122';
import { detectAudioMode } from './tts.js?v=1224-172122';
import { ensureScene, setRegion, regionOf } from './scene.js?v=1224-172122';
import { renderStart } from './views/start.js?v=1224-172122';
import { renderMap } from './views/map.js?v=1224-172122';
import { renderLesson } from './views/lesson.js?v=1224-172122';
import { renderCharge } from './views/charge.js?v=1224-172122';
import { renderGallery } from './views/gallery.js?v=1224-172122';
import { renderDialect } from './views/dialect.js?v=1224-172122';
import { renderBoss } from './views/boss.js?v=1224-172122';
import { renderWeek } from './views/week.js?v=1224-172122';
import { renderSettings } from './views/settings.js?v=1224-172122';

const view = document.getElementById('view');
const overlay = document.getElementById('overlay');
const ovPanel = document.getElementById('ovPanel');
const ROUTES = { map:renderMap, charge:renderCharge, gallery:renderGallery, dialect:renderDialect, boss:renderBoss, week:renderWeek, settings:renderSettings };

/* 远程诊断：只背自己脚本的错——插件注入/资源失败不弹；同错只弹一次；10s 自动淡出，✕ 可关 */
let errShown = {};
function showErrBar(m){
  if(errShown[m]) return;
  errShown[m] = 1;
  let b = document.getElementById('errbar');
  if(!b){
    b = document.createElement('div');
    b.id = 'errbar';
    b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:999;background:#B03A2E;color:#fff;font-size:12px;padding:6px 34px 6px 10px;word-break:break-all;transition:opacity .6s;';
    const x = document.createElement('span');
    x.textContent = '✕';
    x.style.cssText = 'position:absolute;right:10px;top:6px;cursor:pointer;font-size:14px;';
    x.onclick = ()=>{ b.style.opacity = 0; setTimeout(()=>b.remove(), 700); };
    b.appendChild(x);
    const t = document.createElement('span');
    b.appendChild(t);
    b._text = t;
    document.body.appendChild(b);
  }
  b._text.textContent = '出错了：' + m + '（请截图发给我们，点 ✕ 可关闭）';
  b.style.opacity = 1;
  setTimeout(()=>{ b.style.opacity = 0; setTimeout(()=>b.remove(), 700); }, 10000);
}
function ourError(e){
  const f = e.filename || '';
  if(/chrome-extension|moz-extension|safari-extension|edge-extension|extensions::|about:/.test(f)) return false;
  if(!f && e.target && e.target !== window) return false;                 // 资源加载失败
  if(!f){                                                                  // 无源文件：看调用栈里有没有我们的 js
    const stack = (e.error && e.error.stack) || '';
    return /\/js\//.test(stack);
  }
  return true;
}
window.addEventListener('error', e => {
  if(!ourError(e)) return;
  const stack = (e.error && e.error.stack) || '';
  const m = (stack.match(/js\/[^\s():]+:\d+:\d+/) || [''])[0];
  showErrBar((e.message || '脚本错误') + (m ? ' ｜ 位置 ' + m : ''));
  if(stack) console.log('[报错完整栈]', stack);
});
window.addEventListener('unhandledrejection', e => showErrBar(String((e.reason && e.reason.message) || e.reason || 'Promise 异常')));

export function showModal(html){ ovPanel.innerHTML = html; overlay.hidden = false; }
export function hideModal(){ overlay.hidden = true; }

function go(id, params){
  stopAll();
  /* 沉浸规则：学习页只留自己的退出按钮，全局顶栏（导航/数值）一律隐藏 */
  document.getElementById('hd').hidden = (id === 'lesson');
  if(id==='lesson'){ renderLesson(view, go, params); return; }
  const fn = ROUTES[id] || renderMap;
  fn(view, go);
}
function stopAll(){
  if('speechSynthesis' in window) speechSynthesis.cancel();
  window.dispatchEvent(new CustomEvent('route-stop'));   // 页内独立音频（方言/示范/讲解）统一收口
}

function renderHd(){
  document.getElementById('hdName').textContent = S.name;
  document.getElementById('hdVer').textContent = '· ' + V().name;
  document.getElementById('hdStars').textContent = S.stars;
  document.getElementById('hdShields').textContent = S.shields;
  document.getElementById('hdStreak').textContent = S.streak;
  document.getElementById('hdStreakWrap').classList.toggle('flame', S.streak>=3);
  document.querySelectorAll('#hd [data-go]').forEach(b=>{ b.onclick = ()=>go(b.dataset.go); });
}
function enterMain(){
  ensureScene(); setRegion(regionOf(curDay()));
  document.getElementById('hd').hidden = false;
  renderHd();
  go('map');
  detectAudioMode(S.ver);
  setTimeout(dailyReport, 600);
}
window.addEventListener('keydown', e=>{ if(e.key==='Escape') document.getElementById('overlay').hidden = true; });
window.addEventListener('stars-changed', ()=>{ if(S) renderHd(); });

/* 日报：当日三任务全完成时弹出结算 */
export function dailyReport(){
  const t = todayStr();
  const cd = curDay();
  const due = dueReviews();
  const tasksOK = (S.done[cd]||cd>7) && due.length===0 && S.daily[t] && S.daily[t].speak;
  if(tasksOK && !S.reported[t]){
    S.reported[t] = true; save();
    const gs = V().guide;
    const g = gs[Math.floor(Math.random()*gs.length)];
    const got = lessons().filter(x=>S.done[x.d]).length;
    const panel = document.getElementById('ovPanel');
    panel.innerHTML = `<div class="big">📜</div><h3>诗境日报</h3>
      <div style="margin:8px 0;">今日关卡 ✓ · 复习充能 ✓ · 朗读挑战 ✓<br>连击 ${S.streak} 天 · ${V().unit} ${got}/7 · 总诗星 ${S.stars}</div>
      <div class="small" style="margin:6px 0;">「${g}」——向导诗灵</div>
      <button class="btn" id="ovOk">收下 ✨</button>`;
    document.getElementById('overlay').hidden = false;
    document.getElementById('ovOk').onclick = ()=>{ document.getElementById('overlay').hidden = true; };
  }
}

/* 启动 */
ensureScene(); setRegion('w1');
const bootFb = document.getElementById('boot-fallback');
if(bootFb) bootFb.remove();
const existing = init();
if(existing){ enterMain(); }
else { renderStart(view, enterMain); }
