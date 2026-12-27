# Alma Hindsight

简体中文 · [English](README.en.md) · [下载发布版](https://github.com/elves-ai/alma-hindsight/releases/latest) · [MIT 许可证](LICENSE)

**离线安装**：下载 Release 中的 `alma-hindsight-2.1.0.zip`，将解压出的 `alma-hindsight/` 文件夹放进 Alma 插件目录并刷新。确认 `manifest.json` 和 `main.js` 直接位于该文件夹内，不要多套一层目录。

在 Alma 回复前，从本机 Hindsight 取回与当前问题相关的记忆。插件只做召回，不会同步聊天记录、写入记忆或安装后台采集任务。新安装默认不授权任何模型提供商。

## 安装

1. 准备支持 `chat.message.willSend`、`chat.system.transform` 和插件工具栏的 Alma 桌面客户端，以及可通过 `http://127.0.0.1:8888` 访问的 Hindsight 服务。插件与两个服务需运行在同一网络命名空间。
2. 在 Alma 的 **设置 → 插件** 中从 GitHub 安装 `https://github.com/elves-ai/alma-hindsight`。若客户端不支持此入口，将仓库根目录下的 `manifest.json` 和 `main.js` 放入本机插件目录的 `alma-hindsight/`，刷新插件。发布版已编译，安装不需要 npm。
3. 核对记忆库 ID（`bankId`，默认 `personal-main`）。库中每条可用记忆需要一个场景标签 `work` 或 `chat`，以及一个层级标签 `L1`、`L2` 或 `L3`。空库、未标记的记录或同时具有两种场景标签的记录不会注入。
4. 在已有纯文本消息的本人桌面私聊中点击输入框下方的书本，选择「持久授权当前提供商」。仅在确认本人独占该桌面账号时开启。再次点击书本可撤销提供商授权、关闭全部或查看统计。部分 Web 客户端不显示插件按钮，请使用支持工具栏的桌面端。

从旧版 Hindsight Memory Bridge 手动升级时，请先停用旧插件，避免重复召回。插件 ID 已变更，新安装不会自动继承旧授权。

## 使用与排查

- 默认用中文规则区分工作和个人场景。自动判断不明确时可能跳过；可在书本菜单指定项目或会话策略。会话设置优先于项目，项目优先于默认自动判断。提供商白名单和隐私检查始终优先。
- 例如，在工作记忆中已有带 `work`、`L1` 标签的容器管理记录时，询问「之前管理容器用的什么软件？」并查看运行统计。查询次数增加但注入为零时，检查服务、标签、结果长度和敏感信息过滤。模型答对不代表插件一定命中，Alma 也有自己的记忆。
- 优先调用 `POST /v1/default/banks/{bankId}/memories/recall`，无可用结果或失败时尝试 `GET .../memories/list`。超时跳过，不要求模型主动调用工具。

## 数据边界

插件调用 Alma 本机线程接口核对当前消息及其来源。检索词交给本机 Hindsight；Hindsight 是否使用外部推理服务取决于你的服务配置。命中片段会进入系统提示，**可发送给已授权提供商下的所有模型**，可能增加输入用量。不要在共享设备或不可信的模型服务上启用。敏感词过滤不能保证阻止所有泄露，记忆库中不要存放机密。

授权和策略保存在 Alma 插件本地存储中，不在仓库里。插件不替代身份认证；关闭插件不会清除已有聊天、服务日志或原生记忆。

## 开发

使用 Node.js 22.12+，在仓库根目录运行：

```sh
npm ci
npm run build
npm test
```

`main.ts` 为源码，`main.js` 为随仓库分发的运行入口。测试使用模拟服务，不要求真实记忆库或模型账号。插件结构参考 [Alma 官方插件文档](https://github.com/yetone/alma-plugins#plugin-structure)。本项目是独立插件，不代表官方市场收录。
