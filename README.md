# CEGEP 申请指南 / Guide d'admission au cégep

https://daninmontreal.github.io/cegep-tools/

大蒙特利尔公立 CEGEP（法语+英语）申请平台：学校×专业、先修课、历年最后录取平均分（标注年份与出处，无官方数据的留空）、SRAM 申请时间线、开放日、.ics 日历导出（事件含链接）、平均分匹配。三语：中文 / EN / FR。朴素浅色风格。

## 结构

- `index.html` — 单页应用（学校专业 / 时间线 / 匹配 三个 tab，入学年份可选，默认最近一次秋季入学）
- `data.json` — 学校、专业、先修课、分数线、开放日数据。分数线只收官方公布的「最后录取平均分」，每条带 `scoreYear` + `scoreSource`
- `cegep-proxy/` — Cloudflare Worker 跨域代理源码（sram.qc.ca 与各校官网无 CORS 头）
- `push.py` — 推送到本仓库（Muse 用）

## 实时查询与代理部署

页面打开时经 cegep-proxy 实时查 SRAM 日期页；代理未部署或查询失败时自动用内置日期并标注。部署代理（Dawa 本人，用自己的 Cloudflare token）：

```bash
cd cegep-proxy
CLOUDFLARE_API_TOKEN=<你的token> npx wrangler deploy
```

部署后地址应为 https://cegep-proxy.daninmontreal.workers.dev/ 。

## 数据来源

- SRAM 申请日期：https://www.sram.qc.ca/fr/tout-sur-la-demande-admission/echeancier-dates-importantes/dec-regulier （2027 秋已公布；其他年份按相同月/日预计，页面标注）
- 分数线：各校官网/官方 PDF，逐条出处见 data.json 的 scoreSource（Gérald-Godin、Lionel-Groulx、Maisonneuve、Ahuntsic 等）
- 开放日：CSS des Patriotes 2026-2027 开放日历 + 各校官网
- 学校名单：Québec 政府 CEGEP 名单 + SRAM 成员名单（Dawson、Champlain Saint-Lambert 不走 SRAM，页面已标注）

进 CEGEP 看中学平均分（MGS）+ 先修课，不看 cote R（cote R 是 CEGEP 毕业进大学用的）。
