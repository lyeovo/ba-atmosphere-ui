# 项目来源与制作说明

[返回 BA Atmosphere UI](README.md) · [设计指南](docs/design.md) · [MIT 许可](LICENSE)

## 从哪里开始

项目起于对 [Tommhy0 / ba-frontend-style](https://github.com/Tommhy0/ba-frontend-style/tree/1193b39015ddd07ecfb90bdfbad0208277197891) 的研究。我们查看了工作台、组件变体与词梯示例，重点关注在桌面和窄屏上，标题、背景、控制面板与主要操作如何分配空间。

其中，[设计与组件研究](https://github.com/Tommhy0/ba-frontend-style/blob/1193b39015ddd07ecfb90bdfbad0208277197891/references/design-system.md)提供了按钮斜切、正立文字和局部棱面的参考。[资源说明](https://github.com/Tommhy0/ba-frontend-style/blob/1193b39015ddd07ecfb90bdfbad0208277197891/references/assets.md)帮助厘清示例代码、第三方依赖与游戏素材之间的区别。感谢 Tommhy0 公开这些研究。

BA Atmosphere UI 以独立仓库起步，原名 `lyeovo/ba-atmosphere`。本仓库没有继承参考项目的 Git 历史，也未打包它的程序、词梯、点击引擎、光标或贴图。两者在功能上各有侧重。这里用同一个观测任务页面反复比较构图、色彩、材质和交互，再提炼可复用的 CSS 与技能说明。

## 谁参与了制作

| 参与者 | 工作 |
| --- | --- |
| [lyeovo](https://github.com/lyeovo) | 发起并维护项目，提出艺术方向，提供组件截图与多轮视觉反馈，选择最终的昼夜配色、几何分层和受光方案 |
| OpenAI Codex | 在 lyeovo 指导下辅助分析参考项目、编写 HTML、CSS、JavaScript 与测试，绘制程序化几何场景，整理插件和文档 |
| Tommhy0 | 前期研究所参考项目的作者，未列为本仓库的共同开发者 |

## 实现过程

1. **晴空观测站**。以任务列表为固定内容，用 SVG 和程序生成的楼群、水面与星点构成场景。切换昼夜时保持同一构图，便于直接观察色彩变化。
2. **轮廓与状态**。独立入口允许斜切，嵌套选项沿用容器方向。昼夜选择与独立开关分组，键盘焦点与当前状态分别表达。
3. **色面与受光**。保留[四组按钮实验](docs/button-study.html)，把最终版的斜切、局部受光、底层投影拆成三个可选样式。具体结果见[组件对照](docs/components.html)。
4. **接入和验证**。提供离线样张、CSS、可选的指针反馈、Codex 技能与本地插件打包脚本。测试检查浏览器中的布局和交互。动态 Logo、Live2D 播放器和更多场景仍是扩展方向。
5. **跨场景构图研究**。针对实际页面容易沿用观测站布局的问题，制作了[三个独立案例](examples/index.html)。自控实验室根据二阶系统方程计算曲线，摄影部的相机和星港的行星、轨道均由本项目绘制。外拍日程与派送任务为虚构内容，交互只在本地运行。

## 资源与许可

- 本项目原创代码、文档、程序化图形、图标和示例截图按 [MIT](LICENSE) 发布。复制或分发本项目或其中实质性部分时，请保留版权和许可声明。
- 参考项目保留[原有许可和署名](https://github.com/Tommhy0/ba-frontend-style/blob/1193b39015ddd07ecfb90bdfbad0208277197891/LICENSE)。本仓库的许可不替代其他项目的许可。
- 《蔚蓝档案》及 Blue Archive 名称仅用于说明风格参考。游戏名称、商标、角色与原始美术等权利归相应权利人。本项目为独立的非官方设计研究，与游戏开发商和发行商没有隶属或授权合作关系。
- 页面使用浏览器可用的本地字体，仓库没有分发字体文件、游戏背景、立绘、模型、音频或提取的游戏资产。示例进度为演示数据。
- 浏览器测试使用单独安装的 Playwright Core 与浏览器，插件打包使用 Python 标准库。安装包不含 Codex 客户端、浏览器或这些工具的可执行文件。
