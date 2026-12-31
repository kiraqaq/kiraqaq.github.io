// 站点全局配置 — 改这里即可自定义昵称、简介、头像、评论区与作品集
export const SITE = {
  title: 'kiraqaq',
  tagline: '这里是天奇与小黛的二人世界',
  chekiCount: 148, // 目前切数：以后直接改这个数字并保存提交即可自动更新
  description: '这里是天奇与小黛的二人世界',
  author: 'kiraqaq',
  avatarPolaroid: '/images/avatar-polaroid.jpg',
  avatarSquare: '/images/avatar-square.jpg',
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

export const PROJECTS = [
  {
    id: 'xiaodai-anime-studio',
    title: '小黛动画工作室',
    subtitle: '小黛的动画梦',
    description: '小黛的动画梦',
    cover: '/images/xiaodai-cover.png',
    icon: '/images/xiaodai-icon.png',
    year: '2026',
    status: '可在线试玩',
    featured: true,
    tags: ['HTML5 Canvas', 'PWA', 'Pixel Art'],
    playUrl: 'https://xiaodai-anime-studio.xihuanxiaodai.workers.dev',
    repoUrl: 'https://github.com/kiraqaq/xiaodai-anime-studio',
  },
];
