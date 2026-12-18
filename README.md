# 陈少 · 反重力自动汉化 2.0（macOS）

即使 Google Antigravity 刚更新、社区还没有同版本的汉化包，也可以用本地词典翻译界面。优先使用官方简体中文选项。当前版本没有这个选项时，可通过独立的「Antigravity 中文版」启动器打开原程序，保留 Google 签名和原有账号。

**[下载 2.0 完整 Skill 包](https://github.com/chenshao1998/antigravity-chinese/releases/download/v2.0.0/chenshao-antigravity-chinese-localization-v2.0.0-macOS.zip)** · [查看发布说明](https://github.com/chenshao1998/antigravity-chinese/releases/tag/v2.0.0) · [回到 1.0（main）](https://github.com/chenshao1998/antigravity-chinese/tree/main)

## 开始使用

需要 macOS 13 或更高版本、Google 官方稳定版 Antigravity、Node.js 18.18 或更高版本和 Xcode 命令行工具。仅在自己的 Mac 上编译启动器。下载包内含源码和词典，不含 Google 客户端或预编译应用。

1. 下载上方 ZIP 并解压，保留整个 `chenshao-antigravity-chinese-localization` 文件夹。
2. 把文件夹交给能操作本机的 AI 助手，发送下方指令。若已安装 1.0，两版使用相同技能名，请先备份旧目录，避免直接覆盖。
3. 保存正在处理的工作。以后从访达的「个人主目录 → 应用程序」双击「Antigravity 中文版」。要切回原版，按 Command + Q 正常退出后打开 Google 原程序。

> 请安装这个反重力自动汉化 Skill 2.0，先检查官方语言设置。需要时安装本地中文启动器，保留原版签名，并检查首页、设置和模型菜单。

## 选哪个版本

| 版本 | 适合的情况 | 汉化方式 |
| --- | --- | --- |
| [1.0](https://github.com/chenshao1998/antigravity-chinese/tree/main) | 已有精确匹配的社区汉化包 | 备份并替换应用资源，可能影响原版签名 |
| [2.0](https://github.com/chenshao1998/antigravity-chinese/tree/v2) | 缺少对应汉化包，或希望保留官方程序 | 本地启动器监听界面变化并按词典翻译 |

旧版已替换资源导致签名校验失败时，请先恢复官方应用，见[恢复与验收](references/acceptance.md)。2.0 不会自动修改 1.0 所在的 GitHub 默认分支。

## 离线与兼容性

本地翻译不需要在线翻译 API。登录、在线模型和部分系统检查仍可能需要联网。启动器通过本机匿名管道连接应用，翻译引擎可读取界面文字。运行前请检查源码。系统菜单、模型品牌和未覆盖的新功能可能保留英文。可通过[个人词典](references/acceptance.md#词典维护)补译。

在 Antigravity 2.41.3 上核验了首页、设置和模型菜单。翻译引擎在禁止联网的独立测试中完成了动态文字转换。未验证完整客户端断网冷启动。其他版本需重新验收。

## 来源

翻译引擎与启动器改编自 [Antigravity-Chinese-Localization](https://github.com/antigravity-cn-community/Antigravity-Chinese-Localization/tree/79269b19345345a77b1c1cff1e995f2ead39cf5d)，保留了[上游 MIT 许可](assets/engine/LICENSE)。

[中文使用说明](references/使用说明.md) · [Skill 工作流程](SKILL.md) · [测试和卸载](references/acceptance.md)
