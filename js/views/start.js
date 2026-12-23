// 开局：选版本 · 名字 · 起始日期（选中态强化 + 行内提示，不用 alert）
import { VERSIONS } from '../../data/index.js?v=20261223f';
import { startNew, todayStr } from '../engine.js?v=20261223f';

export function renderStart(root, onDone){
  const rows = Object.values(VERSIONS).map(v=>`
    <div class="ver-pick" data-v="${v.key}"><b>${v.name}</b><span class="small">${v.lessons.length} 首 · ${v.key==='junior'?'全诗注音·圈一圈·画一画':(v.key==='senior'?'词与言志·理解题·默写挑战':'应季七首·填空·情境题')}</span></div>`).join('');
  root.innerHTML = `
  <div id="v-start">
    <div class="logo kai" style="font-family:'KaiTi','楷体',serif;font-size:44px;letter-spacing:8px;color:#177E6B;text-align:center;">古诗闯关记</div>
    <div style="text-align:center;color:#7A6A5B;letter-spacing:3px;margin:8px 0 20px;">7 天 · 7 首 · 在线闯关版</div>
    <div class="ver-row" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:14px 0;">${rows}</div>
    <div class="form-row" style="max-width:360px;margin:10px auto;"><label>孩子的名字（写进证书）</label><input id="inName" placeholder="小侠的名字" style="width:100%;"></div>
    <div class="form-row" style="max-width:360px;margin:10px auto;"><label>开始日期（第 1 天 = 这一天）</label><input type="date" id="inStart" value="${todayStr()}" style="width:100%;"></div>
    <div id="startHint" style="min-height:20px;text-align:center;font-size:13px;color:#B03A2E;"></div>
    <div style="text-align:center;margin-top:6px;"><button class="btn" id="btnStart" style="padding:12px 40px;font-size:17px;">开 始 闯 关</button></div>
    <div class="small" style="text-align:center;margin-top:14px;">数据只存在这台设备上，无账号不上传 · 支持手机/平板/电脑<br>微信内打开卡住？点右上角「...」选「在浏览器打开」</div>
  </div>`;
  let pick = null;
  root.querySelectorAll('.ver-pick').forEach(el=>el.onclick = ()=>{
    root.querySelectorAll('.ver-pick').forEach(x=>{
      x.classList.remove('sel');
      const b = x.querySelector('b');
      b.textContent = b.textContent.replace(' ✓', '');
    });
    el.classList.add('sel');
    const b = el.querySelector('b');
    b.textContent = b.textContent + ' ✓';
    pick = el.dataset.v;
    const hint = root.querySelector('#startHint');
    if(hint) hint.textContent = '';
  });
  root.querySelector('#btnStart').onclick = ()=>{
    if(!pick){
      const hint = root.querySelector('#startHint');
      if(hint) hint.textContent = '请先点选上面一个版本卡片（选中会变红并出现勾）';
      else alert('先选一个版本');
      return;
    }
    const nm = root.querySelector('#inName').value.trim() || '小诗侠';
    const st = root.querySelector('#inStart').value || todayStr();
    startNew({ ver:pick, name:nm, start:st });
    onDone();
  };
}
