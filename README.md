# 陈少｜反重力自动汉化

**[下载最新版 2.1.1（macOS）](https://github.com/chenshao1998/antigravity-chinese/releases/download/v2.1.1/chenshao-antigravity-chinese-localization-v2.1.1-macOS.zip)** · [发布说明](https://github.com/chenshao1998/antigravity-chinese/releases/tag/v2.1.1) · [二代安装与升级指南](https://github.com/chenshao1998/antigravity-chinese/tree/v2)

2.1.1 支持对话右键菜单和子菜单汉化。第二代使用独立的中文启动器，保留 Google 原程序和签名。安装第二代请使用上方下载链接。

## 第一代（main 分支）

这是一个用于 macOS Google Antigravity 的 Codex Skill。

它会根据本机 Antigravity 版本，精确匹配汉化 Release，下载并核对 `app.asar` 和 `SHA256SUMS.txt`，备份官方资源，完成安装、重启和代表性界面验收。

## 安装

使用 Codex 内置安装器：

```bash
python3 ~/.codex/skills/.system/skill-installer/scripts/install-skill-from-github.py \
  --url https://github.com/chenshao1998/antigravity-chinese/tree/main
```

安装后重新打开 Codex，然后输入：

```text
请调用陈少反重力自动汉化 Skill，检查当前 Antigravity 版本并完成匹配汉化。
```

## 使用条件

- macOS
- 已安装 Google Antigravity
- 默认应用路径为 `/Applications/Antigravity.app`
- 当前版本存在完全匹配的汉化 Release
- 可以访问 GitHub

如果当前版本没有匹配的汉化包，Skill 会停止，不会跨版本强行安装。

## 文件说明

- `SKILL.md`：Skill 主规则
- `scripts/localize_antigravity.sh`：版本识别、下载、校验、备份和安装脚本
- `references/acceptance.md`：首页、设置页和模型菜单验收标准
- `agents/openai.yaml`：Codex 中显示的中文名称和默认提示词

## 安全边界

本仓库不包含任何用户聊天记录、账号信息、官方原版备份或已安装的 `app.asar`。汉化包由脚本按当前版本从指定 Release 下载，并在安装前核对 SHA-256。
