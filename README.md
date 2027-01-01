# BA Atmosphere UI

一套受《蔚蓝档案》启发的前端设计指南、CSS 组件和 Codex 技能。用同一个“晴空观测站”页面比较晴昼、星夜、流彩和实色面板，观察背景、文字与操作控件如何分层。

An unofficial Blue Archive–inspired UI study with reusable CSS, an offline day/night demo, and a Codex skill. Built and maintained by [lyeovo](https://github.com/lyeovo) with assistance from OpenAI Codex. [MIT](LICENSE) · [Credits](CREDITS.md)

[下载源码 ZIP](https://github.com/lyeovo/ba-atmosphere-ui/archive/refs/heads/main.zip) · [设计指南](docs/design.md) · [Codex 安装](docs/codex.md) · [项目来源与分工](CREDITS.md)

| 晴昼 · 青蓝选中面与明黄主操作 | 星夜 · 靛紫天空与局部流彩 |
| --- | --- |
| ![晴昼的任务列表与海岸城市场景](docs/day.png) | ![星夜流彩模式下的任务列表与控制栏](docs/night.png) |

## 三种构图实验

下载后打开 [examples/index.html](examples/index.html) 比较三个独立页面。每个案例只需一个 HTML 文件，可单独复制到本地打开，所有数据在浏览器内处理。

| [自控实验室](examples/control.html) | [放课后摄影部](examples/club.html) | [星港速递](examples/orbit.html) |
| --- | --- | --- |
| ![响应曲线和参数台](docs/control.png) | ![活动海报与集合票](docs/club.png) | ![夜间星图和派送单](docs/orbit.png) |
| 固定曲线后改变阻尼与频率 | 选择示例场次，导出本地 PNG 票根 | 从航图选择站点，模拟派送和重置 |

设计方法见[从任务决定构图](docs/design.md)。三个案例都使用独立排布，场次、航程和物资均为演示数据。实验室计算标准二阶系统的单位阶跃响应，图像展示前 8 秒，指标按理论公式计算。

## 先看效果

下载 ZIP 并完整解压，或运行以下命令获取源码。

```sh
git clone https://github.com/lyeovo/ba-atmosphere-ui.git
cd ba-atmosphere-ui
```

在浏览器中打开本地的 `index.html`。保留旁边的 `assets/` 目录。页面不需要本地服务器、npm 依赖或在线字体。GitHub 上点击 HTML 文件会查看源码，运行示例请打开下载后的文件。

1. 选择「城市光谱采样」，观察高光、底层和进度文字怎样随当前项变化。
2. 从「晴昼」切换到「星夜」。任务位置保持不变，场景、色面、文字和强调色一起切换。
3. 分别打开「流彩强调」和「实色面板」，比较主题、局部光片和背景材质的作用。
4. 用 Tab 移动焦点，用空格操作开关。开启系统的减少动态效果设置后，指针装饰应停止。

### 其他示例

| 本地文件 | 查看内容 |
| --- | --- |
| [index.html](index.html) | 离线交互样张。进度为演示数据，刷新后回到初始状态 |
| [docs/components.html](docs/components.html) | 独立入口与嵌套选择在昼夜下的轮廓和配色 |
| [docs/button-study.html](docs/button-study.html) | 四组受光实验，对比纯色、叠底、斜向光片与投影。按压仅演示反馈 |

更多预览见[基础星夜](docs/night-base.png)、[手机晴昼](docs/mobile.png)和[小屏星夜](docs/compact.png)。

## 接入现有项目

![晴昼与星夜下的独立主操作、常规选择和流彩选择](docs/components.png)

复制 [assets/atmosphere.css](assets/atmosphere.css)，按项目的构建方式导入。把主题类放在局部容器上，以免覆盖其他区域的同名 CSS 变量。以下示例可在已有 HTML 页面中切换昼夜。

```html
<link rel="stylesheet" href="assets/atmosphere.css">
<div id="observatory" class="ba-theme">
  <button type="button" id="theme" class="ba-tile primary faceted layered"
          aria-pressed="false">星夜</button>
  <div class="panel">
    <span class="ba-tile is-current faceted layered">当前项</span>
  </div>
</div>
<script>
  const root = document.querySelector("#observatory");
  const toggle = root.querySelector("#theme");
  toggle.addEventListener("click", () => {
    const night = root.classList.toggle("night");
    toggle.setAttribute("aria-pressed", String(night));
  });
</script>
```

| 样式或属性 | 用法 |
| --- | --- |
| `.ba-theme` | 基础主题容器。默认晴昼，在同一节点添加 `.night` 或 `.prism` |
| `.ba-tile.primary` | 主操作。普通命令无需 `aria-pressed`，切换按钮由宿主同步状态 |
| `.ba-tile.is-current` | 只读状态标记。实际选择操作由外层按钮或其他语义控件负责 |
| `.slice` | 仅色面斜切 10°，文字正立。在 `.panel` 内自动恢复圆角 |
| `.faceted` | 添加斜向光片与角落三角。长标签应检查光片位置 |
| `.layered` | 增加 3px 色底和短投影，按下时收起 |

容器布局、内容颜色和状态由宿主控制。可使用 `color: var(--ink)` 与 `background: var(--solid)` 设置局部前景和实色面板。示例专用的 [study.css](assets/study.css) 和 [study.js](assets/study.js) 包含整页布局、场景和示例状态，不宜直接全局载入。

### 可选的指针反馈

在浏览器端加载一次 [assets/feedback.js](assets/feedback.js)，给目标容器设置 `data-ba-feedback="click"` 启用涟漪和三角粒子，设为 `"trail"` 可增加鼠标尾迹。移除该属性即可关闭。输入控件与减少动态效果模式会跳过反馈。

## 在 Codex 中使用

- **独立技能**　保持 [SKILL.md](SKILL.md)、文档和资源的目录关系，以 `$ba-atmosphere` 调用。
- **本地插件**　在源码根目录执行 `python codex/build.py`，将生成的插件 ZIP 解压到固定目录。按[安装与卸载指南](docs/codex.md)注册插件源，以 `$ba-atmosphere-ui:ba-atmosphere` 调用。

可以在新会话中这样提问。
> 用 $ba-atmosphere-ui:ba-atmosphere 改造项目设置页。保留路由、表单和保存逻辑，区分当前项与主操作，分别检查手机和桌面布局。

## 已完成与边界

| 范围 | 当前情况 |
| --- | --- |
| 视觉设计 | 海岸都市场景、昼夜主题、流彩与实色切换、响应式布局、静态 SVG 图标 |
| 可复用实现 | 状态标记、按钮样式、几何受光、可选指针反馈 |
| 设计与开发工具 | 艺术指导、对照实验、技能说明、本地插件打包、浏览器回归测试 |
| 仅有设计建议 | 临水教室等额外场景、动态图标。未包含 Live2D 播放器、完整业务后端或原生桌面组件库 |

## 运行测试

只运行网页无需安装依赖。自动测试需要 Node.js、Chrome 和 Playwright Core。在源码根目录运行以下命令。

```sh
npm install --no-save --package-lock=false playwright-core@1.66.1
node tests/check.cjs
node tests/examples.cjs
```

[测试脚本](https://github.com/lyeovo/ba-atmosphere-ui/blob/main/tests/check.cjs)覆盖 320、390、560、561、768、851 和 1440 像素宽度，组合昼夜、实色和流彩共 56 种布局，另检查键盘、按钮按压、减少动效和粒子清理。可用环境变量 `BROWSER_CHANNEL=msedge` 指定本机 Edge。窄屏采用浏览器视口测试，未做全机型或完整无障碍认证。

## 来源、分工与许可

[lyeovo](https://github.com/lyeovo) 提出设计方向、评审样张并维护项目。OpenAI Codex 辅助实现与验证。前期研究参考了 [Tommhy0/ba-frontend-style](https://github.com/Tommhy0/ba-frontend-style/tree/1193b39015ddd07ecfb90bdfbad0208277197891) 的组件分析与示例。本项目从独立样张发展而来，详见[来源、制作过程与资产边界](CREDITS.md)。

本项目原创部分按 [MIT](LICENSE) 发布。Blue Archive 及相关商标、角色与游戏原始资源归各自权利人所有。本项目为非官方设计研究，未附带游戏资源。
