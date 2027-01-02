// 站点全局配置 — 改这里即可自定义昵称、简介、切数、生日、头像、时间线、相册与作品集
import { MEETINGS } from './data/meetings';
import { CHEKIS, TOTAL_CHEKI_PIECES, normalizeVenue } from './data/chekis';

// 若有未扫描入电子切册的实体切，可在此填写补充张数；目前按电子切册实算 141 张
const EXTRA_UNSCANNED_CHEKI = 0;

export const SITE = {
  title: 'kiraqaq',
  tagline: '这里是天奇与小黛的二人世界',
  // 电子切册实算总数（139 条记录，其中三拼计为 3 张 = 141 张）+ 未扫描补充张数
  extraChekiCount: EXTRA_UNSCANNED_CHEKI,
  chekiCount: TOTAL_CHEKI_PIECES + EXTRA_UNSCANNED_CHEKI,
  // 初遇日期（用于自动计算“初遇第 N 天”、百日里程碑与周年倒计时）
  firstMetDate: '2025-10-18',
  // 小黛生日（MM-DD，用于自动计算生日倒计时与 .ics 日历）
  birthday: '04-28',
  description: '这里是天奇与小黛的二人世界',
  author: '天奇',
  avatarPolaroid: '/images/avatar-polaroid.jpg',
  avatarPolaroidWebp: '/images/avatar-polaroid.webp',
  avatarPolaroid600: '/images/avatar-polaroid-600.webp',
  avatarSquare: '/images/avatar-square.jpg',
  avatarTenki: '/images/avatar-tenki-bear.png',
  avatarXiaodai: '/images/avatar-xiaodai.png',
  email: '',
  github: 'https://github.com/kiraqaq',
  url: 'https://kiraqaq.github.io',
  lang: 'zh-CN',
};

export const GISCUS = {
  repo: 'kiraqaq/kiraqaq.github.io',
  repoId: 'R_kgDOWpD0qQ',
  category: 'General',
  categoryId: 'DIC_kwDOWpD0qc4DO17D',
};

export const ANALYTICS = {
  apiBase: 'https://kiraqaq-api.xihuanxiaodai.workers.dev',
  cfWebAnalyticsToken: 'bc51fb037d344f34926d80ab89da2e05',
};

// 严格遵守：只有之前「和小黛见面」文章里写到的 12 次场次计为见面次数
export const STATS_META = {
  meetingsCount: MEETINGS.length,
};

export const HERO_POLAROIDS = [
  {
    src: '/images/avatar-polaroid.jpg',
    webp: '/images/avatar-polaroid.webp',
    gridWebp: '/images/avatar-polaroid-600.webp',
    jpg: '/images/avatar-polaroid.jpg',
    caption: 'To 天奇宝宝 ♥',
    role: 'front' as const,
  },
  {
    webp: '/images/posts/meetings-with-xiaodai/05.webp',
    gridWebp: '/images/posts/meetings-with-xiaodai/05-600.webp',
    jpg: '/images/posts/meetings-with-xiaodai/05.jpg',
    caption: '2026.04.25 · 生日 SP',
    role: 'left' as const,
  },
  {
    webp: '/images/posts/meetings-with-xiaodai/09.webp',
    gridWebp: '/images/posts/meetings-with-xiaodai/09-600.webp',
    jpg: '/images/posts/meetings-with-xiaodai/09.jpg',
    caption: '2026.06.06 · 沈阳',
    role: 'right' as const,
  },
];

export const COUPLE = [
  {
    name: '天奇',
    handle: '@kiraqaq',
    avatar: '/images/avatar-tenki-bear.png',
    bio: '记录每一次见面、每一张切、每一束花。',
    tag: '记录者 · 制作人',
  },
  {
    name: '小黛',
    handle: '闪闪发光的主角',
    avatar: '/images/avatar-xiaodai.png',
    bio: '舞台上的小太阳，镜头里永远有光，也是这里最重要的人。',
    tag: 'Idol · 主角',
  },
];

