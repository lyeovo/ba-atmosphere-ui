# 将 BA Atmosphere UI 用于 Codex

[项目首页](../README.md) · [技能入口](../SKILL.md) · [设计指南](design.md)

插件用于设计、改造和评审目标项目的界面。它包含技能指令、CSS、示例和参考图，不会修改 Codex 客户端的外观。仅浏览示例无需安装插件。

## 选择安装方式

| 目标 | 使用方式 | 调用名 |
| --- | --- | --- |
| 只在一个项目中使用技能 | 把仓库放到目标项目的 `.agents/skills/ba-atmosphere/`，确保该目录直接包含 SKILL.md | `$ba-atmosphere` |
| 通过本地插件源管理 | 从源码构建 ZIP，解压后注册本地插件源并安装 | `$ba-atmosphere-ui:ba-atmosphere` |

选一种方式即可。公开版插件 ID 为 `ba-atmosphere-ui`，技能名保留 `ba-atmosphere`。早期本地试用包使用过 `ba-frontend-style`，它与参考仓库重名。若曾安装试用包，请先用 `codex plugin list --marketplace ba-design` 核对已有条目，再决定是否移除旧包。

## 从源码构建

在完整仓库的根目录运行 Python 3.9 或更新版本。Windows 也可以用 `py -3` 代替 `python`。

```sh
python codex/build.py
```

脚本只依赖标准库，将清单中的文件打包到 `dist/ba-atmosphere-ui-<版本>.zip`。实际路径见命令输出，版本来自 [plugin.json](https://github.com/lyeovo/ba-atmosphere-ui/blob/main/codex/plugin.json)。源码 ZIP 和插件 ZIP 结构不同，需要先解压源码再执行打包脚本。

将生成的插件 ZIP 解压到准备长期保留的目录。以下两个路径应同时存在，注意有些文件管理器默认隐藏以点开头的目录。

```text
.agents/plugins/marketplace.json
plugins/ba-atmosphere-ui/plugin.json
```

## 安装与检查

在解压后的插件源根目录执行。需要支持以下子命令的 Codex CLI，可先运行 `codex plugin --help`。

```sh
codex plugin marketplace add .
codex plugin add ba-atmosphere-ui@ba-design
codex plugin list --marketplace ba-design
```

如果已注册 `ba-design`，请用 `codex plugin marketplace list` 核对路径，避免误替换其他来源。插件不自带 MCP 服务，也不要求额外提供密钥。使用 Codex 本身所需的账号和访问条件由客户端决定。

## 在新会话中试用

- **新建**　用 `$ba-atmosphere-ui:ba-atmosphere` 设计课程目录。学生最常做的是继续上次的练习，其次是查找某一章。根据这两个操作决定构图，使用真实课程数据。
- **改造**　用 `$ba-atmosphere-ui:ba-atmosphere` 改造设置页，保留原表单、路由和保存逻辑，检查键盘焦点。
- **评审**　用 `$ba-atmosphere-ui:ba-atmosphere` 评审当前界面的层次、文字对比和手机布局，只输出建议。

## 验证安装包与卸载

如果安装了项目首页列出的浏览器测试依赖，可以在**源码根目录**直接测试解压后的页面。将路径替换成实际位置。

```sh
node tests/check.cjs "/path/to/marketplace/plugins/ba-atmosphere-ui/skills/ba-atmosphere/index.html"
node tests/examples.cjs "/path/to/marketplace/plugins/ba-atmosphere-ui/skills/ba-atmosphere"
```

卸载插件使用 `codex plugin remove ba-atmosphere-ui@ba-design`。仅当确认同一来源下的其他插件也不再需要时，再使用 `codex plugin marketplace remove ba-design`。如果只安装了独立技能，请在技能目录中管理该副本。

更多信息见 [OpenAI 插件打包指南](https://developers.openai.com/plugins/build/plugins)。
