# Physics Lab

**跨电脑接手请先读 [HANDOFF.md](HANDOFF.md)**。正式网站使用 `main`。Chris’s Utopia 多学科首页在 [preview 分支](https://github.com/chrisyangphysics/chrisyangphysics.github.io/tree/preview) 的 [home.html](https://github.com/chrisyangphysics/chrisyangphysics.github.io/blob/preview/home.html)，仍在预览阶段。只下载 `main` 看不到这个文件。

[访问网站](https://chrisyangphysics.github.io/) · [实验室](https://chrisyangphysics.github.io/labs.html#all) · [IGCSE 资料下载](https://chrisyangphysics.github.io/downloads.html)

面向 Cambridge IGCSE 和 A Level 学生的双语物理学习网站，提供交互实验、章节讲解、练习和复习资料。网站由 GitHub Pages 从 `main` 分支发布，仓库内容公开可见。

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
| 全站导航与公共样式 | `motion.js`、`motion.css`、`lab.css` |
| 核物理与学习工具 | `index.html`、`lab.js`、`nucleus.js`、`reaction.js`、`study.js` |
| 量子物理 | `quantum.html`、`quantum-theme.css` |
| 电容与电路 | `capacitance.html`、`capacitance.js`、`capacitance.css`、`capacitor-model.js`、`circuit-model.js`、`circuit-3d.js` |
| 实验目录 | `labs.html`、`labs.js` |
| 资料下载 | `downloads.html`、`downloads.css`、`ig-*.pdf`、`ig-physics.zip` |

在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，通过 [本地预览](http://127.0.0.1:8000/) 检查改动，无需构建。

- 页面改动检查桌面和手机布局，以及受影响的导航、中英文和深色模式。
- 实验改动检查关键操作、重置和代表性数值。共享脚本或样式变动时，检查引用它们的页面及资源版本号。
- 上传资料时保留原文件和水印，核对预览、单独下载和整包内容。除非另有要求，上传任务不包含学科内容审核。