export const TIMELINE = [
  { date: '2025.10.18', title: '第一次见面', place: '哈尔滨', note: '故事从哈尔滨的第一张切开始。' },
  { date: '2025.12.25', title: '圣诞节见面', place: '长春', note: '第二次见面，刚好赶上圣诞节。' },
  { date: '2025.12.31', title: '跨年夜一起倒数', place: '长春木西有戏', note: '从 2025 走到 2026 的跨年夜。' },
  { date: '2026.01.25', title: '初遇 100 天纪念切', place: '长春乐活', note: '手写写着“我们的 100 天”的蓝色拍立得。' },
  { date: '2026.03.14', title: '长春乐活 Livehouse', place: '长春', note: '镜头里留下的第一组舞台照片。' },
  { date: '2026.04.25', title: '小黛生日 SP', place: '长春乐活 Livehouse', note: '特别的一天，有易拉宝、舞台和满场星光。' },
  { date: '2026.06.06', title: '沈阳远征两天', place: '沈阳 DOlive house', note: '6 月 6 日和 6 月 7 日连着见面。' },
  { date: '2026.08.22', title: '第 11 次见面 & 百切纪念', place: '长春新音浪', note: '在满地拍立得前拍下了第 100 张切与三拼合集。' },
  { date: '2026.08.23', title: '好崩溃出道', place: '长春新音浪', note: '见证小黛新的舞台起点。' },
  { date: '2026.10.25', title: '空绘出道易拉宝合影', place: '回忆归档', note: '把这一年里的光亮都好好收进这里。' },
  { date: '2026.12.26', title: '2026 年度收官切', place: '长春新音浪', note: '用两张年末新音浪电切为 2026 画上句号。' },
];

// 精选首页「最近的切」胶片条（兼顾最新、横版、百切、生日SP、初遇100天与第一次见面）
const pickCheki = (predicate: (c: (typeof CHEKIS)[number]) => boolean) => CHEKIS.find(predicate);

const CURATED_RECENT = [
  CHEKIS[CHEKIS.length - 1],
  pickCheki((c) => c.date === '2026-10-24' && c.landscape),
  pickCheki((c) => c.id === 'm12'),
  pickCheki((c) => c.milestone === '百切纪念'),
  pickCheki((c) => c.id === 'm05'),
  pickCheki((c) => c.milestone === '初遇 100 天'),
  pickCheki((c) => c.id === 'm03'),
  pickCheki((c) => c.id === 'm01'),
].filter((x): x is (typeof CHEKIS)[number] => Boolean(x));

export const RECENT_CHEKI = CURATED_RECENT.map((c) => ({
  src: c.src,
  webp: c.webp,
  gridWebp: c.gridWebp,
  caption: c.title,
  date: c.milestone ? `${c.displayDate} · ${c.milestone}` : c.displayDate,
  landscape: c.landscape,
  w: c.w,
  h: c.h,
  lqip: c.lqip,
}));

export type GalleryCategory = 'meeting' | 'solo' | 'shukudai' | 'stage' | 'memory';

export interface GalleryItem {
  id?: string;
  src: string;
  webp: string;
  gridWebp: string;
  caption: string;
  label: string;
  date: string;
  isoDate: string;
  ym: string;
  exactDate?: boolean;
  category: GalleryCategory;
  orientation: 'portrait' | 'landscape' | 'triptych';
  landscape?: boolean;
  triptych?: boolean;
  pieces?: number;
  milestone?: string | null;
  meetingN?: number | null;
  venue?: string;
  w?: number;
  h?: number;
  lqip?: string;
  tags: string[];
}

