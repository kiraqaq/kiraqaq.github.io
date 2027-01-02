import { getCollection } from 'astro:content';
import { MEETINGS, getMeetingCaption } from '../data/meetings';
import { CHEKIS, getMeetingChekiCount } from '../data/chekis';
import { PROJECTS, GALLERY_ITEMS, SITE } from '../site.config';

export async function GET() {
  const posts = (await getCollection('posts', ({ data }) => !data.draft))
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

  const milestoneChekis = CHEKIS.filter((c) => c.milestone);

  const seriesEntries = [
    { title: '2026 情人节宿题（5 张含隐藏）', url: '/gallery/?tab=cheki', type: '电子切册', text: '宿题切 情人节 隐藏款' },
    { title: '2026 夏日祭宿题（5 张）', url: '/gallery/?tab=cheki', type: '电子切册', text: '宿题切 夏日祭 横版' },
    { title: '2025 圣诞宿题（2 张）', url: '/gallery/?tab=cheki', type: '电子切册', text: '宿题切 圣诞节' },
    { title: '2026 小黛生日宿题', url: '/gallery/?tab=cheki', type: '电子切册', text: '宿题切 生日 4.28' },
    { title: '长春 OFF 会电切合集（3 张）', url: '/gallery/?tab=cheki', type: '电子切册', text: '长春 OFF会 电切 2026.07.18' },
    { title: '长春漫展 / 沈阳漫展切', url: '/gallery/?tab=cheki', type: '电子切册', text: '漫展 电切 长春 沈阳' },
    { title: '北京电切合集（3 张）', url: '/gallery/?tab=cheki', type: '电子切册', text: '北京 电切 2026.09.25 2026.09.26 2026.09.27' },
    { title: '哈尔滨北青电切', url: '/gallery/?tab=cheki', type: '电子切册', text: '哈尔滨 北青 电切 2026.11.29' },
    { title: '沈阳银河系电切', url: '/gallery/?tab=cheki', type: '电子切册', text: '沈阳 银河系 电切 2026.09.19 2026.10.31' },
    { title: '2026.06.21 长春乐活电切', url: '/gallery/?tab=cheki&date=2026-06-21', type: '电子切册', text: '长春乐活 电切 2026.06.21' },
  ];

  const items = [
    // Core pages
    { title: '拍立得拼图工坊', url: '/collage/', type: '互动', text: '拼图 海报 四宫格 九宫格 三联 导出 PNG 拍立得 手账' },
    { title: '拍立得留言墙', url: '/guestbook/', type: '留言墙', text: '留言板 软木板 便签 拍立得 访客 聚合 评论' },
    { title: '长春乐活 Livehouse', url: `/gallery/?tab=cheki&venue=${encodeURIComponent('长春乐活 Livehouse')}`, type: '场馆', text: '场馆 长春 乐活 生日SP 现场切' },
    { title: '长春新音浪', url: `/gallery/?tab=cheki&venue=${encodeURIComponent('长春新音浪')}`, type: '场馆', text: '场馆 长春 新音浪 好崩溃出道 电切' },
    { title: '沈阳 DOlive house', url: `/gallery/?tab=cheki&venue=${encodeURIComponent('沈阳 DOlive house')}`, type: '场馆', text: '场馆 沈阳 DOlive 远征 现场切' },
    { title: '首页', url: '/', type: '页面', text: `天奇与小黛的二人世界 倒计时 那年今日 抽一张回忆 ${SITE.chekiCount} 张切` },
    { title: '2026 年度回顾', url: '/2026/', type: '年度回顾', text: '我们的 2026 热力图 里程 跨城 见面 切数 百切纪念 三拼' },
    { title: '足迹地图', url: '/map/', type: '足迹', text: '东北三省 哈尔滨 长春 沈阳 12 次见面路线 地图' },
    { title: '小黛桌面宠物', url: '/pet/', type: '互动', text: '桌宠 8帧立绘 在线互动 Windows 下载' },
    { title: '我们的相册 & 电子切册 & 图鉴', url: '/gallery/', type: '相册', text: `瀑布流 拍立得 电子切册 切奇图鉴 统计图表 ${SITE.chekiCount} 张切 竖版 横版 三拼` },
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

    // 12 Meetings
    ...MEETINGS.map((m) => ({
      title: `${getMeetingCaption(m)}（${getMeetingChekiCount(m.n)} 张现场切）`,
      url: `/map/?city=${encodeURIComponent(m.city)}`,
      type: '见面',
      text: `${m.city} ${m.venue} ${m.event} ${m.note} ${m.tags.join(' ')}`,
    })),

    // Milestone chekis & series
    ...milestoneChekis.map((c) => ({
      title: `${c.title} · ${c.milestone}`,
      url: '/gallery/',
      type: '纪念切',
      text: `${c.milestone} ${c.venue} ${c.city} ${c.tags.join(' ')}`,
    })),
    ...seriesEntries,

    // Gallery extras (stage & memory)
    ...GALLERY_ITEMS.filter((g) => g.category === 'stage' || g.category === 'memory').map((g) => ({
      title: g.caption,
      url: '/gallery/',
      type: g.category === 'stage' ? '舞台' : '回忆',
      text: `${g.date} ${g.label} ${g.tags.join(' ')}`,
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
