---
title: '你好，这是我的新博客'
description: '记录小站开张，以及后续如何用 Markdown 快速发布新文章与添加新作品。'
pubDate: 2026-12-30
tags: ['随笔', 'Astro']
---

欢迎来到我的个人小站。这里用来安放我的独立作品、技术笔记与日常折腾记录。

## 以后怎么发新文章？

本博客基于 **Astro + GitHub Actions** 自动部署，写新文章只需要 2 步：

1. 在 `src/content/posts/` 目录下新建一个 `.md` 文件（例如 `my-note.md`），顶部写上简单元信息：

```markdown
---
title: '文章标题'
description: '一句话简介'
pubDate: 2026-12-31
tags: ['笔记']
---

在这里开始写正文……
```

2. 提交并推送到 GitHub 的 `main` 分支，GitHub Actions 会在约 1 分钟内自动完成构建并更新到 `https://kiraqaq.github.io`。

## 以后怎么往作品集加新项目？

直接打开 `src/site.config.ts`，往 `PROJECTS` 数组里追加一条配置即可，首页的「精选作品」与「作品集」页面都会自动同步展示。
