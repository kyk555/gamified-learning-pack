// 设置：改名/起始日 · 休战日 · 奖励券 · 朗读声音 · 清空重开
import { S, lessons, save, addDays } from '../engine.js?v=20261223b';
import { clearState } from '../storage.js?v=20261223b';
import { getZhVoices, speakOnce } from '../tts.js?v=20261223b';

export function renderSettings(root, go){
  const restChecks = lessons().map(x=>{
    const ds = addDays(S.start, x.d-1);
    return `<label class="rest-row"><input type="checkbox" data-rd="${ds}" ${S.rest[ds]?'checked':''}> 第${x.d}天</label>`;
  }).join('');
  root.innerHTML = `<h2 class="view-title kai">设置（家长）</h2>
    <div class="card">
      <label class="small">孩子的名字</label><input id="stName" value="${S.name}" style="width:100%;margin:6px 0 14px;">
      <label class="small">开始日期（改了会整体重排日程）</label><input type="date" id="stStart" value="${S.start}" style="width:100%;margin:6px 0 14px;">
      <label class="small">朗读：使用内置精选语音（晓晓），无需设置</label>
      <div style="height:14px;"></div>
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
    <div class="small" style="text-align:center;margin-top:10px;">隐私：全部数据只存在本设备，无账号不上传。朗读语音为内置精选版，所有设备听到的都一样。</div>`;
  root.querySelector('#stSave').onclick = ()=>{
    S.name = root.querySelector('#stName').value.trim() || S.name;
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

