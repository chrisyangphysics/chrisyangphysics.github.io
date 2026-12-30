# Chris’s Utopia

[访问首页](https://chrisyangphysics.github.io/) · [物理课程](https://chrisyangphysics.github.io/#physics) · [化学课程](https://chrisyangphysics.github.io/#chemistry) · [心理学](https://chrisyangphysics.github.io/#psychology) · [跨学科实验室](https://chrisyangphysics.github.io/#labs) · [IGCSE 物理资料](https://chrisyangphysics.github.io/downloads.html)

正式站从 `main` 发布，整合测试使用 `preview`。跨电脑接手请先读 [HANDOFF.md](HANDOFF.md)，再核对远程分支。首页源文件为 `index.html`，旧预览入口 `home.html` 仅负责跳转。

## 多学科网站结构

- 首页六张插画进入对应学科概览。顶部 Subjects 菜单按学科和阶段排列。学生与教师切换只改变首页常用入口和区块顺序，不建立账号或记录身份。课堂演示 `#classroom` 复用现有实验，复制的链接指向正式站。
- 资料库 `#downloads`、真题 `#papers` 和视频 `#videos` 共用学科和阶段筛选。资料库可以按文件名或大纲代码在本地筛选。A Level 下有 IG、AS、A2，IB 下有 SL、HL。按学科进入时可用 `#physics-ig-files`、`#physics-ig-videos` 这样的链接。视频尚未发布。资料页保留原有 9 份 IG 物理 PDF、预览和 ZIP。
- 实验室 `#labs` 按学科分区，模型与专题演示共用搜索。[物理实验室](https://chrisyangphysics.github.io/#labs-physics)先按力学、热学、光学、电学、磁学、波动、核物理和量子物理分组，再按 [IG](https://chrisyangphysics.github.io/#labs-physics-ig)、[AS](https://chrisyangphysics.github.io/#labs-physics-as)、[A2](https://chrisyangphysics.github.io/#labs-physics-a2) 及主题组合筛选，例如 `#labs-physics-as-optics`。其他学科沿用 `#labs-chemistry` 等学科入口。旧的 `labs.html#all` 转到总览，`labs.html#flow` 等具体实验仍在原地址。
- 内容只收录负责人提供或明确指定的项目。无内容的栏目显示未发布状态。不要自行生成题目、练习册、视频示例或追加实验。课程内原有练习、复习及旧链接保留。
- 物理实验室只提供实验装置、操作说明、读数、记录与数据分析。不要主动添加题目、测验、判分或通关条件。与课程共用的电容、量子和核物理页面从实验目录进入时使用 `?view=lab`，保留独立的课程入口。
- 首页和各学科目录可以直接打开明信片册。每科四款，每天每科一次，独立等概率抽取，允许重复。学习进度和星星数量不影响领取。星星册中的全站纪念卡另计。
- 维护目录时在 `study-hub.js` 的 `records` 中登记资料或视频，用 `register` 指定学科、阶段和类型 `files` 或 `videos`。在 `physicsLabs` 中登记物理实验，每项只写一次，最后两项为 `physicsTopics` 中的主题键和适用阶段数组（如 `['ig','as']`）。课程页的三个主入口由 `motion.js` 中的 `mountCourseNav` 统一提供。
- 物理与化学的双语和主题沿用同一组偏好。不要把搜索词或答题内容加入统计。根路径下的历史物理锚点必须继续可用。

## 试卷目录

- [英国 G5 本科加试](https://chrisyangphysics.github.io/competitions.html?view=g5) 收录 2027 入学要求。可分享 [物理五校对照](https://chrisyangphysics.github.io/competitions.html?view=g5&major=physics)、[数学加试日历](https://chrisyangphysics.github.io/competitions.html?view=g5&section=calendar&major=maths) 或 [STEP 等级线](https://chrisyangphysics.github.io/competitions.html?view=g5&section=scores&test=STEP)。`major` 对应专业方向，`related=1` 包含相关课程。学校和考试可用 `uni`、`test` 筛选。
- 更新 G5 时先按入学年份核对院校和考试机构的招生页。`g5-data.js` 存专业、课程、考试和官方来源。同一个 UCAS 代码可能指不同学校的课程。更改课程后核查 `g5Majors` 的主修和相关专业归类，保留「未列加试」「未收录」和明确免试的区别。`g5-calendar.js` 记录各考区及申请批次，已公布的具体时刻带时区，未知时刻不补填。`g5-archive.js` 只存公开链接及 STEP 历年分数线。运行 `node --test tools/g5.test.mjs`，更新 `competition-hub.js` 中对应资源版本并在 `competitions.html` 刷新入口版本。

- [竞赛中心](https://chrisyangphysics.github.io/competitions.html) 提供赛历、分数线与历年试卷。默认显示中国区。带有旧参数的 `competitions.html?event=IPC&year=2024` 依然打开指定真题。可分享筛选后的地址，例如 `competitions.html?view=calendar&region=cn&event=Bowl` 或 `competitions.html?view=marks&event=Bowl&group=cn2&year=2025`。
- 更新赛程时编辑 `competition-guide.js`。先核对主办方地区、组别、时区、考试窗口与报名通知，再修改 `checked`。只有月份的场次放在 `partial` 中。没有明确日程的下一届不从往年外推。日期与成绩是人工维护的快照，倒计时由 `competition-time.js` 计算。
- 历年成绩由 `competition-marks.js` 按升序记录。每行首项为年份，之后依次对应组内奖项。未核实的数据用 `null`，百分比用 `percent:true`，第三方资料用 `secondary()`。全球排名、晋级线、奖项和榜单最低分分开列示。IEO 以个人榜单各奖牌最低分为准，EO 使用各年总决赛报告链接中的成绩表。PhysicsBowl 全球成绩取 AAPT 个人榜单各组第 100 名。
- 核对后运行 `node --test tools/competition-hub.test.mjs tools/papers.test.mjs`，再检查赛区、年度选择、手机布局及导出的日历文件。小程序在单独项目中运行 `node sync.cjs` 和 `node check.cjs`，不会随网站部署自动发布。

- 在 [真题目录](https://chrisyangphysics.github.io/#papers) 选择 CIE、Edexcel、AQA、IB 或竞赛。支持通过 `#physics-as-papers` 这样的链接指定学科和阶段。试卷入口按学科和阶段生成，原有学习资料、权限和下载限额仍由资料库管理。试卷 PDF 留在来源站，目录只存链接和文件名。
- [心理学](https://chrisyangphysics.github.io/#psychology-papers)的 IGCSE 0266 自 2027 年开考，目前只展示剑桥官方样卷。收录首批历年卷时，同步调整 `paper-catalog.js` 的 `igSpecimen`、首页搜索和 `tools/papers.test.mjs`。9990 的 AS 为 Paper 1、2，A2 为 Paper 3、4。IPsyO 用官网成绩榜中每个奖项的最低分，跨年计分不同，分开展示。
- [Edexcel](https://chrisyangphysics.github.io/exam-papers.html?board=edexcel) 与 [OxfordAQA](https://chrisyangphysics.github.io/exam-papers.html?board=aqa) 可切换国际或英国课程。维护 `exam-catalog.js` 的课程代码、`edexcel-papers.js` 和 `aqa-papers.js` 的文件清单。样卷日期填 0，国际版单元保留 A、R 等变体。按实际卷面核对科目、考季、卷号和评分标准。
- [中国考区 A Level 分数线](https://chrisyangphysics.github.io/grade-boundaries.html) 覆盖六科。CIE 按报考组合或单卷显示，Edexcel 和 OxfordAQA 按国际课程单元显示。更新任一试卷清单或 `grade-data.js` 后运行 `node tools/grade-links.mjs`，再运行 `node --test tools/*.test.mjs`。
- [IB 历年真题](https://chrisyangphysics.github.io/ib-papers.html?subject=physics&level=hl) 按课程和 SL、HL 分开，数学按 AA、AI 分开。在 `ib-catalog.js` 按卷面日期、卷号及评分标准核对 [IBO 公开材料](https://www.ibo.org/en/programmes/diploma-programme/assessment-and-exams/sample-exam-papers/)。目前收录 2025 年 5 月考季的 37 份试卷、35 份不同的评分标准和另外 5 套样卷。经济 Paper 2 为 SL / HL 共用卷。心理学 Paper 2 分卷，共用评分标准。数学 AA HL Paper 3 未核实评分标准，保留 `null`。不要按文件名推断其他资料，部分浏览器会遇到官网验证。运行 `node --test tools/ib-papers.test.mjs` 检查入口。
- `paper-catalog.js` 定义学科、大纲代码、AS 与 A2 卷别、赛事名称。`archive-page.js` 在两个页面共用。`papers.html?code=9708&paper=a2` 可附加 `year=2024&series=s&variant=32`。`competitions.html?event=UKChO&year=2025` 可指定竞赛和年份。原物理链接保留参数后跳转。
- 新增 CIE 试卷时核对来源目录中的科目、考季、卷号和文件名。物理存于 `physics-data.js`，数学存于 `math-papers.js`，其余科目存于 `cie-data.js`。仅收录实际列出或核验过的链接。合卷评分标准用 `ms`，附页用 `in卷号`。9700 的 2020 年 3 月目录原先误列化学卷，改用 Qualified Quest 的独立来源。
- 竞赛只链接主办方公开材料。物理存于 `competition-data.js`，其余科目存于 `contest-archives.js`。题型标签见 `competitions.js`，NEC 样题按组别展示。更新后运行 `node --test tools/papers.test.mjs`，另用浏览器核对来源文件和预览下载。

## 默认修改与发布规则

**收到站点负责人明确的修改任务后，除非负责人另有说明，日常修改默认直接完成、验证并发布到正式网站，无需逐次询问是否上传。较大变动先说明方案和影响，等负责人确认后再实施。**

- **日常修改可直接发布**。例如修正文案或链接、调整局部样式、修复明确的显示问题、按现有结构补充习题，或上传负责人指定公开的学习资料。
- **较大变动先确认**。例如全站改版、重构导航或目录、改动多处实验的核心计算逻辑、批量删除或替换资料、变更域名或部署方式、引入登录、付费或学生数据收集。判断时看影响范围和回退难度，不能只看改了几行代码。
- **以本次任务为准**。只问意见、要求预览或注明“先别发布”时，不上线。默认发布只适用于负责人交办的范围，不包含其他人的未完成修改。不要公开密钥、学生隐私或未指定公开的文件。

## 多人及多 AI 协作

1. **开工前同步**。先读本页和 [交接文档](HANDOFF.md)，检查 `git status`，执行 `git fetch origin`。正式站日常任务从最新 `origin/main` 开始，依赖未上线改版的任务从最新 `origin/preview` 开始。每个并行任务使用独立工作目录和分支，例如 `task/ig-notes`、`task/rc-lab`。不要在同一工作目录里同时切换分支。
2. **划分修改范围**。在任务说明或 Issue 中写清负责的页面和文件。涉及同一个共享文件时，指定一人或一个 AI 负责整合，其余任务只提交各自模块的改动。
3. **只提交本次改动**。按文件或代码块暂存，检查 `git diff --cached`。每个独立任务使用清晰的提交说明，便于追溯和单独回退。
4. **跨电脑交接**。完成一个可测试的阶段后，及时推送任务分支，记录远程分支、提交号、修改范围、测试结果和待办。改版任务由整合者合入 `preview`，同步交接记录。推送后从远端核实，明确区别“本地完成”“已推送预览”和“已上线”。预览分支同样公开可见。
5. **合并前再同步**。重新获取目标分支。如果已有新提交，先把最新改动合入任务分支，检查差异并重新测试。遇到意图不明的冲突，保留双方工作并协调。禁止强制推送、用旧目录整站覆盖或清除他人的未提交修改。
6. **发布并验收**。日常任务按原规则合入 `main`。大型改版由负责人确认最终范围后，任一有权限的协作者可负责上线。先整合最新 `main`，检查 [预览差异](https://github.com/chrisyangphysics/chrisyangphysics.github.io/compare/main...preview)，只合入已确认的内容。发布后等待 GitHub Pages 部署成功，再打开正式网址验证，记录链接、提交号、结果和遗留问题。

## 文件与验证

| 范围 | 主要文件 |
| --- | --- |
| 网站标志 | `utopia.svg` 为横排字标，`brand.css` 控制尺寸和深色模式，`favicon.svg` 为小尺寸专用图标。新增页头时沿用 `index.html` 或 `motion.js` 的 `utopia-home` 链接。 |
| 多学科首页、目录、插画和旧入口 | `index.html`、`home-desk.js`、`home-desk.css`、`course-nav.js`、`course-nav.css`、`study-hub.js`、`study-hub.css`、`subject-art.js`、`home.html` |
| [认识荔枝](https://chrisyangphysics.github.io/lychee.html) | `lychee.html`、`lychee-art.js`、`lychee.js`、`lychee-storybook.png` |
| 明信片册与插画 | `postcards.js`、`postcards.css`、`postcard-print.js`、`postcards-mathematics.js`、`postcards-physics-chemistry.js`、`postcards-biology-economics.js` |
| 化学 | `chemistry.html`、`chemistry.js`、`chemistry-more.js`、`chemistry-studio.js`、`chemistry.css` |
| [化学实验室](https://chrisyangphysics.github.io/#labs-chemistry) · 成键与结构 | `bonding.html`、`bonding.css`、`bonding.js`、`bond-pairs.js`、`bond-networks.js`、`bond-shapes.js`，在 `study-hub.js` 登记七个入口 |
| 化学实验切换与练习 | `chem-lab-nav.js`、`chem-lab-nav.css`，[离子绘图](https://chrisyangphysics.github.io/bonding.html#ionic-practice) 由 `bond-ions.js` 和 `bond-ions.css` 实现，[化学命名](https://chrisyangphysics.github.io/naming.html) 使用 `naming.html`、`naming.js`、`naming.css` |
| 物理、化学与下载页导航及公共样式 | `motion.js`、`motion.css`、`lab.css` |
| 核物理与学习工具 | `nuclear.html`、`lab.js`、`nucleus.js`、`reaction.js`、`study.js` |
| 量子物理 | `quantum.html`、`quantum-theme.css` |
| [Wave Studio 波动实验室](https://chrisyangphysics.github.io/studio.html) · 行波、驻波、水波槽、[临界角与全反射](https://chrisyangphysics.github.io/studio.html#critical)、单缝衍射、杨氏双缝与多普勒效应 | `studio.html`、`studio.css`、`studio.js`、`studio-model.js`、`studio-string.js`、`studio-water.js`、`studio-critical.js`、`studio-young.js`、`studio-doppler.js` |
| 波动光学 · [光强](https://chrisyangphysics.github.io/waves.html#intensity) 与 [偏振](https://chrisyangphysics.github.io/waves.html#polarisation) | `waves.html`、`waves.css`、`waves.js`、`waves-model.js`、`waves-beam.js`、`waves-polar.js`、`waves-plot.js` |
| 物态变化 | `phase.html`、`phase.css`、`phase-model.js`、`phase-scene.js`、`phase.js` |
| 电容与电路 | `capacitance.html`、`capacitance.js`、`capacitance.css`、`capacitor-model.js`、`circuit-model.js`、`circuit-3d.js` |
| [电路实验室](circuits.html)与[自由光路](ray-lab.html) | 交直流搭建、[CRO](circuits.html#ac) 与基尔霍夫分析见 `board*.js`，通过 `node --test tools/board-*.test.mjs` 验证。画布底色由 `lab-background.js` 与 `lab-background.css` 管理。CircuitJS 和 Ray Optics 在页内联网运行，使用方式见[试教指南](PHYSICS-LABS.md)。 |
| [物理实验操作说明](PHYSICS-LABS.md) | [六个 IG 实验](bench.html)、[单摆计时](practical.html#pendulum)与[电阻丝](practical.html#resistance)。共用 `experiment-ui.js`、`bench.css`。数值验证用 `node --test tools/physics-practicals.test.mjs`。 |
| 实验目录与旧物理入口 | `index.html#labs`、`study-hub.js`、`labs.html`、`labs.js` |
| 资料下载 | `downloads.html`、`downloads.css`、`ig-*.pdf`、`ig-physics.zip` |

在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，通过 [本地预览](http://127.0.0.1:8000/) 检查改动，无需构建。

- 页面改动检查桌面和手机布局，以及受影响的导航、中英文和深色模式。
- 明信片检查零星星领取、不同学科独立次数、刷新、跨日与重复抽取。重复款应增加该款张数，当天不能重抽，集齐进度只按不同款式计算。
- 实验改动检查关键操作、重置和代表性数值。共享脚本或样式变动时，检查引用它们的页面及资源版本号。
- 上传资料时保留原文件和水印，核对预览、单独下载和整包内容。除非另有要求，上传任务不包含学科内容审核。