const STAGE_ITEMS: GalleryItem[] = [
  { src: '/images/posts/xiaodai-in-my-eyes/20260425-1.jpg', webp: '/images/posts/xiaodai-in-my-eyes/20260425-1.webp', gridWebp: '/images/posts/xiaodai-in-my-eyes/20260425-1-600.webp', caption: '2026.04.25 · 长春乐活 Livehouse · 小黛生日 SP', label: '长春乐活 Livehouse · 小黛生日 SP', date: '2026.04.25', isoDate: '2026-04-25', ym: '2026-04', exactDate: true, category: 'stage', orientation: 'portrait', venue: '长春乐活 Livehouse', tags: ['小黛', '摄影', 'Livehouse', '长春'] },
  { src: '/images/posts/xiaodai-in-my-eyes/20260425-2.jpg', webp: '/images/posts/xiaodai-in-my-eyes/20260425-2.webp', gridWebp: '/images/posts/xiaodai-in-my-eyes/20260425-2-600.webp', caption: '2026.04.25 · 长春乐活 Livehouse · 小黛生日 SP', label: '长春乐活 Livehouse · 小黛生日 SP', date: '2026.04.25', isoDate: '2026-04-25', ym: '2026-04', exactDate: true, category: 'stage', orientation: 'portrait', venue: '长春乐活 Livehouse', tags: ['小黛', '摄影', 'Livehouse', '长春'] },
  { src: '/images/posts/xiaodai-in-my-eyes/20260425-3.jpg', webp: '/images/posts/xiaodai-in-my-eyes/20260425-3.webp', gridWebp: '/images/posts/xiaodai-in-my-eyes/20260425-3-600.webp', caption: '2026.04.25 · 长春乐活 Livehouse · 小黛生日 SP', label: '长春乐活 Livehouse · 小黛生日 SP', date: '2026.04.25', isoDate: '2026-04-25', ym: '2026-04', exactDate: true, category: 'stage', orientation: 'portrait', venue: '长春乐活 Livehouse', tags: ['小黛', '摄影', 'Livehouse', '长春'] },
  { src: '/images/posts/xiaodai-in-my-eyes/20260314-1.jpg', webp: '/images/posts/xiaodai-in-my-eyes/20260314-1.webp', gridWebp: '/images/posts/xiaodai-in-my-eyes/20260314-1-600.webp', caption: '2026.03.14 · 长春乐活 Livehouse', label: '长春乐活 Livehouse', date: '2026.03.14', isoDate: '2026-03-14', ym: '2026-03', exactDate: true, category: 'stage', orientation: 'portrait', venue: '长春乐活 Livehouse', tags: ['小黛', '摄影', 'Livehouse', '长春'] },
  { src: '/images/posts/xiaodai-in-my-eyes/20260314-2.jpg', webp: '/images/posts/xiaodai-in-my-eyes/20260314-2.webp', gridWebp: '/images/posts/xiaodai-in-my-eyes/20260314-2-600.webp', caption: '2026.03.14 · 长春乐活 Livehouse', label: '长春乐活 Livehouse', date: '2026.03.14', isoDate: '2026-03-14', ym: '2026-03', exactDate: true, category: 'stage', orientation: 'portrait', venue: '长春乐活 Livehouse', tags: ['小黛', '摄影', 'Livehouse', '长春'] },
  { src: '/images/posts/xiaodai-in-my-eyes/20260314-3.jpg', webp: '/images/posts/xiaodai-in-my-eyes/20260314-3.webp', gridWebp: '/images/posts/xiaodai-in-my-eyes/20260314-3-600.webp', caption: '2026.03.14 · 长春乐活 Livehouse', label: '长春乐活 Livehouse', date: '2026.03.14', isoDate: '2026-03-14', ym: '2026-03', exactDate: true, category: 'stage', orientation: 'landscape', landscape: true, venue: '长春乐活 Livehouse', tags: ['小黛', '摄影', 'Livehouse', '长春'] },
];

const CHEKI_GALLERY_ITEMS: GalleryItem[] = [...CHEKIS]
  .reverse()
  .map((c) => ({
    id: c.id,
    src: c.src,
    webp: c.webp,
    gridWebp: c.gridWebp,
    caption: c.title,
    label: c.label,
    date: c.displayDate,
    isoDate: c.date,
    ym: c.date.slice(0, 7),
    exactDate: c.exactDate,
    category: c.kind,
    orientation: c.orientation,
    landscape: c.landscape,
    triptych: c.triptych,
    pieces: c.pieces,
    milestone: c.milestone,
    meetingN: c.meetingN,
    venue: normalizeVenue(c.venue, c.kind),
    w: c.w,
    h: c.h,
    lqip: c.lqip,
    tags: c.tags,
  }));

