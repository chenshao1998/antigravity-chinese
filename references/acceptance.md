# 启动与验收

## 日常入口

从访达的个人主目录进入「应用程序」，双击「Antigravity 中文版」。建议把这个启动器拖进程序坞。Google 的原版仍在原位置。两个图标共用一份 Google 应用及原有账号。切换前保存工作，按 Command + Q 正常退出。不要同时启动两份。

## 每次安装后

1. 确认启动器所在路径、Google 客户端版本，查看首页的「新建对话」「自动化」「设置」。
2. 打开设置，核对「通用」「外观」「界面布局」「权限」。关闭后再展开模型菜单，查看「模型」「查看使用额度」等。不要发送消息、改选模型或改变权限。界面结构变化时按相同功能判断。只验收文件时明确写「界面待验收」。
3. 按下方「对话菜单」检查侧边栏。关闭弹出菜单后检查输入框、历史标题和模型品牌保留原意。菜单栏、托盘、部分原生对话框和未知英文可能未翻译。不要把对话内容、截图中的个人信息加入归档。
4. 对比前后版本、Google 签名和 app.asar 哈希。若应用已自动升级，重新核对新版本，不将旧版本结果套用到新版本。
5. 查进程关系时只记录 ZhLauncher → node → Antigravity，避免输出进程参数中的个人资料。若用户正在 Codex 内工作，不关闭其会话，说明是否实际退出 Codex 复测过。

## 对话菜单

在侧边栏右键单击已有对话标题，核对「重命名」「置顶此对话」「置顶整个项目」「标记为未读」「复制」「派生对话」「分屏」「停止」「归档」「删除」。用方向键展开三个子菜单，核对对话名称、当前文件夹、向右分屏等。按 Esc 收起，勿点击执行。标准九项菜单在空闲时增加灰色「停止（未运行）」，放在「归档」上方，无操作绑定。客户端提供「停止」时保留原操作。精简菜单、收件箱和已归档菜单按原版显示。可见项随任务状态、项目和权限变化。不得为了测试而启动、停止、删除或归档真实任务。

2.1.1 在验证过的反重力本机主窗口中监听对话行的右键事件，在生成原生菜单前核对当前行与 React 菜单引用，按固定英文标签补译。规则位于 assets/engine/src/conversation-menu.js，个人页面词典不适用于此菜单。升级后如有遗漏，先核对该版对话行、菜单引用结构和固定标签，更新规则、测试和引擎 SHA256SUMS，重新构建并验收。不要匹配项目名、对话内容或带变量的消息。仅运行 `node scripts/menu-test.cjs` 或 `node scripts/menu-test.cjs --installed` 可以离线检查源码或已安装引擎，实际界面需另验。

## 断网验证

测试直接加载随附引擎或已安装启动器中的引擎。用独立临时目录安装 jsdom 测试依赖，日常运行无需此依赖。仅在准备测试依赖时访问 npm。命令在 Skill 根目录执行。

```sh
T="$(mktemp -d)"
npm install --prefix "$T" --ignore-scripts --no-audit --no-fund jsdom@26.1.0
NODE_PATH="$T/node_modules" /usr/bin/sandbox-exec -p '(version 1)(allow default)(deny network*)' "$(command -v node)" scripts/offline-test.cjs --installed
```

省略 --installed 可检查随包源码。脚本要求连接探针被系统拒绝，再验证首屏、弹层、文字变化、代码和输入控件。沙箱或测试依赖不可用时标记未验证。此测试针对翻译引擎，不能据此宣称整台电脑断网后登录、云模型或整机冷启动成功。不要切换用户网络、代理或 VPN。

## 词典维护

核对界面后，收集仍为英文的固定功能按钮或设置项，排除模型名、项目名、用户内容、账号、路径、链接、代码和整段回答。歧义项暂存待审，确认语义后再补译。支持中英文短标签，拒绝覆盖内置词条。以下命令为用法示例，仅在确实存在对应功能时执行。

```sh
runner="$PWD/scripts/localize_antigravity.sh"
zsh "$runner" --glossary list
zsh "$runner" --glossary pending 'Display Compact Panel'
zsh "$runner" --glossary review 'Display Compact Panel' '显示紧凑面板'
zsh "$runner" --glossary add 'Pin Task Panel' '固定任务面板'
zsh "$runner" --glossary remove 'Pin Task Panel'
zsh "$runner" --glossary undo
```

个人数据位于 ~/Library/Application Support/Chenshao Antigravity/。glossary.json 下次中文启动时生效，pending.json 仅是待审清单。undo 切回上一次个人词典快照，不回退待审清单。不要把个人词库打入共享包。损坏时保留文件并修复格式，运行时会回退到内置词典。

## 恢复与来源

- 启动失败时保留当前工作，关闭中文会话后打开原版。核对 Node.js、Google 签名、系统评估及启动器文件，再决定是否重新构建。若需恢复启动器，从脚本报告的 backups 子目录找到 launcher.backup，确认标识 local.chenshao.antigravity.zh-launcher 和签名有效，目标不存在且已退出后恢复至 ~/Applications/Antigravity 中文版.app。
- 旧式补丁导致签名失败时，先核对同路径同版本的 app.asar.backup-official-* 备份和来源。恢复前保留当前文件并取得用户同意。备份无法确认时优先用 Google 官方完整应用恢复，重新检查签名。不要关闭 Gatekeeper。
- 引擎与 Swift 启动器取自 [社区 MIT 项目 v2.42.0](https://github.com/antigravity-cn-community/Antigravity-Chinese-Localization/tree/79269b19345345a77b1c1cff1e995f2ead39cf5d)。原始文件按 Git blob 标识核对。保留 assets/engine/LICENSE。改动包括对话右键菜单补译、个人词典、Node.js 路径、独立标识和仅向新目录构建的脚本。版本号指翻译源码，不包含任何版本的 Google app.asar。仅将签名验证通过的官方客户端与本地匿名管道连接。引擎能读取界面文字，使用前应信任源码。随附 SHA256SUMS 用于检测文件变动，不证明发布者身份。
