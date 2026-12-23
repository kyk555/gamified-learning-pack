// 内容聚合：三版数据统一出口（加新版本=加一个文件+在这里注册）
import { META as JUNIOR_META, LESSONS as JUNIOR } from './junior.js';
import { META as MIDDLE_META, LESSONS as MIDDLE } from './middle.js';
import { META as SENIOR_META, LESSONS as SENIOR } from './senior.js';

export const VERSIONS = {
  junior: { ...JUNIOR_META, lessons: JUNIOR, unit:'诗灵' },
  middle: { ...MIDDLE_META, lessons: MIDDLE, unit:'诗灵' },
  senior: { ...SENIOR_META, lessons: SENIOR, unit:'勋章' },
};
