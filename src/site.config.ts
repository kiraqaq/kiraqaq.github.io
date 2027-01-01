// 站点全局配置 — 改这里即可自定义昵称、简介、切数、头像、时间线、相册与作品集
export const SITE = {
  title: 'kiraqaq',
  tagline: '这里是天奇与小黛的二人世界',
  // 目前切数：以后直接改这个数字并保存提交即可自动更新首页与关于页
  chekiCount: 148,
  // 初遇日期（用于自动计算“初遇第 N 天”）
  firstMetDate: '2025-10-18',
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

export const STATS_META = {
  meetingsCount: 12,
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
  {
    date: '2025.10.18',
    title: '第一次见面',
    place: '哈尔滨',
    note: '故事从哈尔滨的第一张切开始。',
  },
  {
    date: '2025.12.25',
    title: '圣诞节见面',
    place: '长春',
    note: '第二次见面，刚好赶上圣诞节。',
  },
  {
    date: '2025.12.31',
    title: '跨年夜一起倒数',
    place: '长春',
    note: '从 2025 走到 2026 的跨年夜。',
  },
  {
    date: '2026.03.14',
    title: '长春乐活 Livehouse',
    place: '长春',
    note: '镜头里留下的第一组舞台照片。',
  },
  {
    date: '2026.04.25',
    title: '小黛生日 SP',
    place: '长春乐活 Livehouse',
    note: '特别的一天，有易拉宝、舞台和满场星光。',
  },
  {
    date: '2026.06.06',
    title: '沈阳远征两天',
    place: '沈阳',
    note: '6 月 6 日和 6 月 7 日连着见面。',
  },
  {
    date: '2026.08.23',
    title: '好崩溃出道',
    place: '长春',
    note: '见证小黛新的舞台起点。',
  },
  {
    date: '2026.10.25',
    title: '空绘出道易拉宝合影',
    place: '回忆归档',
    note: '把这一年里的光亮都好好收进这里。',
  },
];

export const RECENT_CHEKI: {
  src: string;
  webp: string;
  gridWebp: string;
  caption: string;
  date: string;
  landscape?: boolean;
}[] = [
  {
    src: '/images/posts/meetings-with-xiaodai/12.jpg',
    webp: '/images/posts/meetings-with-xiaodai/12.webp',
    gridWebp: '/images/posts/meetings-with-xiaodai/12-600.webp',
    caption: '第十二次 2026.8.23 好崩溃出道 长春',
    date: '2026.08.23',
  },
  {
    src: '/images/posts/meetings-with-xiaodai/11.jpg',
    webp: '/images/posts/meetings-with-xiaodai/11.webp',
    gridWebp: '/images/posts/meetings-with-xiaodai/11-600.webp',
    caption: '第十一次 2026.8.22 空时纪行&白夜残响2m 长春',
    date: '2026.08.22',
  },
  {
    src: '/images/posts/meetings-with-xiaodai/10.jpg',
    webp: '/images/posts/meetings-with-xiaodai/10.webp',
    gridWebp: '/images/posts/meetings-with-xiaodai/10-600.webp',
    caption: '第十次 2026.6.7 沈阳',
    date: '2026.06.07',
  },
  {
    src: '/images/posts/meetings-with-xiaodai/09.jpg',
    webp: '/images/posts/meetings-with-xiaodai/09.webp',
    gridWebp: '/images/posts/meetings-with-xiaodai/09-600.webp',
    caption: '第九次 2026.6.6 沈阳',
    date: '2026.06.06',
  },
  {
    src: '/images/posts/meetings-with-xiaodai/05.jpg',
    webp: '/images/posts/meetings-with-xiaodai/05.webp',
    gridWebp: '/images/posts/meetings-with-xiaodai/05-600.webp',
    caption: '第五次 2026.4.25 小黛生日sp 长春',
    date: '2026.04.25',
  },
  {
    src: '/images/posts/meetings-with-xiaodai/01.jpg',
    webp: '/images/posts/meetings-with-xiaodai/01.webp?v=2',
    gridWebp: '/images/posts/meetings-with-xiaodai/01-600.webp?v=2',
    caption: '第一次 2025.10.18 哈尔滨',
    date: '2025.10.18',
    landscape: true,
  },
];

export const GALLERY_ITEMS: {
  src: string;
  webp: string;
  gridWebp: string;
  caption: string;
  label: string;
  date: string;
  category: 'cheki' | 'stage' | 'memory';
  landscape?: boolean;
}[] = [
  // Livehouse 舞台（6）
  { src: '/images/posts/xiaodai-in-my-eyes/20260425-1.jpg', webp: '/images/posts/xiaodai-in-my-eyes/20260425-1.webp', gridWebp: '/images/posts/xiaodai-in-my-eyes/20260425-1-600.webp', caption: '2026.04.25 · 长春乐活 Livehouse · 小黛生日 SP', label: '长春乐活 Livehouse · 小黛生日 SP', date: '2026.04.25', category: 'stage' },
  { src: '/images/posts/xiaodai-in-my-eyes/20260425-2.jpg', webp: '/images/posts/xiaodai-in-my-eyes/20260425-2.webp', gridWebp: '/images/posts/xiaodai-in-my-eyes/20260425-2-600.webp', caption: '2026.04.25 · 长春乐活 Livehouse · 小黛生日 SP', label: '长春乐活 Livehouse · 小黛生日 SP', date: '2026.04.25', category: 'stage' },
  { src: '/images/posts/xiaodai-in-my-eyes/20260425-3.jpg', webp: '/images/posts/xiaodai-in-my-eyes/20260425-3.webp', gridWebp: '/images/posts/xiaodai-in-my-eyes/20260425-3-600.webp', caption: '2026.04.25 · 长春乐活 Livehouse · 小黛生日 SP', label: '长春乐活 Livehouse · 小黛生日 SP', date: '2026.04.25', category: 'stage' },
  { src: '/images/posts/xiaodai-in-my-eyes/20260314-1.jpg', webp: '/images/posts/xiaodai-in-my-eyes/20260314-1.webp', gridWebp: '/images/posts/xiaodai-in-my-eyes/20260314-1-600.webp', caption: '2026.03.14 · 长春乐活 Livehouse', label: '长春乐活 Livehouse', date: '2026.03.14', category: 'stage' },
  { src: '/images/posts/xiaodai-in-my-eyes/20260314-2.jpg', webp: '/images/posts/xiaodai-in-my-eyes/20260314-2.webp', gridWebp: '/images/posts/xiaodai-in-my-eyes/20260314-2-600.webp', caption: '2026.03.14 · 长春乐活 Livehouse', label: '长春乐活 Livehouse', date: '2026.03.14', category: 'stage' },
  { src: '/images/posts/xiaodai-in-my-eyes/20260314-3.jpg', webp: '/images/posts/xiaodai-in-my-eyes/20260314-3.webp', gridWebp: '/images/posts/xiaodai-in-my-eyes/20260314-3-600.webp', caption: '2026.03.14 · 长春乐活 Livehouse', label: '长春乐活 Livehouse', date: '2026.03.14', category: 'stage', landscape: true },

  // 见面拍立得（12）
  { src: '/images/posts/meetings-with-xiaodai/01.jpg', webp: '/images/posts/meetings-with-xiaodai/01.webp?v=2', gridWebp: '/images/posts/meetings-with-xiaodai/01-600.webp?v=2', caption: '第一次 2025.10.18 哈尔滨', label: '第一次 · 哈尔滨', date: '2025.10.18', category: 'cheki', landscape: true },
  { src: '/images/posts/meetings-with-xiaodai/02.jpg', webp: '/images/posts/meetings-with-xiaodai/02.webp', gridWebp: '/images/posts/meetings-with-xiaodai/02-600.webp', caption: '第二次 2025.12.25 圣诞节 长春', label: '第二次 · 圣诞节 · 长春', date: '2025.12.25', category: 'cheki' },
  { src: '/images/posts/meetings-with-xiaodai/03.jpg', webp: '/images/posts/meetings-with-xiaodai/03.webp?v=2', gridWebp: '/images/posts/meetings-with-xiaodai/03-600.webp?v=2', caption: '第三次 2025.12.31-2026.1.1 跨年夜 长春', label: '第三次 · 跨年夜 · 长春', date: '2025.12.31', category: 'cheki', landscape: true },
  { src: '/images/posts/meetings-with-xiaodai/04.jpg', webp: '/images/posts/meetings-with-xiaodai/04.webp', gridWebp: '/images/posts/meetings-with-xiaodai/04-600.webp', caption: '第四次 2026.3.14 长春', label: '第四次 · 长春', date: '2026.03.14', category: 'cheki' },
  { src: '/images/posts/meetings-with-xiaodai/05.jpg', webp: '/images/posts/meetings-with-xiaodai/05.webp', gridWebp: '/images/posts/meetings-with-xiaodai/05-600.webp', caption: '第五次 2026.4.25 小黛生日sp 长春', label: '第五次 · 小黛生日 SP · 长春', date: '2026.04.25', category: 'cheki' },
  { src: '/images/posts/meetings-with-xiaodai/06.jpg', webp: '/images/posts/meetings-with-xiaodai/06.webp', gridWebp: '/images/posts/meetings-with-xiaodai/06-600.webp', caption: '第六次 2026.5.2 长春', label: '第六次 · 长春', date: '2026.05.02', category: 'cheki' },
  { src: '/images/posts/meetings-with-xiaodai/07.jpg', webp: '/images/posts/meetings-with-xiaodai/07.webp', gridWebp: '/images/posts/meetings-with-xiaodai/07-600.webp', caption: '第七次 2026.5.3 运动会 长春', label: '第七次 · 运动会 · 长春', date: '2026.05.03', category: 'cheki' },
  { src: '/images/posts/meetings-with-xiaodai/08.jpg', webp: '/images/posts/meetings-with-xiaodai/08.webp', gridWebp: '/images/posts/meetings-with-xiaodai/08-600.webp', caption: '第八次 2026.5.23 长春', label: '第八次 · 长春', date: '2026.05.23', category: 'cheki' },
  { src: '/images/posts/meetings-with-xiaodai/09.jpg', webp: '/images/posts/meetings-with-xiaodai/09.webp', gridWebp: '/images/posts/meetings-with-xiaodai/09-600.webp', caption: '第九次 2026.6.6 沈阳', label: '第九次 · 沈阳', date: '2026.06.06', category: 'cheki' },
  { src: '/images/posts/meetings-with-xiaodai/10.jpg', webp: '/images/posts/meetings-with-xiaodai/10.webp', gridWebp: '/images/posts/meetings-with-xiaodai/10-600.webp', caption: '第十次 2026.6.7 沈阳', label: '第十次 · 沈阳', date: '2026.06.07', category: 'cheki' },
  { src: '/images/posts/meetings-with-xiaodai/11.jpg', webp: '/images/posts/meetings-with-xiaodai/11.webp', gridWebp: '/images/posts/meetings-with-xiaodai/11-600.webp', caption: '第十一次 2026.8.22 空时纪行&白夜残响2m 长春', label: '第十一次 · 空时纪行&白夜残响2m · 长春', date: '2026.08.22', category: 'cheki' },
  { src: '/images/posts/meetings-with-xiaodai/12.jpg', webp: '/images/posts/meetings-with-xiaodai/12.webp', gridWebp: '/images/posts/meetings-with-xiaodai/12-600.webp', caption: '第十二次 2026.8.23 好崩溃出道 长春', label: '第十二次 · 好崩溃出道 · 长春', date: '2026.08.23', category: 'cheki' },

  // 日常回忆（7）
  { src: '/images/posts/memories-with-xiaodai/01.jpg', webp: '/images/posts/memories-with-xiaodai/01.webp', gridWebp: '/images/posts/memories-with-xiaodai/01-600.webp', caption: '小黛的第一个易拉宝合影', label: '小黛的第一个易拉宝合影', date: '回忆', category: 'memory' },
  { src: '/images/posts/memories-with-xiaodai/02.jpg', webp: '/images/posts/memories-with-xiaodai/02.webp', gridWebp: '/images/posts/memories-with-xiaodai/02-600.webp', caption: '小黛的第一个易拉宝', label: '小黛的第一个易拉宝', date: '回忆', category: 'memory' },
  { src: '/images/posts/memories-with-xiaodai/04.jpg', webp: '/images/posts/memories-with-xiaodai/04.webp', gridWebp: '/images/posts/memories-with-xiaodai/04-600.webp', caption: '4.25小黛生日sp', label: '小黛生日 SP', date: '2026.04.25', category: 'memory', landscape: true },
  { src: '/images/posts/memories-with-xiaodai/05.jpg', webp: '/images/posts/memories-with-xiaodai/05.webp', gridWebp: '/images/posts/memories-with-xiaodai/05-600.webp', caption: '和小黛的人生四格', label: '和小黛的人生四格', date: '回忆', category: 'memory' },
  { src: '/images/posts/memories-with-xiaodai/07.jpg', webp: '/images/posts/memories-with-xiaodai/07.webp', gridWebp: '/images/posts/memories-with-xiaodai/07-600.webp', caption: '送小黛的白桔梗', label: '送小黛的白桔梗', date: '回忆', category: 'memory' },
  { src: '/images/posts/memories-with-xiaodai/08.jpg', webp: '/images/posts/memories-with-xiaodai/08.webp', gridWebp: '/images/posts/memories-with-xiaodai/08-600.webp', caption: '10.25易拉宝', label: '空绘出道易拉宝', date: '2026.10.25', category: 'memory' },
  { src: '/images/posts/memories-with-xiaodai/09.jpg', webp: '/images/posts/memories-with-xiaodai/09.webp', gridWebp: '/images/posts/memories-with-xiaodai/09-600.webp', caption: '10.25空绘出道易拉宝合影', label: '空绘出道易拉宝合影', date: '2026.10.25', category: 'memory', landscape: true },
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
