# 陈少 · 反重力自动汉化 2.1.1（macOS）

即使 Google Antigravity 刚更新、社区还没有同版本的汉化包，也可以用本地词典翻译界面。优先使用官方简体中文选项。当前版本没有这个选项时，可通过独立的「Antigravity 中文版」启动器打开原程序，保留 Google 签名和原有账号。

**[下载 2.1.1 完整 Skill 包](https://github.com/chenshao1998/antigravity-chinese/releases/download/v2.1.1/chenshao-antigravity-chinese-localization-v2.1.1-macOS.zip)** · [查看发布说明](https://github.com/chenshao1998/antigravity-chinese/releases/tag/v2.1.1) · [历史版本](https://github.com/chenshao1998/antigravity-chinese/releases)

## 对话右键菜单

右键单击侧边栏的对话标题，即可看到中文菜单。展开「复制」「派生对话」「分屏」也能看到中文选项。

在包含两项置顶和三个子菜单的标准菜单中，空闲时显示灰色的「停止（未运行）」，任务运行时保留原生「停止」操作。两种状态都显示 10 项。精简菜单和归档等场景仍按原有条件显示。

## 开始使用

**从 2.0 或 2.1.0 升级**　等任务结束并保存工作，按 Command + Q 正常退出。请本机 AI 助手备份并更新同名 Skill，再执行新版启动脚本的 `--install` 和 `--launch`。只替换 Skill 文件夹会继续使用旧启动器。

需要 macOS 13 或更高版本、Google 官方稳定版 Antigravity、Node.js 18.18 或更高版本和 Xcode 命令行工具。仅在自己的 Mac 上编译启动器。下载包内含源码和词典，不含 Google 客户端或预编译应用。

1. 下载上方 ZIP 并解压，保留整个 `chenshao-antigravity-chinese-localization` 文件夹。
2. 把文件夹交给能操作本机的 AI 助手，发送下方指令。若已安装 1.0，两版使用相同技能名，请先备份旧目录，避免直接覆盖。
3. 保存正在处理的工作。以后从访达的「个人主目录 → 应用程序」双击「Antigravity 中文版」。要切回原版，按 Command + Q 正常退出后打开 Google 原程序。

> 请安装这个反重力自动汉化 Skill 2.1.1，先检查官方语言设置。需要时安装本地中文启动器，保留原版签名，并检查首页、设置、模型菜单和侧边栏对话右键菜单。

## 请 AI 助手下载安装

将下面这句话发给能联网并操作本机的 AI 助手。

> 请从 https://github.com/chenshao1998/antigravity-chinese/releases/latest 下载最新正式版 macOS Skill 压缩包，核对同页的 SHA256SUMS.txt，解压后按照 SKILL.md 安装并验收。保留原程序、已有配置和未完成的任务。

仓库只维护 `main` 主分支。直接克隆仓库时，根目录就是 Skill 目录。安装时请使用 `chenshao-antigravity-chinese-localization` 作为技能目录名。旧版可在[历史发布记录](https://github.com/chenshao1998/antigravity-chinese/releases)中查阅。

如过去使用第一代替换过应用资源，遇到签名校验失败时，请先恢复官方应用，见[恢复与验收](references/acceptance.md)。

## 离线与兼容性

本地翻译不需要在线翻译 API。登录、在线模型和部分系统检查仍可能需要联网。启动器通过本机匿名管道连接应用，翻译引擎可读取界面文字。运行前请检查源码。系统菜单、模型品牌和未覆盖的新功能可能保留英文。可通过[个人词典](references/acceptance.md#词典维护)补译。

在 Antigravity 2.42.0 实机核对了空闲对话菜单和三个子菜单。运行中菜单通过模拟测试验证，未中断真实任务。翻译引擎在禁止联网的独立测试中完成了动态文字转换。未验证完整客户端断网冷启动。其他版本需重新验收。

## 来源

翻译引擎与启动器改编自 [Antigravity-Chinese-Localization](https://github.com/antigravity-cn-community/Antigravity-Chinese-Localization/tree/79269b19345345a77b1c1cff1e995f2ead39cf5d)，保留了[上游 MIT 许可](assets/engine/LICENSE)。

[中文使用说明](references/使用说明.md) · [Skill 工作流程](SKILL.md) · [测试和卸载](references/acceptance.md)
