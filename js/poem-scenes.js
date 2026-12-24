// 每首诗的沉浸场景：天空渐变 + 远山/水面层 + 会动的角色（emoji 剪影自创，零版权）
// + 主题粒子（雪/花瓣/火星）+ 关键意象标签（双重编码+情境记忆）
// key: `${ver}:${d}`；part: snow/petal/ember/none
// actors: [emoji, 动画(bob浮动|float漂移|sway摇曳|glow呼吸光|fly飞过), x%, y%, 缩放]
export const POEM_SCENES = {
  // —— 一二年级版 ——
  'junior:1': { sky:['#BFE0D8','#EDF7F3'], hills:'green', water:'green',
    actors:[['🦢','bob',44,66,1.5],['☁️','float',14,12,1],['☁️','float2',72,8,1.2]],
    part:'none', keys:['🦢 白毛浮绿水','💧 红掌拨清波','🎵 曲项向天歌'] },
  'junior:2': { sky:['#F0DCA8','#FAF2DC'], hills:'warm',
    actors:[['☀️','glow',80,14,1.5],['🌾','sway',26,66,1.6],['🌾','sway',48,72,1.2],['👨‍🌾','float',68,58,1.2]],
    part:'none', keys:['☀️ 锄禾日当午','🌾 粒粒皆辛苦','😋 汗滴禾下土'] },
  'junior:3': { sky:['#2E3A5C','#8492B5'], hills:'night',
    actors:[['🌕','glow',20,14,1.7],['🪟','sway2',76,58,1.6]],
    part:'none', keys:['🌕 床前明月光','🪟 疑是地上霜','🗺 低头思故乡'] },
  'junior:4': { sky:['#F4D9E2','#FBF0F4'], hills:'green',
    actors:[['🐦','fly',0,18,1.1],['🌸','sway',24,62,1.4],['🌸','sway',58,68,1.1],['☁️','float',66,10,1.2]],
    part:'petal', keys:['🌸 花落知多少','🐦 处处闻啼鸟','🌧 夜来风雨声'] },
  'junior:5': { sky:['#CFE8DC','#EFF8F3'], water:'green',
    actors:[['🪷','sway',22,62,1.5],['🪷','sway',68,68,1.2],['🛶','bob',44,80,1.4]],
    part:'none', keys:['🪷 小娃撑小艇','🤫 偷采白莲回','🌿 浮萍一道开'] },
  'junior:6': { sky:['#F4C99A','#FBEBD8'], hills:'warm',
    actors:[['🏯','sway2',50,42,1.8],['☀️','glow',80,22,1.3],['🕊️','fly',0,14,1]],
    part:'none', keys:['🌅 白日依山尽','🌊 黄河入海流','🏔 更上一层楼'] },
  'junior:7': { sky:['#F6D7B8','#FDF1E3'], hills:'warm',
    actors:[['🏮','glow',18,24,1.4],['🏮','glow',82,28,1.2],['🧨','bob',50,68,1.4],['✨','glow',64,18,1]],
    part:'ember', keys:['🧨 爆竹声中一岁除','🍶 春风送暖入屠苏','🌸 新桃换旧符'] },
  // —— 三四年级版 ——
  'middle:1': { sky:['#AEBDD2','#E9EFF5'], hills:'cold', water:'cold',
    actors:[['🚣','bob',44,78,1.6],['🏔','sway2',74,42,1.6],['🐦','fly',0,14,0.9]],
    part:'snow', keys:['❄ 千山鸟飞绝','🎣 独钓寒江雪','🚣 孤舟蓑笠翁'] },
  'middle:2': { sky:['#F2D8B8','#FAF0DF'], hills:'warm',
    actors:[['🍊','sway',26,62,1.4],['🍊','sway',52,68,1.1],['🥀','sway',74,64,1.2],['☀️','glow',16,16,1.2]],
    part:'none', keys:['🍊 最是橙黄橘绿时','🥀 荷尽已无擎雨盖','🍺 菊残犹有傲霜枝'] },
  'middle:3': { sky:['#D9E4EE','#F2F7FB'], hills:'cold',
    actors:[['🌸','sway',30,56,1.5],['🌸','sway',58,64,1.1],['☁️','float',74,12,1.2]],
    part:'snow', keys:['🌸 梅须逊雪三分白','❄ 雪却输梅一段香','⚖️ 骚人阁笔费评章'] },
  'middle:4': { sky:['#D8CBB6','#EFE8DC'], hills:'cold',
    actors:[['🦢','fly',0,20,1.2],['🏠','sway2',78,52,1.5],['🍶','float',50,66,1.1]],
    part:'snow', keys:['❄ 千里黄云白日曛','🦢 雁飞雪纷纷','🤝 天下谁人不识君'] },
  'middle:5': { sky:['#3E4E63','#8B9BB0'], hills:'night',
    actors:[['🌙','glow',18,14,1.5],['🏹','float',68,56,1.5],['🦅','fly',0,20,1]],
    part:'snow', keys:['🌙 月黑雁飞高','🏹 单于夜遁逃','🏔 大雪满弓刀'] },
  'middle:6': { sky:['#C9E4EF','#EEF7FB'], water:'cold',
    actors:[['🧊','bob',44,72,1.5],['🧒','float',60,58,1.3],['🔔','glow',38,40,1.1]],
    part:'none', keys:['🧊 稚子金盆脱晓冰','🔔 敲成玉磬穿林响','🪨 忽作玻璃碎地声'] },
  'middle:7': { sky:['#F6D7B8','#FDF1E3'], hills:'warm',
    actors:[['🏮','glow',18,24,1.4],['🏮','glow',82,28,1.2],['🧨','bob',50,68,1.4]],
    part:'ember', keys:['🧨 爆竹声中一岁除','🍶 春风送暖入屠苏','🌸 新桃换旧符'] },
  // —— 五六年级版 ——
  'senior:1': { sky:['#2E3A50','#7C8DA6'], hills:'night', water:'cold',
    actors:[['🚣','bob',40,80,1.5],['🌕','glow',76,14,1.4],['🛕','sway2',78,48,1.5],['🐦‍⬛','fly',0,18,0.9]],
    part:'none', keys:['🔔 夜半钟声到客船','🚣 江枫渔火对愁眠','🌙 月落乌啼霜满天'] },
  'senior:2': { sky:['#31415C','#9AAFC7'], hills:'night',
    actors:[['🏮','glow',78,30,1.4],['🚶','float',34,62,1.3],['⛺','sway2',56,56,1.3]],
    part:'snow', keys:['❄ 风一更，雪一更','🏮 聒碎乡心梦不成','🚶 山一程，水一程'] },
  'senior:3': { sky:['#C9B38A','#EFE6D2'], hills:'warm',
    actors:[['🛡','float',50,58,1.6],['🚩','sway',72,44,1.3],['🦅','fly',0,16,1.1]],
    part:'none', keys:['🛡 黄沙百战穿金甲','🏔 不破楼兰终不还','🚩 孤城遥望玉门关'] },
  'senior:4': { sky:['#DCE3E8','#F4F7F9'],
    actors:[['🖌','float',36,52,1.6],['🌸','sway',62,56,1.4],['📖','sway2',20,62,1.2]],
    part:'none', keys:['🖌 只留清气满乾坤','🌸 不要人夸好颜色','⚪ 只流清气满乾坤'] },
  'senior:5': { sky:['#D5E5D2','#F0F7EE'], hills:'green',
    actors:[['🎋','sway',22,38,1.8],['🎋','sway',44,50,1.4],['🪨','sway2',58,74,1.5]],
    part:'none', keys:['🎋 咬定青山不放松','🪨 立根原在破岩中','🌬 任尔东西南北风'] },
  'senior:6': { sky:['#E2E2E2','#F7F7F7'], hills:'cold',
    actors:[['⛏','float',30,60,1.4],['🔥','glow',52,64,1.5],['⬜','float',72,36,1.2]],
    part:'none', keys:['🔥 烈火焚烧若等闲','⛏ 千锤万凿出深山','🤍 要留清白在人间'] },
  'senior:7': { sky:['#F6D7B8','#FDF1E3'], hills:'warm',
    actors:[['🏮','glow',18,24,1.4],['🏮','glow',82,28,1.2],['🧨','bob',50,68,1.4]],
    part:'ember', keys:['🧨 爆竹声中一岁除','🍶 春风送暖入屠苏','🌸 新桃换旧符'] },
};

