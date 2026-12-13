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

## 2026-12-13 · 化学：分子极性与分子间作用力（第一批）

- 分支 `claude/project-thread-n3qdxm`，从 `origin/preview` 开出，待整合者合入 `preview`。未上线。
- 新文件：`chemistry.html`、`chemistry.css`、`chemistry.js`（纯 canvas 自绘 3D，无外部库）。`home.html` 只加了两处入口：Subjects 菜单里的 Chemistry 链接、搜索列表里的一条。
- 模块 01 分子形状与极性：10 个分子（Cl₂、HCl、CO₂、H₂O、NH₃、BF₃、CH₄、CCl₄、CHCl₃、SF₆），可旋转缩放，开关键偶极、分子偶极、δ±、孤对电子、电负性数值；右侧显示形状、键角、电子对、Δχ 表和鲍林电负性标尺。偶极由鲍林电负性差矢量相加算出。
- 模块 02 三类 IMF：6 组对比（Cl₂/Br₂ 电子数；正戊烷/新戊烷 接触点；F₂/HCl、丁烷/丙酮 pd–pd；H₂O/H₂S、乙醇/甲醚 氢键）。微观视图（球棍/比例模型，id–id 瞬时偶极闪动、pd–pd、氢键、H···H 接触点）和宏观视图（64 粒子盒子，按温度滑块显示固/液/气），附熔沸点、状态、原因和答题模板。
- 验证：本地 1366 与 390 宽度、深色模式、中英切换、全部分子和对比组点击、宏观降温至固体，无控制台错误。手机上缩放用 +/− 按钮（页面竖向滚动优先）。
- 下一批（未做）：第 17 族 F₂→I₂(At₂) 熔沸点趋势、第 14–16 族氢化物沸点折线图（点选跳到模型）、冰与水的密度/体积和氢键数目、粘度/挥发性/溶解度、极性分子在电场中转向、自己搭分子（VSEPR）、每节后的 CIE 选择题。
