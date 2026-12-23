// 每首诗的氛围场景：天空渐变 + 主题剪影 + 粒子（雪/花瓣/火星）——双重编码+情境记忆
// key: `${ver}:${d}`；part: snow 飘雪 / petal 落瓣 / ember 上浮火星 / none
export const POEM_SCENES = {
  // —— 一二年级版 ——
  'junior:1': { sky: ['#BFE0D8', '#EDF7F3'], big: '🦢', part: 'none' },
  'junior:2': { sky: ['#F0DCA8', '#FAF2DC'], big: '🌾', part: 'none' },
  'junior:3': { sky: ['#2E3A5C', '#8492B5'], big: '🌙', part: 'none' },
  'junior:4': { sky: ['#F4D9E2', '#FBF0F4'], big: '🌸', part: 'petal' },
  'junior:5': { sky: ['#CFE8DC', '#EFF8F3'], big: '🪷', part: 'none' },
  'junior:6': { sky: ['#F4C99A', '#FBEBD8'], big: '🌄', part: 'none' },
  'junior:7': { sky: ['#F6D7B8', '#FDF1E3'], big: '🧨', part: 'ember' },
  // —— 三四年级版 ——
  'middle:1': { sky: ['#AEBDD2', '#E9EFF5'], big: '🎣', part: 'snow' },
  'middle:2': { sky: ['#F2D8B8', '#FAF0DF'], big: '🍊', part: 'none' },
  'middle:3': { sky: ['#D9E4EE', '#F2F7FB'], big: '🌸', part: 'snow' },
  'middle:4': { sky: ['#D8CBB6', '#EFE8DC'], big: '🦢', part: 'snow' },
  'middle:5': { sky: ['#3E4E63', '#8B9BB0'], big: '🏹', part: 'snow' },
  'middle:6': { sky: ['#C9E4EF', '#EEF7FB'], big: '🧊', part: 'none' },
  'middle:7': { sky: ['#F6D7B8', '#FDF1E3'], big: '🧨', part: 'ember' },
  // —— 五六年级版 ——
  'senior:1': { sky: ['#2E3A50', '#7C8DA6'], big: '🔔', part: 'none' },
  'senior:2': { sky: ['#31415C', '#9AAFC7'], big: '🏮', part: 'snow' },
  'senior:3': { sky: ['#C9B38A', '#EFE6D2'], big: '🛡', part: 'none' },
  'senior:4': { sky: ['#DCE3E8', '#F4F7F9'], big: '🖌', part: 'none' },
  'senior:5': { sky: ['#D5E5D2', '#F0F7EE'], big: '🎋', part: 'none' },
  'senior:6': { sky: ['#E2E2E2', '#F7F7F7'], big: '⛰', part: 'none' },
  'senior:7': { sky: ['#F6D7B8', '#FDF1E3'], big: '🧨', part: 'ember' },
};

export function sceneKey(ver, d){ return `${ver}:${d}`; }
