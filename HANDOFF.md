# Chris’s Utopia · 跨电脑交接

先读 [README](README.md) 的协作规则。当前正式站为 [Physics Lab](https://chrisyangphysics.github.io/)，由 `main` 发布。多学科首页尚未上线。最新开发记录请查看 [preview 上的 HANDOFF](https://github.com/chrisyangphysics/chrisyangphysics.github.io/blob/preview/HANDOFF.md) 和 [提交历史](https://github.com/chrisyangphysics/chrisyangphysics.github.io/commits/preview/)。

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

浏览器打开 [本地首页](http://127.0.0.1:8000/home.html)。也可以直接双击 `home.html`，此时物理课程链接指向正式网站。GitHub 分支页面只展示源码。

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

## 2026-12-13 · 学科卡片卡通插图

- 基于 `preview` 的 `c09811e`，任务分支 `claude/project-thread-3bidk5`，经 PR 合入 `preview`。仅改 `home.html` 和 `HANDOFF.md`，未上线。
- “Explore subjects” 五张卡片不再渲染首屏 3D 模型的静态帧，改为内联 SVG 卡通插图，统一粗描边、粉彩配色、笑脸和 2.4 秒节奏：数学跳跳 π、物理牛顿的苹果砸到小人、化学冒泡烧瓶吐出小分子、生物细胞分裂、经济学云朵下金币落进存钱罐。鼠标悬停或键盘聚焦时动画 2.2 倍速并轻微放大，减少动态效果时静止。
- 卡片副标题改为对应插图（`cardNotes`），首屏模型、菜单、搜索文字不变。首屏 3D 模型和点击卡片切换模型的逻辑未动，`paint()` 的 `small` 分支已无调用方，暂时保留。
- 本地 Chromium 检查 390 和 1366 像素宽、浅色和深色，多个动画时间点截图，无控制台错误。尚未真机测试。
