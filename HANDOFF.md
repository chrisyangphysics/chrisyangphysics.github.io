# Chris’s Utopia · 跨电脑交接

先读 [README](README.md) 的协作规则。以 [正式分支](https://github.com/chrisyangphysics/chrisyangphysics.github.io/tree/main) 和 [部署记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/deployments/github-pages) 核对上线版本。以下记录按时间追加，以最后一条为准。

## 2026-12-13 · 多学科首页第一版

- 目标分支为 `preview`，入口为 [home.html](https://github.com/chrisyangphysics/chrisyangphysics.github.io/blob/preview/home.html)。打开根目录默认看到的仍是核物理。查看 [首页最近提交](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/preview/home.html) 可核实交接版本。
- 已实现四个可旋转模型、自动轮播、暂停、拖动、学科菜单、双语搜索、中文辅助和深色模式。物理课程、练习、实验室及资料沿用现有页面。数学、化学和生物只提供模型体验。
- 已在 320、390、768、900、1366 像素宽度检查布局和菜单，测试了搜索、切换模型、自动播放、暂停及拖动。登录功能尚未实现，已预留首屏布局。
- 待负责人确认首页方向。后续切换正式入口前，先安排现有核物理页面的去向，保留旧书签、章节锚点和练习链接。检查课程页返回主页、下载、统计和隐私链接。单纯合并 `home.html` 不会改变默认首页。

## 在另一台电脑查看

在新的空工作位置克隆预览分支。已有开发目录时先检查状态，避免覆盖未提交的工作。

```sh
git clone --branch preview https://github.com/chrisyangphysics/chrisyangphysics.github.io.git utopia-review
cd utopia-review
git log -1 --oneline -- home.html
python3 -m http.server 8000 --bind 127.0.0.1
```

浏览器打开 [本地首页](http://127.0.0.1:8000/home.html)。也可在完整的项目目录双击 `index.html` 预览。GitHub 分支页面只展示源码。

## 下一次交接

在对应分支按任务追加记录，注明日期、分支与提交、涉及文件、验证结果、已知问题、下一步及上线状态。多个任务同时进行时由整合者汇总。发布完成后同步更新本页和 README 的状态说明。

## 2026-12-13 · 五学科动态模型

- 基于 `preview` 的 `9ac1d2d`，本地任务分支 `task/subject-motion`，改动限于 `home.html` 和 `HANDOFF.md`。整合提交可从 [首页提交记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/preview/home.html) 核对。未发布到正式站。
- 三叶结用逐像素深度判断遮挡。原子的三条示意轨道分布在不同平面。氯化钠晶格替代甲烷。DNA 绕长轴旋转。新增经济学供需图，需求线平移时均衡点与坐标虚线同步更新。为保持坐标可读，供需图可转动的角度有限。
- 五张卡片和学科菜单均切换到对应模型。物理课程从首屏 Physics courses 进入。其余学科目前仅有互动模型。
- Chrome 中检查了 320、390、768、900、1366 像素宽度，五个模型各抽查 32 个姿态的画布边界。已测试搜索、手动切换、轮播、暂停、拖动、方向键、双语和深色模式。下一步可用手机真机检查性能，等待负责人审阅。上线前仍需处理原核物理入口。

## 2026-12-13 · 经济学金币雨

- 基于 `preview` 的 `598b186`，本地任务分支 `task/coin-cloud`。仅修改 `home.html` 和 `HANDOFF.md`，提交号可查 [预览首页历史](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/preview/home.html)。未上线。
- 经济学首页模型换成原创金币雨场景。小云和星形纹样金币使用三维网格，背景绘制昼夜远山与天空。支持自由旋转、暂停和减少动态效果。菜单、卡片、双语搜索同步更新。其余学科模型保留。
- Chrome 检查了 320 至 1366 像素五种布局，抽查各模型 32 个姿态的画布边界，并验证搜索、卡片切换、拖动、方向键、轮播、暂停、主题和语言。尚未真机测试。待审阅首页方向。

## 2026-12-13 · 化学：分子极性与分子间作用力（第一批）

- 分支 `claude/project-thread-n3qdxm`，从 `origin/preview` 开出，待整合者合入 `preview`。未上线。
- 新文件：`chemistry.html`、`chemistry.css`、`chemistry.js`（纯 canvas 自绘 3D，无外部库）。`home.html` 只加了两处入口：Subjects 菜单里的 Chemistry 链接、搜索列表里的一条。
- 模块 01 分子形状与极性：10 个分子（Cl₂、HCl、CO₂、H₂O、NH₃、BF₃、CH₄、CCl₄、CHCl₃、SF₆），可旋转缩放，开关键偶极、分子偶极、δ±、孤对电子、电负性数值；右侧显示形状、键角、电子对、Δχ 表和鲍林电负性标尺。偶极由鲍林电负性差矢量相加算出。
- 模块 02 三类 IMF：6 组对比（Cl₂/Br₂ 电子数；正戊烷/新戊烷 接触点；F₂/HCl、丁烷/丙酮 pd–pd；H₂O/H₂S、乙醇/甲醚 氢键）。微观视图（球棍/比例模型，id–id 瞬时偶极闪动、pd–pd、氢键、H···H 接触点）和宏观视图（64 粒子盒子，按温度滑块显示固/液/气），附熔沸点、状态、原因和答题模板。
- 验证：本地 1366 与 390 宽度、深色模式、中英切换、全部分子和对比组点击、宏观降温至固体，无控制台错误。手机上缩放用 +/− 按钮（页面竖向滚动优先）。
- 第二批（同一页面，新增 `chemistry-more.js`）：03 族趋势（第 17 族 F₂→At₂ 熔沸点，At₂ 为预测值；14–17 族氢化物熔/沸点折线图，标出 H₂O“无氢键时的预期值”，点任一点打开该物质的微观模型和 25 °C 宏观状态，附数据表）；04 水与氢键（冰的四面体氢键网络、液态水氢键动态断裂并实时计数、冰浮在水面的宏观模型、密度/体积/氢键数对比；粘度落球、挥发性蒸发、溶解性分层三个小动画）。原“总结”改为 05。图表配色已用 dataviz 校验脚本通过浅色和深色检查，四个系列另有形状区分并直接标注。
- 验证：1366 与 390 宽度、深色模式、熔点/沸点切换、两组数据、微观/宏观切换，无控制台错误。熔点图上 NH₃ 和 HF 的点几乎重合，鼠标只能点到上层那个，可用键盘 Tab 或切到沸点图选。
- 还可做（未做）：极性分子在电场中转向、自己搭分子（VSEPR）、每节后的 CIE 选择题。

## 2026-12-14 · Chris’s Utopia 首次整合发布

- 整合 `preview` 的金币雨版本 `c09811e` 和 [化学 PR #1](https://github.com/chrisyangphysics/chrisyangphysics.github.io/pull/1) 的 `424c405`。发布目标为 `main`，查看 [本次首页提交历史](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/main/index.html)。
- 首页现为 `index.html`。旧 `home.html` 兼容预览书签。核物理、练习与知识卡片迁至 `nuclear.html`。旧物理链接按原锚点跳转。物理与化学可从首页独立进入。首页课程、模型、搜索和导航在同一文件，改动前协调。
- 化学极性、分子间作用力、族趋势、氢键与总结已接入。保留化学图表部分数据点重叠的已知限制，可通过键盘选择。其他三科尚无课程。登录未实现。
- 验证覆盖五种首页宽度、化学目录与关键词搜索、17 个旧书签、物理课程与资料链接、主题和双语。发布验收从根网址进入，检查化学、核物理、练习和资料，确认 Pages 已完成部署。

## 2026-12-14 · 化学交互课第二版（预览）

- 由 `main` 的 `11d7e3d` 开始，任务分支 [task/chemistry-studio](https://github.com/chrisyangphysics/chrisyangphysics.github.io/tree/task/chemistry-studio)。整合到 `preview` 供试讲，正式站仍由 `main` 发布。未改首页、物理、统计或部署配置。
- 入口为 `chemistry.html`，保留 `#shape`、`#imf`、`#trends`、`#water`、`#summary` 五个锚点。模型和数据在 `chemistry.js` / `chemistry-more.js`，页面交互在 `chemistry-studio.js`，样式在 `chemistry.css`。保持脚本加载顺序。中英和主题设置沿用全站偏好。自测作答只存于本页内存。
- 试讲可从 H₂O 的 104.5° 拉到 180°，再切 CO₂ 检查电场中的取向。对比正戊烷和新戊烷的接触点，切换粒子运动后升温。选水与硫化氢或乙醇与甲醚，拉开下方氢键特写中的两分子。族趋势按物质选列，四族对照表可直达单独曲线。冰与水、落球、蒸气压、混合、表面张力配有双语模型和 8 题自测。
- 教学边界见页尾。假设键角、键偶极估算、刚性分子的简化电场定向、特定摆放下的接触点、氢键几何计数和动画时间只用于定性讲解。砹单质的数据标为估测，未假定其为 At₂。页尾附大纲和资料来源。
- 验证覆盖 Chrome 320–1920 像素宽度、5 个锚点、10 个分子、6 组对照、5 组图表、物性演示和自测，检查了深色、中英、键盘、离线预览。后续正式发布时复核 `main...preview` 差异和课程链接。

## 2026-12-14 · 首页学科插画与星星册

- 从 `main` 的 `6ffe20f` 开始，任务分支 `task/subject-postcards`。改动集中在 `index.html#subjects`。整合时一并带上 `subject-art.js`，其中包含五幅 SVG 插画和明信片。物理、化学的课程目录及各科原模型入口保留。
- 星星可展开双语知识卡。当前浏览器以 `subjects.stars.v1` 保存已发现的学科编号。五颗集齐后星星册可导出 1800 × 900 PNG，无需登录。
- Chrome 检查覆盖 320–1920 像素布局、模拟触屏、键盘、模型切换、课程锚点、搜索、深色、双语、减少动画、收集进度和图片导出。[正式站学科入口](https://chrisyangphysics.github.io/#subjects) 可用于发布后复核。

## 2026-12-14 · 学科目录、明信片册和荔枝

- 本次从 `main` 的 `e6cbde6` 开始，任务分支 `task/utopia-study-hub`。通过 `preview` 整合。请以 GitHub Pages 部署记录核对已上线版本。
- 首页、五科插画和明信片中的荔枝使用 `subject-art.js` 共享绘制。独立页面 [认识荔枝](https://chrisyangphysics.github.io/lychee.html) 里有摸头和追纸飞机的动作，选择绘本原画才会请求 PNG。不要把宠物原始参考照片和视频加入仓库。
- Chrome 已检查手机和桌面布局、触屏、明暗主题、双语、课程链接、目录与搜索、明信片重复款和跨日限制。绘本下载用 HTTP 测试，直接双击 HTML 时浏览器可能打开图片。
- 首页右侧为可暂停的立体书插画。五张卡片与菜单分别跳到 `#mathematics`、`#physics`、`#chemistry`、`#biology`、`#economics`，共用页面下方目录。旧物理锚点仍可跳转。搜索和练习在本机处理。
- 五科各有一款封面和三款新图。学生可直接下载，每次从全科四张独立随机抽取，重复款也消耗当天机会。浏览器本地日期零点刷新次数。收藏册可随时查看已领取的图。原有星星册纪念卡单独开放，不要求集星。
- 每科仅在浏览器的 `utopia.postcards.v1.<学科英文小写>` 保存最近领取日期、最近款式编号和四款累计数量。浏览器禁止存储时仅保留当前页面记录。没有账号或跨设备限制。触发下载后无法得知用户是否取消了系统保存操作。

## 2026-12-14 · 首页课程体系导航

- 基于 `task/utopia-study-hub` 的 `c30252e` 在本地预览。未推送，未发布。原课程页面继续使用各自的章节导航。
- `index.html` 加载 `course-nav.css` 和 `course-nav.js`。`study-hub.js` 统一处理阶段归属、目录、旧链接和搜索。阶段链接示例有 `#physics-ig`、`#physics-a2-practice` 和 `#chemistry-hl`。按阶段切换学科会保留阶段，插画仍然打开学科总览。
- 在 `study-hub.js` 中用 register 指定课程所属学科和阶段。在 `course-nav.js` 中维护快捷入口、拓展资源及外部课程简介。AS 物理暂用拓展演示，IB 暂无独立站内课程。IB 数学 AA 和 AI 简介采用截至 2028 年考试的版本，后续需按考季复核。
- 本地 Chrome 已查 25 个阶段入口和 26 种窗口宽度，复测模拟触屏、键盘、搜索、刷新返回、明暗、中英、旧下载书签及五科原有活动。

## 2026-12-14 · 五科统一概览，独立实验室

- 开发分支 `task/subject-labs`。从 `main` 的 `5850501` 开始，本次完成本地预览。正式站以 GitHub Pages 部署记录为准。
- 五科共用资料下载、视频、实验室入口。资料和视频允许按学科、体系及阶段筛选。视频暂未发布。旧课程页保留章节菜单，使用共用顶栏。原有章节、练习与复习的直接地址继续可访问。
- `#labs` 汇总已有的 5 个模型、13 个物理互动项目和 4 个化学互动项目。只按学科和专题浏览。回链使用 `index.html#labs-physics`、`index.html#labs-chemistry`。新增内容先核实负责人提供的材料和范围。
- Chrome 本地检查覆盖五科的 25 组阶段、视频和资料筛选、模型弹窗、专题链接、回退、触屏、明暗模式和中英文。逐一测试 9 份 PDF 和 ZIP 下载。未增加上传或登录后台。

## 2026-12-15 · 物理实验室新增物态变化

- 在五科统一预览版 `f1dedae` 上开发，仅增加一个热物理实验。入口为 `index.html#labs-physics` 下的 Phase changes，直接地址 `phase.html`。本次为本地版本，未合入正式站。
- `phase-model.js` 以 kg、°C、kJ 为单位计算常压水的五段热量。初始冰态为累计热量零点。热力学第一定律使用外界对系统做功为正的约定，模型的 work 表示系统对外做功，界面取反。粒子画面仅作示意，不用分子或虚线的数量推算物性。
- 默认 100 g 冰从 −20 °C 到 25 °C 的水应显示 4.2 + 33.4 + 10.5 = 48.1 kJ。100 °C 汽化吸热 226 kJ，对外做功约 16.93 kJ。复测时检查反向液化、两点测量、分段暂停、曲线拖动、双语、触屏及减少动画。

## 2026-12-15 · 氯化钠晶格与脆性

- 从 `daa28a2` 开始，分支 `task/nacl-brittleness`。化学实验室的原模型可从 [NaCl lattice](https://chrisyangphysics.github.io/#labs-chemistry-nacl) 直接打开。`index.html` 负责共用弹窗和播放循环，`study-hub.js` 负责路由和搜索，`nacl.js`、`nacl.css` 只负责晶格演示。
- 三维晶格标注一颗 Na⁺ 和一颗 Cl⁻。演示转到前层，两半各错开半个格距，再显示同号离子相斥与裂开。球的大小、连线和位移均为教学示意。
- 本地 Chrome 检查了 24 种视窗、触屏模拟、完整播放和回看、键盘、语言与主题切换、减少动态效果，以及五科模型切换。复测时通过「脆性」搜索或使用直达链接，确认退出回到化学实验室。

## 2026-12-17 · 化学实验室新增成键与结构

- 基于 `main` 的 `7965e71`，在 `task/bonding-lab` 上开发，按负责人要求直接发布到正式站。可查 [发布提交](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/main/bonding.html) 与 [化学实验室](https://chrisyangphysics.github.io/#labs-chemistry)。原讲义未上传。
- `bonding.html` 与 `bonding.css` 共用布局，`bonding.js` 管理七个直达链接、离子键、导电、命名与金属键。其余模块在 `bond-pairs.js`、`bond-networks.js`、`bond-shapes.js`。对应锚点依次为 `#ionic`、`#current`、`#naming`、`#metal`、`#pairs`、`#networks`、`#shapes`。主页 `index.html` 更新 `study-hub.js` 的缓存版本和目录搜索。`site-stats.js` 沿用现有页面访问统计，不记录作答。
- 本地 Chrome 检查 320、390、768、900、1280 像素宽度下的七个页面、控件、双语、主题、重置及目录链接。建议后续用手机真机复测三维拖动。动画和粒子模型为教学示意，复测时可用 Al₂O₃ 核对电子转移，用 CuO 和 Cu₂O 核对命名。

## 2026-12-17 · 化学教师反馈与实验切换

- 从正式版 `c28a2a5` 开始，分支 `task/chemistry-teacher-review`，目标为 `main`。核对 [正式站](https://chrisyangphysics.github.io/#labs-chemistry) 与 [发布记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/main/chem-lab-nav.js)。
- `chem-lab-nav.js` 和同名样式为化学页提供「切换实验」面板，`motion.js` 在无章节目录时跳过原菜单。物理章节不变。修改实验入口时同步维护 `study-hub.js`、`chem-lab-nav.js` 和受限的统计路由。
- `bonding.html#ionic` 的五例可切换最外层与全层。进入 `#ionic-practice` 按离子绘制、逐项批改，演示与练习之间切换保留当前作图。导电、金属键支持正接、反接和断电，速度及边界为示意。共享电子对垂直于键轴。共价结构分为巨型共价晶格和简单分子，石墨可切换电压。
- `naming.html` 用 C1 作为课题标签，参考 Cambridge 9701 和 0620，涵盖 50 个离子、48 个离子化合物和 31 个分子。练习数据只在页面内存中，刷新后清空。无学生答案、分数或截图上传。
- 本地 Chrome 验收宽度为 320、390、768、900 和 1280 像素，覆盖新旧化学实验导航、主题与语言、画图正误判分、命名双向输入与错题复习、电场切换、分子与晶格显示。后续可用手机真机复测触控。

## 2026-12-20 · 发布 F「游线」标志

- 负责人已确认上线。基于正式分支 `076fd94` 整合本地设计 `3b6dba7`，保留最新 PDF 预览与统计。此次已包含标志，无需再次合入旧分支。查看[发布记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/main/utopia.svg)。
- 四个独立页头和八个课程、实验入口共用 `utopia.svg` 与 `brand.css`，十三个非跳转页使用 `favicon.svg`。手机首页将品牌与工具区分列。
- 校验了导航模板、资源引用、页面链接、图标尺寸和手机宽度计算。后续可在手机上复查主题切换与点击返回。

## 2026-12-20 · AS 物理波动光学实验

- 从 `main` 的 `1561608` 开始，工作分支为 `task/waves-optics`，发布目标为 `main`。可在[发布记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/main/waves.html)核对版本，再打开[光强](https://chrisyangphysics.github.io/waves.html#intensity)和[偏振](https://chrisyangphysics.github.io/waves.html#polarisation)。
- `waves.html`、`waves.css` 与 `waves.js` 提供实验切换、读数与记录本。`waves-model.js` 计算强度，`waves-beam.js`、`waves-polar.js` 绘制装置，`waves-plot.js` 绘制实时曲线。物理实验目录与搜索由 `index.html` 和 `study-hub.js` 提供，`motion.js` 沿用无章节的实验页头。`site-stats.js` 仅沿用现有页面统计。实验记录保存在当前页面，可导出 CSV，刷新即清空。
- 对照 [Cambridge 9702 第 7.1、7.5 节](https://www.cambridgeinternational.org/Images/664565-2025-2027-syllabus.pdf#page=20)。点光源距离效应为拓展。偏振使用已知偏振方向的入射光与理想偏振片。竖直入射 100 W m⁻² 通过 0°、90° 两片后为零，在中间插入 45° 后应为 25 W m⁻²。
- 8 组模型测试通过。本地 Chrome 检查了 320、390、768、900、1024、1280 像素宽度下的排版、实验切换、读数、复位、主题与语言、投影方向、完全消光、记录与撤销、CSV 内容和目录链接。可在手机真机继续复测触摸拖动及保存文件。

## 2026-12-24 · Wave Studio 波动实验室

- 基于 `main` 的 `b88e9ab`，本地分支为 `task/wave-studio`，发布目标为 `main`。见[版本记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/main/studio.html)和[波动实验室](https://chrisyangphysics.github.io/studio.html)。目录在[物理 Lab](https://chrisyangphysics.github.io/#labs-physics)，可搜索 Wave Studio。原有光强和偏振页面保留，并增加返回新实验的链接。
- `studio.html`、`studio.css` 和 `studio.js` 负责六组实验的切换、操作、图表与记录。复用 `motion.js` 导航和 `waves.css`。计算见 `studio-model.js`。行波与驻波、水波槽与单缝衍射、双缝干涉和多普勒效应分别见 `studio-string.js`、`studio-water.js`、`studio-young.js`、`studio-doppler.js`。目录与搜索入口由 `index.html` 和 `study-hub.js` 提供。原有页面统计仅增加六个固定路由，记录和挑战作答不上传。跨实验记录保留到本页刷新或关闭，可先导出 CSV。
- 参考 [IGCSE 0625 第 3.1 节](https://www.cambridgeinternational.org/Images/697209-2026-2028-syllabus.pdf#page=22)与 [AS 9702 第 7、8 章](https://www.cambridgeinternational.org/Images/664565-2025-2027-syllabus.pdf#page=20)。衍射画面用来比较波前形状。杨氏双缝采用小角近似，忽略单缝包络。默认参数下把探针从中心上移 1.1 mm 至暗纹，遮住第二缝后相对光强从 0% 变为 25%。多普勒实验以相同的 10 ms 声压波形对比频率，无音频。
- 本地通过 8 组数值模型测试。Chrome 在 320、390、768、900、1024、1280 像素宽度检查布局，连同切换、极值、演示与退出、挑战判分、记录、撤销、CSV、双语搜索与光学链接共 743 项检查通过。手机使用窄屏模拟，尚未手持真机测试触摸操作及下载。

## 2026-12-24 · 临界角与全反射

- 从 `main` 的 `3273c55` 开始，本地分支为 `task/critical-angle`，目标为 `main`。[实验入口](https://chrisyangphysics.github.io/studio.html#critical)和[版本记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/main/studio-critical.js)可供核对。参考 [IGCSE 0625 第 3.2.2 节](https://www.cambridgeinternational.org/Images/697209-2026-2028-syllabus.pdf#page=24)。
- Wave Studio 新增第七组实验。`studio-critical.js` 绘制光路和量角器，`studio-model.js` 按两侧折射率计算折射、临界状态及全反射。`studio.html`、`studio.js`、`studio.css` 负责预设、交换、精确对准临界角、图表、挑战、记录、CSV 和七组实验的按钮对比度。`study-hub.js` 和 `index.html` 增加目录及搜索入口，`site-stats.js` 仅登记固定路由。
- 玻璃到空气采用 1.50 和 1.00。入射角设为 41.8° 时还未达到临界角，点击“对准临界角”让折射角恰好为 90°，调至 41.9° 后发生全反射。反向入射时临界角显示为空。光束亮度仅作示意。
- 13 组模型测试和 992 项 Chrome 检查通过。包括 11,325 组由高到低的折射率组合、六档屏幕宽度、临界点两侧、反向、等折射率、深浅主题、记录与 CSV。另在 Chrome 桌面演示模式下实测拖动激光器。窄屏通过浏览器模拟。

## 2026-12-24 · 物理实验按阶段和主题筛选

- 分支 `task/physics-lab-filters`，从 `main` 的 `c5383b8` 开始。核对[物理实验室](https://chrisyangphysics.github.io/#labs-physics)和[更新记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/main/study-hub.js)。沿用首页的实验室区域和原实验链接。
- `study-hub.js`、`study-hub.css`、`index.html` 为物理增加 IG、AS、A2 筛选和六个主题，阶段页、资料和视频入口带入物理阶段。原子模型列入核物理。点击筛选会更新地址，例如 `#labs-physics-ig` 和 `#labs-physics-as-optics`。`site-stats.js` 将这些筛选地址合并到原物理实验室路径，不上传搜索内容。
- 按实验适用范围对照 [IGCSE Physics 0625](https://www.cambridgeinternational.org/Images/697209-2026-2028-syllabus.pdf) 和 [AS & A Level Physics 9702](https://www.cambridgeinternational.org/Images/664565-2025-2027-syllabus.pdf)。行波、单缝衍射和原子模型可用于 IG 与 AS。物态变化、随机衰变与半衰期可用于 IG 与 A2。电荷流动使用 RC 充放电模型，归入 A2。23 个实验及 1 个模型去重后共 24 项。
- 本地 Chrome 模拟 320 至 1440 像素的 11 种宽度，检查四个阶段选项、双语、明暗模式、筛选组合、搜索、刷新、回退、模型弹窗、23 个实验和 3 个专题入口。手机尚未真机测试。

## 2026-12-27 · 管理员资料排序

- task/material-sort 基于 c5383b8。操作见 LIBRARY.md。下载页按学科和阶段排列，管理员保存后学生刷新生效。搜索和统计排名保持原逻辑。
- library-api.js 在现有 chapter 末尾编码可选的 ⟦cu:1⟧ 等序号，读取时去除。含标记超过 60 字符会在写入前提示。后台编辑保留同组序号，跨组移动清除。维护其他客户端时注意保留标记。
- 沿用现有管理员接口及版本检查，逐条更新，非原子操作。中断时刷新核对并重新排序。无需部署数据库或修改权限。一次性测试库验证了默认排序、取消、保存、分组、学生视图、口令与次数。

## 2026-12-28 · IG 物理实验与 AS Paper 3 试用

- 本地分支 `task/ig-physics-practicals`，`0f6e310` 保留目录筛选 `9e4859c` 并合入正式分支 `a733fef` 的资料排序和 PDF 预览。实验实现 `2f95a35`。本地试教，未推送或上线。
- [物理 Lab](index.html#labs-physics) 先按力、热、光、电、磁等八类浏览。之前的 IG、AS、A2 和组合链接继续可用。共 32 项（含一个模型），IG 15 项。目录和路由见 `study-hub.js`、`study-hub.css`、`index.html`，新实验页以 `motion.js` 的 physics-lab 模式复用导航，`site-stats.js` 只增加固定路由。
- [六项 IG 实验](bench.html)、[单摆](practical.html#pendulum)和[电阻丝](practical.html#resistance)为本地 SVG 与 JS。器材、模型假设、手动与自动计时、CSV 和报告说明见 [PHYSICS-LABS.md](PHYSICS-LABS.md)。Q1 的图轴和描点由系统提供，Q2 文字题自评，数据仅留本页。未接入第三方仿真。
- `node --test tools/physics-practicals.test.mjs` 8 组通过。Chrome 已核对目录、双语、深色、不同实验独立记录、撤销、复位、导出、放大、P3 输入与反馈、手动和快速计时。IG 模拟 320、375、768、1366 px，P3 追加 900、1024 px。下一步可用手机真机复核触控和下载，按课堂反馈决定发布范围。

## 2026-12-28 · 课堂电路、光路与画布底色

- 本地分支 `task/classroom-circuit-lab` 从 `c6918a5` 继续，功能提交 `c11941b`。未推送或发布。物理目录共 35 个入口，IG 18、AS 16、A2 17，同一项可跨阶段。精确搜索「力学」或「磁学」按主题匹配。
- [直流工作台](circuits.html) 为本站 SVG 加直流稳态求解器。20 种器材及接点、8 张可编辑图、基尔霍夫节点与回路、投影、试卷图及 SVG、JSON 导出。图纸以 `utopia.circuit.v1` 保存在本机。器材模型假设与课堂操作见 [PHYSICS-LABS.md](PHYSICS-LABS.md)。
- [CircuitJS](circuits.html#circuitjs) 和 [Ray Optics](ray-lab.html) 跨域联网加载，各自管理文件。课堂前建议在实际校园网络上试开。Falstad 默认开启欧标电阻，部分符号与本站仍不同。本站直流、六个 IG 和两项 P3 共用 `lab-background.js` 选择深蓝、黑或白，写入 `utopia.lab.background`。这项偏好与网站主题独立。
- `node --test tools/*.test.mjs` 27 组通过。Chrome 实测从空白接线、改参、断路、短路、撤销、文件往返、投影、切换底色、在线载入与菜单。直流页 320 至 1536 px，触摸用浏览器模拟。第三方编辑器和手机真机的持续可用性需在授课环境复核。

## 2026-12-28 · 交流电源和 CRO

- 本地分支 `task/classroom-circuit-lab` 继续提交 `10b5e78`。未推送或发布。物理实验目录共 36 项，新增[交流电与双通道示波器](circuits.html#ac)。本轮继续二维基础实验。已有直流图可接着用，点电源可切换交直流，不改变接线。
- 24 种器材及接点、12 张示例。交流电源、CRO、电容、电感与四张新图在 `board-parts.js`。求解与读数在 `board-solver.js`、`board-signals.js`，示波器在 `board-scope.js` 和同名 CSS。交流电表按总有效值，箭头及 KCL/KVL 取同一瞬时值。正弦稳态共用单一频率，电阻负载整流按周期采样，整流滤波、暂态另用 CircuitJS。CRO 按理想隔离输入，时基、量程与光标暂留本页。详见 [试教指南](PHYSICS-LABS.md)。
- `node --test tools/*.test.mjs` 共 34 项通过。Chrome 验证从直流旧图换交流源、CRO 探头接线、时基、量程、光标数格、隐藏读数、慢放、文件往返、双语、投影、320 至 1440 px 视口。手机使用模拟触控。

## 2026-12-28 · 放大调参与整流桥

- 本地分支 `task/classroom-circuit-lab` 提交 `c38387e`，未推送或发布。六个 IG 和两个 P3 项目放大后可调参、记录、切换底色，关闭时复用原来的控件。放大画布、投影和放大 CRO 都可直接选元件调参。
- 电路工作台现有 13 张可编辑示例。[半波](circuits.html#halfwave)和[全波桥式](circuits.html#fullwave)均可从空白图搭建。CRO 以实际采样波形判断两个半周是否重复。直达示例在首次改图前保留本机草稿，改图后可撤销。同一张图撤销接线时保留有效的通道选择。电阻负载、二极管近似模型和课堂操作见[试教指南](PHYSICS-LABS.md)。
- `node --test tools/*.test.mjs` 通过 35 项。Chrome 从空白图接线、改频、断开 D4、撤销和重做，50 Hz 输入依次测得 50 Hz 半波、100 Hz 全波、50 Hz 单支路。另测本机草稿、文件打开、双语、投影、放大记录、320 至 1440 px 视口及模拟触控，尚未用手机真机验证。

## 2026-12-28 · 物理实验与练习分开

- 本地分支 `task/classroom-circuit-lab` 提交 `99ebdae`，未推送或发布。负责人要求实验只做实验，以后不要主动出题、核对答案、判分或设置通关要求。原有记录中提到的 Q1、Q2、固定组数、验证容差和作答流程均已取消。
- [测量实验](practical.html#pendulum)支持手动秒表、自由选择计时周期数、相同长度重复测量、绘制 T²–L 和 R–L 图像，保留 CSV 与 TXT 导出。IG 页面为装置说明，波动实验已去掉挑战区。电容、核物理和量子物理与课程共用页面，从实验目录进入会带 `?view=lab`。独立课程仍有原来的练习。操作见[实验指南](PHYSICS-LABS.md)。
- 35 项程序测试通过。Chrome 检查了物理目录中本站的实验链接和独立课程入口，并验证测量、重复记录、放大、图表及导出。触控为浏览器模拟。外部编辑器未改动。

## 物理实验室 · 正式发布交接

- 负责人已确认将实验室版本 `ff6a83a` 发布到正式站。基于 `a733fef`，本次包含物理目录、交直流电路与 CRO、光路、IG 与测量实验，以及实验和课程练习分开显示。此前各阶段的未发布说明仅代表当时的状态。
- 发布前 35 项程序测试通过。以 [Pages 部署记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/deployments/github-pages) 和[正式站物理目录](https://chrisyangphysics.github.io/index.html#labs-physics)核实部署结果。

## 2026-12-29 · 竞赛中心与 IB 试卷

- 竞赛中心 `task/competition-hub` 的 `3ac6c31` 已发布。[部署记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/actions/runs/52418007982) 和正式站已核对。首页、下载区、全站搜索均可进入，旧赛事试卷链接保持有效。
- [日历](https://chrisyangphysics.github.io/competitions.html) 与[分数线](https://chrisyangphysics.github.io/competitions.html?view=marks) 涵盖 4 科 17 项，含轮次。分数线、排名数据和赛历为人工核实的快照，地区与来源保留在 `competition-guide.js`、`competition-marks.js` 中。请根据主办方新公告更新。
- IB 目录 `task/ib-papers` 的 `9aee476` 与本次记录一起按日常流程发布到 `main`。[试卷页](https://chrisyangphysics.github.io/ib-papers.html) 在下载区、学科页及站内搜索有入口。只列官网已核实链接，2025 年 5 月考季以外的卷、数学 AA HL 第三卷评分标准待核实。部分浏览器会要求通过 IBO 的访问验证。
- 85 项程序测试通过。Chrome 检查了双语、深色模式、筛选与分享地址、同年真题、日历文件导出和手机布局。小程序本地原型已同步编译，未真机验证或发布。最终发布状态以 [Pages 记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/deployments/github-pages) 为准。
- [IB 目录部署](https://github.com/chrisyangphysics/chrisyangphysics.github.io/actions/runs/52420027007) 已成功，线上核对了 12 组课程与级别、68 个文件入口、搜索、CIE 分卷和竞赛导航。竞赛日历后续补充按赛区导出开考、截止时刻的功能。加拿大 CCC 公告在 12 月使用 EDT / HAE，按公告偏移量保留。只有开考时间的场次不填结束时间。86 项程序测试和竞赛页 364 组布局检查通过。

## 2026-12-29 数学竞赛与 CIE 试卷来源

- [数学竞赛](https://chrisyangphysics.github.io/competitions.html?event=AMC10) 增加 AMC 8 / 10 / 12、AIME、JMC、IMC、SMC、BMO 1 / 2 的赛历、分数线和试卷入口。数学目录共收录 814 个 PDF 链接，按考试实际发生年份分类，保留 2021 年 AMC 两季和 AIME 的两种报名渠道。奖项、晋级线、指数与按成绩表统计的最低获奖分按来源分别标注。
- 美国数学资料来自 [LIVE](https://live.poshenloh.com/past-contests)，英国数学资料来自 UKMT 与 BMOS。维护 math-archives.js、math-marks.js 时请逐份核实新卷和答案，单独核对考季、奖项规则与年份。
- cie-sources.js 按具体文件选用已核验的替代来源，原有来源仍可访问。第一批含 2,548 个链接，主要覆盖 2026 年及 2002–2012 年的旧卷。没有修改或重新托管 PDF，未核实的文件保留原路径。
- 首批在本地通过 89 项程序测试，Chrome 核对了 780 次页面布局、数学竞赛检索与日历，以及全部 2,548 个替代地址。任务分支 task/physics-papers。小程序暂缓。

## 2026-12-29 中国大陆考区 A Level 分数线

- 数学竞赛及 CIE 替代来源提交 e3191ce 已通过 [Pages 部署](https://github.com/chrisyangphysics/chrisyangphysics.github.io/actions/runs/52480138100)，手机端线上复核 AMC 10 春秋卷、分数线、赛历与 9702 的主备地址。
- [分数线页](https://chrisyangphysics.github.io/grade-boundaries.html) 按考试局、学科、考季和等级分享筛选状态，绘图与表格共用 grade-data.js 中的 130 份来源、2,154 行数据。CIE 2025 年 6 月起按大陆专用卷号，旧考季按当时对应的卷号组合。A2 合分包含带入的 AS，末位代码不能作试卷下载。2025 年 11 月 9700 含 37 的全考组合原表未列，保留缺口。Edexcel 和 OxfordAQA 按单元原始分显示，a* 或 A* 为换算点。
- 更新 grade-data.js 时加对应原表，核实封面、科目、考季、组合和满分。执行 node tools/grade-links.mjs 重新生成存在真题的组合，再执行 node --test tools/grade-boundaries.test.mjs。本次本地通过 93 项测试及中英文、深浅色 156 次布局检查。

## 2026-12-29 五科真题与分数线互跳

- 分数线提交 fbdd203 已通过 [Pages 部署](https://github.com/chrisyangphysics/chrisyangphysics.github.io/actions/runs/52483355842)。正式站已验证考季、等级、折线图、AS 带入与试卷互跳。
- 资料下载增加 Edexcel、AQA 两个入口，国际与英国课程独立。Edexcel 共 1,467 份历年真题，OxfordAQA 和英国 AQA 共 772 份历年真题及 36 份样卷，均配有评分标准。两库收录至 2025 年，不保证每门课程各考季齐全。OxfordAQA 国际 GCSE 经济 9214 现有两份公开样卷。目录按考试局分别加载，仅发布已核对的公开链接。
- CIE 数学 0580、9709 从 2020 年 3 月到 2026 年 6 月共 448 份试题，均配有评分标准。0580_s21_ms_33.pdf 原件页眉标为 31，核对各题内容后确认对应 33 卷。0580_s26_ms_41.pdf 使用单独的 Dynamic Papers 地址。
- 本次通过 101 项自动化测试，检查两家考试局 228 个布局、分数线 156 个布局、竞赛与 CIE 780 个布局、IB 与首页 474 个布局。另核对站内搜索 WPH14/01A 和 CH03、样卷切换、分数线与对应卷别的往返。具体更新命令见 README.md。

## 2026-12-29 补全 2019–2025 年分数线对应试卷

- f29c4e2 已通过 [Pages 部署](https://github.com/chrisyangphysics/chrisyangphysics.github.io/actions/runs/52487410965)，在正式站检查了手机下载、卷号搜索、样卷、分数线和数学竞赛入口。中英文、深浅色布局在本地检查。
- 补入 CIE 9708 2024 年 6 月 12 卷及评分标准，使用单卷来源。新增 42 份 Edexcel 数学和生物真题及对应答案。Edexcel 共 1,509 份历年真题，AQA 系列共 772 份历年真题和 36 份样卷，均配有答案。两库还收录 1,620 个考官报告链接及 176 个附页链接。
- 2019–2025 年已收录的 1,645 行大陆分数线都有对应试题。回归测试按科目、考季、单元及组合校验。2017–2018 年 OxfordAQA 仍有 12 行缺少对应真题，2026 年 Edexcel 和 OxfordAQA 暂仅收录分数线。没有试题时仍可查看分数线原表。现有 102 项测试通过。

## 2026-12-29 英国 G5 本科加试与专业对照

- 在 `task/physics-papers` 补充 [竞赛中心的 G5 加试](https://chrisyangphysics.github.io/competitions.html?view=g5)。首页下载区的竞赛入口和站内搜索均已接入。专业对照支持 42 个方向和五校速览，切换到练习或加试日历时保留专业。2027 入学资料按学校、课程、学院及录取条件区分，具体招生页优先。
- G5 专区有 12 项现行考试、选考方案与院系评估及 6 种旧制试卷。核验 338 个 PDF 或 ZIP 资料链接，未托管试卷。18 个 Pearson VUE 机考入口和 LNAT 线上样题可能要求浏览器验证，未自动完成机考。日期及成绩数据需按申请季复核，未公布的考期保留院校通知。
- 本地通过 111 项自动化测试，另检查 928 组 G5 中英文深浅色布局、专业和 UCAS 检索、校内加试、申请批次、日历导出及原有下载页。运行方法与更新位置见 [README](README.md)。

## 2026-12-29 心理学

- 新增 [心理学概览](https://chrisyangphysics.github.io/#psychology)、[下载](https://chrisyangphysics.github.io/#psychology-files)、[内克尔立方体](https://chrisyangphysics.github.io/#labs-psychology)、星星与四张明信片。保留原五科学科编号和收藏记录，心理学为 5。
- 试卷目录新增 514 份题卷及配套评分标准。剑桥 244 份含 6 份样卷，Edexcel 154 份，AQA 和 OxfordAQA 111 份含 6 份样卷，IB 5 份。原件由来源站托管。2020 年 6 月剑桥未开考卷单独标注。分数线新增 236 条记录。
- [IPsyO](https://chrisyangphysics.github.io/competitions.html?view=calendar&subject=psychology) 对接资格截止日期、两个模块、样题及 2025 和 2026 年个人奖牌结果。题库可能需要登录。G5 专业对照补充伦敦政经和 UCL 相关课程的官方链接。
- Supabase 已应用 `20261229164846_enable_psychology_library_subject.sql`，更新 `library` 的分类校验和 `capabilities`。保留既有管理员验证、行级权限和存储策略。正式环境只读核对资料列表，上传、编辑和下载测试使用隔离数据库。

## 2026-12-30 · 首页和学习目录发布

- 负责人已确认发布。本地预览对应 `task/utopia-layout` 的 `e84d0f6`，基于 `main@19d80de`。以[正式分支提交记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/main/)及 [Pages 部署记录](https://github.com/chrisyangphysics/chrisyangphysics.github.io/actions)为准。正式站验收入口为[首页](https://chrisyangphysics.github.io/)、[资料库](https://chrisyangphysics.github.io/#downloads)、[真题](https://chrisyangphysics.github.io/#papers)、[课堂演示](https://chrisyangphysics.github.io/#classroom)及[物理实验](https://chrisyangphysics.github.io/#labs-physics)。
- `home-desk.js` 和 `home-desk.css` 管理师生快捷入口、课堂演示和首页排版。`course-nav.js` 内的 `createStudyPaths` 统一解释新旧链接。首页、真题、资料、学科概览和实验目录分别显示，真题可直接打开 `#papers` 或 `#physics-as-papers`。
- 资料只在当前目录中筛选，保留组内排序、权限和预览规则。统计仅将新公开页面地址加入原有白名单，不记录角色选择或搜索词。未改动实验内容、后台或数据库。
- 本地运行 `node --test tools/*.test.mjs` 通过 118 项，含 5 项路径和统计测试。浏览器检查 96 组双语浅色、40 组英文深色布局，并验证键盘导航、中文搜索、IB 数学检索、物理筛选与 NaCl 旧链接。独立预览文件只含公开目录信息，不参与部署。
