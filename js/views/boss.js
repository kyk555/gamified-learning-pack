// Boss 检：七首连背记录 → 段位/成就评定 → 生成证书 → 考考家长彩蛋
import { S, V, lessons, save, touchActive } from '../engine.js?v=1224-161502';
import { renderCert, quizParents } from './cert.js?v=1224-161502';
import { showModal } from '../app.js?v=1224-161502';

export function renderBoss(root, go){
  root.innerHTML = `<h2 class="view-title kai">Boss 检 · 七首连背</h2>
    <div class="map-note">逐首背给家长听：全遮背出＞看首字背出＞没过。全部记录完，点「生成证书」。${S.ver==='senior'?'五年级以上走段位：诗境上将 / 校尉 / 门徒。':''}</div>
    <div id="bossList">${lessons().map(x=>`
      <div class="boss-row"><b>${x.d}. ${x.t}</b>
        <div class="pick">
          <label class="rest-row"><input type="radio" name="b${x.d}" value="none"> 全遮背出</label>
          <label class="rest-row"><input type="radio" name="b${x.d}" value="first"> 看首字</label>
          <label class="rest-row"><input type="radio" name="b${x.d}" value="miss"> 没过</label>
        </div></div>`).join('')}</div>
    <div style="text-align:center;margin-top:16px;"><button class="btn" id="btnCert">生成证书</button></div>`;
  root.querySelector('#btnCert').onclick = ()=>{
    let full=0, first=0;
    lessons().forEach(x=>{
      const v = (root.querySelector(`input[name="b${x.d}"]:checked`)||{}).value || 'miss';
      S.boss[x.d] = v;
      if(v==='none') full++; else if(v==='first') first++;
    });
    S.grade = full===7 ? 'top' : (full+first>=5 ? 'mid' : 'base');
    touchActive(); save();
    renderCert(root, go, { full, first, miss:7-full-first });
    showModal(`<h3>${S.ver==='senior'?'⚔ 授勋完成！':'🏆 挑战完成！'}</h3>
      <div style="margin:10px 0;">全部记录完毕，证书已生成——下面还有个彩蛋：<b>考考家长</b>！</div>
      <button class="btn" onclick="document.getElementById('overlay').hidden=true">去看证书</button>`);
    setTimeout(()=>quizParents(root), 100);
  };
}