export function sceneKey(ver, d){ return `${ver}:${d}`; }

const HILL_D1 = 'M0 34 L0 16 Q14 5 30 12 Q46 19 62 9 Q80 1 100 13 L100 34 Z';
const HILL_D2 = 'M0 34 L0 23 Q18 13 40 21 Q66 29 84 19 Q92 16 100 21 L100 34 Z';

/* 场景内部 DOM：远山两层 + 水面 + 动态角色（不含标题/印章/粒子，由视图层叠放） */
export function sceneHTML(sc){
  if(!sc) return '';
  const hills = sc.hills ? `
    <svg class="ps-hill h1 ${sc.hills}" viewBox="0 0 100 34" preserveAspectRatio="none"><path d="${HILL_D1}"/></svg>
    <svg class="ps-hill h2 ${sc.hills}" viewBox="0 0 100 34" preserveAspectRatio="none"><path d="${HILL_D2}"/></svg>` : '';
  const water = sc.water ? `<div class="ps-water ${sc.water}"><i></i><i></i><i></i></div>` : '';
  const actors = (sc.actors || []).map(a =>
    `<span class="ps-actor a-${a[1]}" style="left:${a[2]}%;top:${a[3]}%;font-size:${Math.round((a[4]||1)*30)}px;">${a[0]}</span>`
  ).join('');
  return hills + water + actors;
}
