// 场景层：天空/远山/流云/地面雾——整个页面变成「诗境大陆」，随进度换区域色调
const REGIONS = {
  w1: { sky: ['#CFEBDF', '#F0F9F3'], near: '#6FA98D', mid: '#8FC2A9', far: '#B4DCc8', name: '青山谷' },
  w2: { sky: ['#CBDFEF', '#EFF6FB'], near: '#6E9CBD', mid: '#8FB3CF', far: '#B4D0E4', name: '云梦泽' },
  w3: { sky: ['#F6DFC8', '#FDF4E8'], near: '#C98B57', mid: '#D9A876', far: '#E9C79E', name: '剑阁霞' },
  w4: { sky: ['#F6E7C6', '#FFF8E9'], near: '#C9A04B', mid: '#D9B76B', far: '#E9CF94', name: '巅峰金殿' },
};
export function regionOf(day){ return day<=7?'w1':day<=14?'w2':day<=21?'w3':'w4'; }
export function regionName(day){ return (REGIONS[regionOf(day)]||REGIONS.w1).name; }

export function ensureScene(){
  if(document.querySelector('.scene')) return;
  const el = document.createElement('div');
  el.className = 'scene';
  el.innerHTML = `<div class="sky"></div>
    <div class="cloud c1"></div><div class="cloud c2"></div><div class="cloud c3"></div>
    <svg class="hills" viewBox="0 0 1440 320" preserveAspectRatio="none">
      <path fill="#B4DCC8" d="M0,220 L120,140 L240,210 L360,120 L480,190 L600,110 L720,180 L840,120 L960,190 L1080,110 L1200,180 L1320,130 L1440,200 L1440,320 L0,320 Z"/>
      <path fill="#8FC2A9" d="M0,260 L160,180 L320,250 L480,170 L640,240 L800,170 L960,250 L1120,180 L1280,250 L1440,190 L1440,320 L0,320 Z"/>
      <path fill="#6FA98D" d="M0,300 L200,240 L400,290 L600,230 L800,290 L1000,240 L1200,290 L1440,240 L1440,320 L0,320 Z"/>
    </svg>
    <div class="mist"></div>`;
  document.body.prepend(el);
}

export function setRegion(day){
  ensureScene();
  const r = REGIONS[regionOf(day)] || REGIONS.w1;
  const sky = document.querySelector('.scene .sky');
  if(sky) sky.style.background = `linear-gradient(${r.sky[0]}, ${r.sky[1]})`;
  const hills = document.querySelectorAll('.scene .hills path');
  if(hills.length === 3){
    hills[0].style.fill = r.far;
    hills[1].style.fill = r.mid;
    hills[2].style.fill = r.near;
  }
}
