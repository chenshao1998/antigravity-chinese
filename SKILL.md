---
name: chenshao-antigravity-chinese-localization
description: Automatically match, verify, install, restore, and validate a Chinese localization for Google Antigravity on macOS. Use when Antigravity's Chinese UI disappeared after an update or when the user asks to localize it; do not apply to unrelated applications or cross-version patching.
---

# 反重力自动汉化

把“反重力汉化”当成一个有版本门禁、可回滚、需要实际界面验收的安装任务。目标不是“文件复制成功”，而是：当前 Antigravity 版本与汉化包完全匹配，原版可恢复，补丁来源和完整性有证据，重启后代表性页面确实显示中文。

## 先梳理再执行

向用户用简短中文说明当前阶段，并按以下四段执行：

1. **识别目标**：确认 macOS 上的应用是 Google Antigravity，读取当前安装版本、应用路径、运行状态和可写性。若找不到应用或版本无法确认，停止，不猜版本。
2. **匹配与核验**：默认只使用项目 `antigravity-cn-community/Antigravity-Chinese-Localization` 的 GitHub Release；用当前版本精确查询 `v<当前版本>`，不要直接拿“最新发布”覆盖当前版本。必须下载 `app.asar` 和发布页的 `SHA256SUMS.txt`，核对 SHA-256 与文件大小。没有匹配版本、没有校验文件、哈希不一致或来源变更时停止并说明原因。
3. **备份与安装**：先退出 Antigravity（如果正在运行），将当前官方 `app.asar` 复制为带版本和日期的备份；再替换为已校验的补丁。不要删除原版、不要跨版本强行修改、不要要求用户提供密码。安装失败时优先恢复刚才的备份。
4. **启动与验收**：启动应用，重新读取实际 UI。至少检查首页、设置页和模型选择菜单；应看到“新建对话/设置/通用/界面布局/模型/查看使用额度”等中文或同等语义。只检查文件哈希不算完成。历史会话标题和 Gemini、Claude、GPT 等品牌名可保持英文，应在报告中区分。

## 推荐执行方式

先运行 `scripts/localize_antigravity.sh --check-only` 做只读检查；用户已明确要求安装时，再运行 `scripts/localize_antigravity.sh --install`。脚本会：

- 从 `kMDItemVersion` 或应用 Info.plist 读取版本；
- 从 GitHub Release 精确获取同版本的 `app.asar` 与 `SHA256SUMS.txt`；
- 下载后核对 SHA-256，再执行带版本日期的官方原版备份和替换；
- 启动 Antigravity，并输出备份路径、补丁路径、版本、哈希和下一步验收提示。

脚本只负责确定性文件操作；能使用桌面 UI 自动化时，必须继续用 [references/acceptance.md](references/acceptance.md) 的验收流程读取运行中的界面。没有 UI 自动化能力时，不要声称“已验收”，而要告诉用户需要手动打开首页、设置和模型菜单确认。

## 权限、停止和回滚

- 用户明确要求“帮我汉化”时，可执行本地备份、下载匹配 Release、替换应用资源并重启目标应用；这不授权修改其他应用或系统设置。
- macOS 权限不足、应用仍被占用、目标版本没有 Release、下载源跳转到非 GitHub、校验失败、版本字符串异常时停止，不绕过安全提示。
- 官方更新很可能覆盖汉化。下次运行时重新识别版本；不得复用上次的补丁哈希。
- 恢复时只使用明确列出的 `app.asar.backup-official-*` 文件，并先确认它属于同一应用路径；恢复后重启并检查应用能否启动。

## 交付报告必须包含

说明：当前版本、采用的 Release 标签和链接、校验结果、官方备份的绝对路径、安装结果、实际验收的页面和仍可能为英文的内容。安全表述只能说“来源和哈希已核对、代表性页面已验收”，不能承诺绝对无病毒。