const MEMORY_ITEMS: GalleryItem[] = [
  { src: '/images/posts/memories-with-xiaodai/01.jpg', webp: '/images/posts/memories-with-xiaodai/01.webp', gridWebp: '/images/posts/memories-with-xiaodai/01-600.webp', caption: '小黛的第一个易拉宝合影', label: '小黛的第一个易拉宝合影', date: '回忆', isoDate: '', ym: '', exactDate: false, category: 'memory', orientation: 'portrait', venue: '', tags: ['小黛', '回忆'] },
  { src: '/images/posts/memories-with-xiaodai/02.jpg', webp: '/images/posts/memories-with-xiaodai/02.webp', gridWebp: '/images/posts/memories-with-xiaodai/02-600.webp', caption: '小黛的第一个易拉宝', label: '小黛的第一个易拉宝', date: '回忆', isoDate: '', ym: '', exactDate: false, category: 'memory', orientation: 'portrait', venue: '', tags: ['小黛', '回忆'] },
  { src: '/images/posts/memories-with-xiaodai/04.jpg', webp: '/images/posts/memories-with-xiaodai/04.webp', gridWebp: '/images/posts/memories-with-xiaodai/04-600.webp', caption: '4.25小黛生日sp', label: '小黛生日 SP', date: '2026.04.25', isoDate: '2026-04-25', ym: '2026-04', exactDate: true, category: 'memory', orientation: 'landscape', landscape: true, venue: '', tags: ['小黛', '回忆', 'Livehouse'] },
  { src: '/images/posts/memories-with-xiaodai/05.jpg', webp: '/images/posts/memories-with-xiaodai/05.webp', gridWebp: '/images/posts/memories-with-xiaodai/05-600.webp', caption: '和小黛的人生四格', label: '和小黛的人生四格', date: '回忆', isoDate: '', ym: '', exactDate: false, category: 'memory', orientation: 'portrait', venue: '', tags: ['小黛', '回忆'] },
  { src: '/images/posts/memories-with-xiaodai/07.jpg', webp: '/images/posts/memories-with-xiaodai/07.webp', gridWebp: '/images/posts/memories-with-xiaodai/07-600.webp', caption: '送小黛的白桔梗', label: '送小黛的白桔梗', date: '回忆', isoDate: '', ym: '', exactDate: false, category: 'memory', orientation: 'portrait', venue: '', tags: ['小黛', '回忆'] },
  { src: '/images/posts/memories-with-xiaodai/08.jpg', webp: '/images/posts/memories-with-xiaodai/08.webp', gridWebp: '/images/posts/memories-with-xiaodai/08-600.webp', caption: '10.25易拉宝', label: '空绘出道易拉宝', date: '2026.10.25', isoDate: '2026-10-25', ym: '2026-10', exactDate: true, category: 'memory', orientation: 'portrait', venue: '', tags: ['小黛', '回忆'] },
  { src: '/images/posts/memories-with-xiaodai/09.jpg', webp: '/images/posts/memories-with-xiaodai/09.webp', gridWebp: '/images/posts/memories-with-xiaodai/09-600.webp', caption: '10.25空绘出道易拉宝合影', label: '空绘出道易拉宝合影', date: '2026.10.25', isoDate: '2026-10-25', ym: '2026-10', exactDate: true, category: 'memory', orientation: 'landscape', landscape: true, venue: '', tags: ['小黛', '回忆'] },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  ...STAGE_ITEMS,
  ...CHEKI_GALLERY_ITEMS,
  ...MEMORY_ITEMS,
];

export const PROJECTS: {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  cover: string;
  coverWebp: string;
  icon: string;
  iconWebp: string;
  year: string;
  status: string;
  featured: boolean;
  tags: string[];
  playUrl: string;
  playLabel?: string;
  downloadUrl?: string;
  repoUrl: string;
}[] = [
  {
    id: 'xiaodai-anime-studio',
    title: '小黛动画工作室',
    subtitle: '小黛的动画梦',
    description: '像素风互动小游戏，帮小黛完成她的第一部动画，支持手机离线游玩。',
    cover: '/images/xiaodai-cover.png',
    coverWebp: '/images/xiaodai-cover.webp',
    icon: '/images/xiaodai-icon.png',
    iconWebp: '/images/xiaodai-icon.webp',
    year: '2026',
    status: '可在线试玩',
    featured: true,
    tags: ['HTML5 Canvas', 'PWA', 'Pixel Art'],
    playUrl: 'https://xiaodai-anime-studio.xihuanxiaodai.workers.dev',
    playLabel: '在线试玩 ↗',
    repoUrl: 'https://github.com/kiraqaq/xiaodai-anime-studio',
  },
  {
    id: 'xiaodai-desktop-pet',
    title: '小黛桌面宠物',
    subtitle: 'Windows 透明桌面挂件 · 8 帧立绘',
    description: '零依赖 Windows 桌面宠物，支持透明区点击穿透、多屏自由巡游、气泡对话、滚轮缩放与在线互动试玩。',
    cover: '/images/pet-cover.png',
    coverWebp: '/images/pet-cover.webp',
    icon: '/images/pet-icon.png',
    iconWebp: '/images/pet-icon.webp',
    year: '2026',
    status: '可在线互动 / 下载',
    featured: true,
    tags: ['Windows WPF', 'PowerShell', '8帧立绘'],
    playUrl: '/pet/',
    playLabel: '在线互动 →',
    downloadUrl: '/downloads/xiaodai-desktop-pet.zip',
    repoUrl: 'https://github.com/kiraqaq/kiraqaq.github.io/tree/main/projects/xiaodai-desktop-pet',
  },
];
