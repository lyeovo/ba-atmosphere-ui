# BA Atmosphere

面向网页和桌面工具的 BA 风格设计规范与可运行样例。晴昼以金色点亮青蓝，星夜用粉色呼应靛紫。按钮依靠明快的色面和薄叠底表现层次，嵌套控件沿用容器的几何方向。

![独立斜切、嵌套圆角和流彩状态的昼夜对照](docs/components.png)

## 看效果

下载整个项目后，用浏览器打开 [index.html](index.html)。页面不依赖网络、构建工具或字体服务。选择不同观测项，再切换晴昼、星夜、流彩和实色面板。列表中的进度是示例数据。

| 晴昼 | 星夜与流彩 |
| --- | --- |
| ![晴昼界面](docs/day.png) | ![星夜流彩界面](docs/night.png) |

另有[基础星夜](docs/night-base.png)、[手机晴昼](docs/mobile.png)、[小屏星夜](docs/compact.png)和[可缩放的组件对照页](docs/components.html)。

## 接入现有项目

复制 [assets/atmosphere.css](assets/atmosphere.css)，在应用根节点设置 `.ba-theme`。在同一节点添加 `.night` 和 `.prism`，可独立启用星夜和流彩。页面布局与场景专用的 `study.css`、`study.js` 仅供示例使用。

```html
<link rel="stylesheet" href="assets/atmosphere.css">
<div class="ba-theme">
  <span class="ba-tile is-current slice">当前项</span>
  <div class="panel">
    <span class="ba-tile is-current">当前项</span>
  </div>
  <button type="button" class="ba-tile primary" aria-pressed="true">晴昼</button>
</div>
```

接入时由业务逻辑同步按钮的 `aria-pressed` 与主题。只读状态用 `.is-current`，可交互选项使用原生按钮。容器的尺寸、底色和布局由宿主负责。

可选加载 [feedback.js](assets/feedback.js)，在目标容器上加 `data-ba-feedback="click"` 开启点击涟漪与三角粒子，改为 `trail` 可叠加鼠标尾迹。移除属性即可关闭。支持系统减少动态效果设置。图标均为静态，动态 Logo 仅作设计说明。

## 用作 AI 设计技能

将包含 [SKILL.md](SKILL.md)、assets 和 docs 的项目目录放到支持技能的工具中，以 `$ba-atmosphere` 调用。完整的[艺术指导与验收清单](docs/design.md)包含色彩、空间、动效和场景规则。

## 验证

页面本身零依赖。自动测试需要 Node.js、已安装的 Chrome 和 Playwright Core。在项目目录运行以下命令。

```sh
npm install --no-save --package-lock=false playwright-core@1.66.1
node tests/check.cjs
```

测试覆盖 7 种宽度 × 2 种昼夜 × 2 种材质 × 2 种流彩状态，并检查选择、键盘、粒子回收和减少动效模式。可设置 `BROWSER_CHANNEL=msedge` 使用本机 Edge。

## 来源与使用范围

本项目从独立的晴空观测站样张发展而来，设计研究参考 [Tommhy0/ba-frontend-style](https://github.com/Tommhy0/ba-frontend-style/tree/1193b39015ddd07ecfb90bdfbad0208277197891)。这里的几何场景、静态图标和指针动效由本项目实现，未打包游戏图集、Live2D、原仓库程序或词梯资源。

非官方设计研究项目。仓库为私有，暂未授予开源许可。
