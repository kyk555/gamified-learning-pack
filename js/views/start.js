// 开局：选版本 · 名字 · 起始日期
import { VERSIONS } from '../../data/index.js';
import { startNew, todayStr } from '../engine.js';

export function renderStart(root, onDone){
  const rows = Object.values(VERSIONS).map(v=>`
    <div class="ver-pick" data-v="${v.key}"><b>${v.name}</b><span class="small">${v.lessons.length} 首 · ${v.key==='junior'?'全诗注音·圈一圈·画一画':(v.key==='senior'?'词与言志·理解题·默写挑战':'应季七首·填空·情境题')}</span></div>`).join('');
  root.innerHTML = `
  <div id="v-start">
    <div class="logo kai" style="font-family:'KaiTi','楷体',serif;font-size:44px;letter-spacing:8px;color:#B03A2E;text-align:center;">古诗闯关记</div>
    <div style="text-align:center;color:#7A6A5B;letter-spacing:3px;margin:8px 0 20px;">7 天 · 7 首 · 在线闯关版</div>
    <div class="ver-row" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:14px 0;">${rows}</div>
    <div class="form-row" style="max-width:360px;margin:10px auto;"><label>孩子的名字（写进证书）</label><input id="inName" placeholder="小侠的名字" style="width:100%;"></div>
    <div class="form-row" style="max-width:360px;margin:10px auto;"><label>开始日期（第 1 天 = 这一天）</label><input type="date" id="inStart" value="${todayStr()}" style="width:100%;"></div>
    <div style="text-align:center;margin-top:18px;"><button class="btn" id="btnStart" style="padding:12px 40px;font-size:17px;">开 始 闯 关</button></div>
    <div class="small" style="text-align:center;margin-top:14px;">数据只存在这台设备上，无账号不上传 · 支持手机/平板/电脑</div>
  </div>`;
  let pick = null;
  root.querySelectorAll('.ver-pick').forEach(el=>el.onclick = ()=>{
    root.querySelectorAll('.ver-pick').forEach(x=>x.classList.remove('sel'));
    el.classList.add('sel'); pick = el.dataset.v;
  });
  root.querySelector('#btnStart').onclick = ()=>{
    if(!pick){ alert('先选一个版本'); return; }
    startNew({ ver:pick, name:root.querySelector('#inName').value.trim()||'小诗侠', start:root.querySelector('#inStart').value||todayStr() });
    onDone();
  };
}
