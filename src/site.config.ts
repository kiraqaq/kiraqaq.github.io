// 站点全局配置 — 改这里即可自定义昵称、简介、社交链接与作品集
export const SITE = {
  title: 'kiraqaq',
  tagline: '记录思考、代码与创作的小站',
  description: 'kiraqaq 的极简个人博客与作品集 — 分享独立开发、前端实验与游戏制作笔记。',
  author: 'kiraqaq',
  email: '', // 可选：填上后会在关于页展示邮箱
  github: 'https://github.com/kiraqaq',
  url: 'https://kiraqaq.github.io',
  lang: 'zh-CN',
};

export const PROJECTS = [
  {
    id: 'xiaodai-anime-studio',
    title: '小黛动画工作室',
    subtitle: '像素风动画工作室模拟经营游戏（Web / PWA）',
    description:
      '灵感来源于开罗《游戏发展国》的樱花系像素模拟经营游戏。采用纯原生 HTML5 Canvas + ES Modules 打造，包含 60fps 动态互动画室、13 套定制像素员工立绘、多维票房与长尾经济系统，并支持离线安装的 PWA 应用形态。',
    cover: '/images/xiaodai-cover.png',
    icon: '/images/xiaodai-icon.png',
    year: '2026',
    status: '可在线试玩',
    featured: true,
    tags: ['HTML5 Canvas', 'Vanilla JS', 'PWA', 'Pixel Art', 'Game Dev'],
    highlights: [
      '60fps 动态像素画室：四季窗景、荣誉海报墙、可互动工位与设备视觉演化',
      '13 套 Q 版像素员工立绘 + 形象自由切换与 DIY 像素捏脸',
      '完整数值经济闭环：五维评分、8 周票房衰减、换季市场趋势与多槽存档',
      '标准离线 PWA：支持 Mac / Windows / 手机一键安装为独立应用',
    ],
    playUrl: 'https://xiaodai-anime-studio.xihuanxiaodai.workers.dev',
    repoUrl: 'https://github.com/kiraqaq/xiaodai-anime-studio',
    postSlug: 'xiaodai-anime-studio-devlog',
  },
];
