import { getCollection } from 'astro:content';
import { MEETINGS, getMeetingCaption } from '../data/meetings';
import { PROJECTS, GALLERY_ITEMS } from '../site.config';

export async function GET() {
  const posts = (await getCollection('posts', ({ data }) => !data.draft))
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

  const items = [
    // Core pages
    { title: '首页', url: '/', type: '页面', text: '天奇与小黛的二人世界 倒计时 那年今日 抽一张回忆' },
    { title: '2026 年度回顾', url: '/2026/', type: '年度回顾', text: '我们的 2026 热力图 里程 跨城 见面 切数' },
    { title: '足迹地图', url: '/map/', type: '足迹', text: '东北三省 哈尔滨 长春 沈阳 见面路线 地图' },
    { title: '小黛桌面宠物', url: '/pet/', type: '互动', text: '桌宠 8帧立绘 在线互动 Windows 下载' },
    { title: '我们的相册 & 切奇图鉴', url: '/gallery/', type: '相册', text: '瀑布流 拍立得 切奇图鉴 统计图表' },
    { title: '标签索引', url: '/tags/', type: '标签', text: '按标签查看文章和照片' },
    { title: '作品集', url: '/projects/', type: '作品', text: '小黛动画工作室 小黛桌面宠物' },
    { title: '关于我们', url: '/about/', type: '关于', text: '天奇 小黛 时间线 纪念数字 切奇墙' },

    // Posts
    ...posts.map((post) => ({
      title: post.data.title,
      url: `/posts/${post.id}/`,
      type: '文章',
      text: `${post.data.description} ${post.data.tags.join(' ')}`,
    })),

    // Projects
    ...PROJECTS.map((p) => ({
      title: p.title,
      url: p.playUrl.startsWith('/') ? p.playUrl : '/projects/',
      type: '作品',
      text: `${p.subtitle} ${p.description} ${p.tags.join(' ')}`,
    })),

    // Meetings
    ...MEETINGS.map((m) => ({
      title: getMeetingCaption(m),
      url: `/map/?city=${encodeURIComponent(m.city)}`,
      type: '见面',
      text: `${m.city} ${m.venue} ${m.event} ${m.note} ${m.tags.join(' ')}`,
    })),

    // Gallery extras (stage & memory)
    ...GALLERY_ITEMS.filter((g) => g.category !== 'cheki').map((g) => ({
      title: g.caption,
      url: `/gallery/`,
      type: g.category === 'stage' ? '舞台' : '回忆',
      text: `${g.date} ${g.label} ${g.tags.join(' ')}`,
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
