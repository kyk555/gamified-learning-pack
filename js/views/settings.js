// 设置：改名/起始日 · 休战日 · 奖励券 · 朗读声音 · 清空重开
import { S, lessons, save, addDays } from '../engine.js?v=20261223b';
import { clearState } from '../storage.js?v=20261223b';
import { getZhVoices, speakOnce } from '../tts.js?v=20261223b';

export function renderSettings(root, go){
  const restChecks = lessons().map(x=>{
    const ds = addDays(S.start, x.d-1);
    return `<label class="rest-row"><input type="checkbox" data-rd="${ds}" ${S.rest[ds]?'checked':''}> 第${x.d}天</label>`;
  }).join('');
  const voices = getZhVoices();
  const voiceOpts = ['<option value="">自动（挑最好听的）</option>']
    .concat(voices.map(v=>`<option value="${v.name}" ${S.voiceName===v.name?'selected':''}>${v.name}${v.localService?'（本地）':''}</option>`)).join('');
  root.innerHTML = `<h2 class="view-title kai">设置（家长）</h2>
    <div class="card">
      <label class="small">孩子的名字</label><input id="stName" value="${S.name}" style="width:100%;margin:6px 0 14px;">
      <label class="small">开始日期（改了会整体重排日程）</label><input type="date" id="stStart" value="${S.start}" style="width:100%;margin:6px 0 14px;">
      <label class="small">朗读声音（有「Natural」或「Online」字样的通常好听得多）</label>
      <div style="display:flex;gap:8px;margin:6px 0 14px;">
        <select id="stVoice" style="flex:1;">${voiceOpts}</select>
        <button class="btn ghost mini" id="stVoiceTry">试听</button>
      </div>
      <label class="small">游戏音效（答对叮、过关彩带那些）</label>
      <div style="margin:6px 0 14px;"><label class="rest-row"><input type="checkbox" id="stSfx" ${S.sfxOn!==false?'checked':''}> 开启音效</label></div>
      <label class="small">春节休战日（走亲访友不打断连击）</label><div style="margin:6px 0 14px;">${restChecks}</div>
      <label class="small">奖励券内容（每行一张，家长手写定制；每张 10 诗星兑换）</label>
      <textarea id="stCoupons" rows="4" style="width:100%;margin:6px 0 14px;" placeholder="比如：&#10;动画片 30 分钟&#10;公园一次&#10;挑一个晚餐菜">${S.coupons.join('\n')}</textarea>
      <div style="text-align:center;">
        <button class="btn" id="stSave">保存</button>
        <button class="btn ghost" id="stReset" style="color:#B03A2E;border-color:#B03A2E;">清空重开</button>
      </div>
    </div>
    <div class="small" style="text-align:center;margin-top:10px;">隐私：全部数据只存在本设备，无账号不上传。小提示：用 Edge 浏览器打开，中文「自然语音」比 Chrome 的机械音好听一个档次。</div>`;
  root.querySelector('#stVoiceTry').onclick = ()=>{
    speakOnce('床前明月光，疑是地上霜。', root.querySelector('#stVoice').value || null, 0.9);
  };
  root.querySelector('#stSave').onclick = ()=>{
    S.name = root.querySelector('#stName').value.trim() || S.name;
    S.voiceName = root.querySelector('#stVoice').value || null;
    S.sfxOn = root.querySelector('#stSfx').checked;
    const st = root.querySelector('#stStart').value;
    if(st && st !== S.start){
      const shift = (s)=>{ const p=x=>{const[a,b,c]=x.split('-').map(Number);return new Date(a,b-1,c);};
        const [y,m,d]=S.start.split('-').map(Number);
        const diff = Math.round((p(st)-p(new Date(y,m-1,d)))/86400000); return diff; };
      const diff = shift(st);
      const mapKeys = obj => { const o={}; Object.keys(obj).forEach(k=>{ const nk = /^\d{4}-/.test(k) ? addDays(k, diff) : k; o[nk]=obj[k]; }); return o; };
      S.rest = mapKeys(S.rest); S.daily = mapKeys(S.daily);
      S.start = st;
    }
    root.querySelectorAll('input[data-rd]').forEach(c=>{ if(c.checked) S.rest[c.dataset.rd]=true; else delete S.rest[c.dataset.rd]; });
    S.coupons = root.querySelector('#stCoupons').value.split('\n').map(x=>x.trim()).filter(Boolean);
    save(); go('map');
  };
  root.querySelector('#stReset').onclick = ()=>{
    if(confirm('确定清空全部进度重新开始？')){ clearState(); location.reload(); }
  };
}

