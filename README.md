# 2026 BNDS-SY Carnival · 校园狂欢节活动单

十一顺义学校 2026 年年度狂欢节（12.31）活动单网站，使用 HTML、TypeScript、CSS 与 Vite 构建。

- 在线访问：<https://bnds.sy1.top>

## 页面内容

- **首屏**：狂欢节日期、时间、地点与全员参加提示
- **开幕式**：8:00–8:30 流程（开场舞 / 实事求是 / 年级学生开场表演 / 全校一起跳 / 放彩带）
- **活动安排**：11 个活动卡片，支持按「演出舞台 / 游戏挑战 / 美食市集 / 艺术装扮」筛选
- **特别推荐**：十一顺义特别推荐榜单与星级

12 月 31 日当天访问时，正在进行的活动会自动点亮「进行中」徽章。全站图标均为手绘 SVG，无 emoji。

## 本地运行

```bash
pnpm install
pnpm dev
```

## 构建与部署

```bash
pnpm build
```

推送到 `main` 分支后，GitHub Actions（`.github/workflows/deploy.yml`）会自动构建并部署到 GitHub Pages，绑定自定义域名 `bnds.sy1.top`（见根目录 `CNAME`）。
