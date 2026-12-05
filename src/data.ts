/**
 * 狂欢节数据中心：活动、场馆、时间解析
 * 依据《十一顺义 2026 年度狂欢节 | 12.31》活动单整理
 */

export type Category = 'show' | 'game' | 'food' | 'art';

export interface Activity {
  id: string;
  name: string;
  icon: string;
  cat: Category;
  /** 展示用时段，空数组表示时间以现场为准 */
  times: string[];
  /** 展示用地点，空字符串表示地点以现场为准 */
  place: string;
  /** 归属场馆 slug（覆盖全校园的活动会出现在所有场馆页） */
  places: string[];
  desc: string;
}

export interface Place {
  slug: string;
  name: string;
  note: string;
}

export const CATEGORIES: Record<Category, string> = {
  show: '演出舞台',
  game: '游戏挑战',
  food: '美食市集',
  art: '艺术装扮',
};

export const PLACES: Place[] = [
  { slug: 'zhizheng', name: '志正楼', note: '艺术社区与舞蹈教室所在地' },
  { slug: 'boguan', name: '博观楼', note: '校园活动区域' },
  { slug: 'xingyuan', name: '行远楼', note: '校园活动区域' },
  { slug: 'paolang', name: '跑廊', note: '连接各楼的走廊空间' },
  { slug: 'dongcaochang', name: '东操场', note: '操场活动区域' },
  { slug: 'xicaochang', name: '西操场', note: '篮球场与随舞舞台所在地' },
  { slug: 'zonghelou', name: '综合楼', note: '庙会与报告厅所在地' },
  { slug: 'tiyuguan', name: '体育馆', note: '室内活动场馆' },
  { slug: 'canting', name: '餐厅', note: '美食汇主阵地' },
];

/** 覆盖全校园的活动出现在所有场馆页 */
const ALL_PLACES = PLACES.map((p) => p.slug);

export const ACTIVITIES: Activity[] = [
  {
    id: 'miaohui',
    name: '庙会',
    icon: 'i-lantern',
    cat: 'food',
    times: ['8:30 – 13:00'],
    place: '综合楼二层',
    places: ['zonghelou'],
    desc: '',
  },
  {
    id: 'biaoyan',
    name: '狂欢节表演',
    icon: 'i-mask',
    cat: 'show',
    times: ['8:30 – 13:00'],
    place: '综合楼报告厅',
    places: ['zonghelou'],
    desc: '校园心理剧演出地点。',
  },
  {
    id: 'suiwu',
    name: '小舞台随舞活动',
    icon: 'i-dance',
    cat: 'show',
    times: ['9:30 – 11:00'],
    place: '西操场篮球场处',
    places: ['xicaochang'],
    desc: '',
  },
  {
    id: 'yishu',
    name: '艺术活动社区',
    icon: 'i-palette',
    cat: 'art',
    times: ['8:30 – 13:00'],
    place: '志正楼一层艺术社区',
    places: ['zhizheng'],
    desc: '',
  },
  {
    id: 'bowuguan',
    name: '博物馆演出',
    icon: 'i-museum',
    cat: 'show',
    times: [],
    place: '初中处博物馆',
    places: [],
    desc: '时间以现场为准。',
  },
  {
    id: 'zouzou',
    name: '“走走停停”',
    icon: 'i-camera',
    cat: 'game',
    times: ['8:30 – 13:00'],
    place: '校园各个角落',
    places: ALL_PLACES,
    desc: '在同学们收到的狂欢节指引单上附有老师在校园内拍摄的各种动作照片，同学们跟随照片地点，与老师拍摄同款动作照片，便可到综合楼二层兑换精美礼品！',
  },
  {
    id: 'youxi',
    name: '游戏专区',
    icon: 'i-gamepad',
    cat: 'game',
    times: ['8:30 – 9:30', '9:30 – 10:30', '10:30 – 11:30'],
    place: '科学社区一层教室',
    places: [],
    desc: '采取问卷星报名形式，一共有四间教室，分别游玩：王者荣耀、瓦、和平精英、火影忍者。',
  },
  {
    id: 'bengdi',
    name: '狂欢蹦迪区',
    icon: 'i-disco',
    cat: 'show',
    times: ['8:30 – 13:00'],
    place: '志正楼一层舞蹈教室',
    places: ['zhizheng'],
    desc: '',
  },
  {
    id: 'laoshi',
    name: '小小老师',
    icon: 'i-teacher',
    cat: 'game',
    times: [],
    place: '',
    places: [],
    desc: '同学们化身小小老师，在讲课中发现老师是否有“课堂违纪行为”，找出老师们的违纪行为，成为一位负责的优秀老师！（学科可自选）',
  },
  {
    id: 'meishi',
    name: '校园美食汇',
    icon: 'i-bowl',
    cat: 'food',
    times: ['10:00 – 12:30'],
    place: '学校各个食堂',
    places: ['canting'],
    desc: '有多种丰富美食，大家快来品尝吧！',
  },
  {
    id: 'cos',
    name: '活力 cos 区',
    icon: 'i-wand',
    cat: 'art',
    times: ['8:30 – 13:00'],
    place: '整个校园',
    places: ALL_PLACES,
    desc: '化妆穿服装专用地点见现场指引，装扮完成后随时开逛！',
  },
];

/* ------------------------------------------------------------------
 * 时间解析：'8:30 – 13:00' → { start: 510, end: 780 }（当天分钟数）
 * ------------------------------------------------------------------ */

export interface TimeRange {
  start: number;
  end: number;
}

const TIME_PATTERN = /(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/;

export function parseTimeText(text: string): TimeRange | null {
  const match = TIME_PATTERN.exec(text);
  if (!match) return null;
  const [, sh, sm, eh, em] = match;
  const start = Number(sh) * 60 + Number(sm);
  const end = Number(eh) * 60 + Number(em);
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
  return { start, end };
}

export function isLive(activity: Activity, minutes: number): boolean {
  return activity.times.some((t) => {
    const range = parseTimeText(t);
    return range !== null && minutes >= range.start && minutes < range.end;
  });
}

export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

export function formatClock(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function isCarnivalDay(date: Date): boolean {
  return date.getMonth() === 11 && date.getDate() === 31;
}

/** 预览时刻（模拟 12.31 当天的时间点） */
export const PREVIEW_TIMES = ['8:15', '9:45', '11:00', '12:15'];

/** 活动开场顺序（用于“下一场”预告） */
export function nextStartMinutes(minutes: number): { activity: Activity; start: number } | null {
  let best: { activity: Activity; start: number } | null = null;
  for (const activity of ACTIVITIES) {
    for (const t of activity.times) {
      const range = parseTimeText(t);
      if (range && range.start > minutes && (!best || range.start < best.start)) {
        best = { activity, start: range.start };
      }
    }
  }
  return best;
}
