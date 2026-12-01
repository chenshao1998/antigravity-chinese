#!/bin/zsh
set -euo pipefail

repo='antigravity-cn-community/Antigravity-Chinese-Localization'
app='/Applications/Antigravity.app'
mode='check'

usage() { print "用法：$0 [--check-only|--install] [--app /path/Antigravity.app]"; }

while (( $# > 0 )); do
  case "$1" in
    --check-only) mode='check'; shift ;;
    --install) mode='install'; shift ;;
    --app) (( $# >= 2 )) || { usage; exit 2; }; app="$2"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) print -u2 "未知参数：$1"; usage; exit 2 ;;
  esac
done

resources="$app/Contents/Resources"
asar="$resources/app.asar"
[[ -d "$app" && -f "$asar" ]] || { print -u2 "找不到 Antigravity 或 app.asar：$app"; exit 1; }

version=$(mdls -raw -name kMDItemVersion "$app" 2>/dev/null | tr -d '"' || true)
if [[ -z "$version" || "$version" == '(null)' ]]; then
  version=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$app/Contents/Info.plist" 2>/dev/null || true)
fi
[[ "$version" =~ '^[0-9]+\.[0-9]+\.[0-9]+([.-].*)?$' ]] || { print -u2 "无法确认应用版本：$version"; exit 1; }

stage=$(mktemp -d /tmp/antigravity-cn-XXXXXX)
api="https://api.github.com/repos/$repo/releases/tags/v$version"
json="$stage/release.json"
curl -fL --retry 2 -H 'Accept: application/vnd.github+json' -H 'User-Agent: Codex-antigravity-localization' -o "$json" "$api"

read -r tag asset_url sums_url <<EOF
$(python3 - "$json" <<'PY'
import json, sys
with open(sys.argv[1], encoding='utf-8') as f:
    d=json.load(f)
assets={a['name']:a['browser_download_url'] for a in d.get('assets',[])}
print(d.get('tag_name',''), assets.get('app.asar',''), assets.get('SHA256SUMS.txt',''))
PY
)
EOF
[[ "$tag" == "v$version" && -n "$asset_url" && -n "$sums_url" ]] || { print -u2 "没有找到与 $version 完全匹配且带校验文件的 Release"; exit 1; }

patch="$stage/app.asar"
sums="$stage/SHA256SUMS.txt"
curl -fL --retry 2 -o "$patch" "$asset_url"
curl -fL --retry 2 -o "$sums" "$sums_url"
expected=$(awk '$2 == "app.asar" {print $1; exit}' "$sums")
actual=$(shasum -a 256 "$patch" | awk '{print $1}')
[[ -n "$expected" && "$expected" == "$actual" ]] || { print -u2 "SHA-256 校验失败：expected=$expected actual=$actual"; exit 1; }

print "目标应用：$app"
print "当前版本：$version"
print "匹配发布：$tag"
print "补丁哈希：$actual"
print "暂存目录：$stage"

if [[ "$mode" == 'check' ]]; then
  print '只读检查通过，未修改应用。'
  exit 0
fi

if pgrep -f '/Antigravity\.app/Contents/MacOS/' >/dev/null 2>&1; then
  print 'Antigravity 正在运行，尝试优雅退出后继续。'
  osascript -e 'tell application id "com.google.antigravity" to quit' >/dev/null 2>&1 || true
  for _ in {1..20}; do
    pgrep -f '/Antigravity\.app/Contents/MacOS/' >/dev/null 2>&1 || break
    sleep 1
  done
  if pgrep -f '/Antigravity\.app/Contents/MacOS/' >/dev/null 2>&1; then
    print -u2 'Antigravity 未能在安全等待时间内退出；未修改应用，请先保存工作并退出后重试。'
    exit 1
  fi
fi

backup="$resources/app.asar.backup-official-$version-$(date +%Y%m%d-%H%M%S)"
cp -p "$asar" "$backup"
cp -p "$patch" "$asar"
installed=$(shasum -a 256 "$asar" | awk '{print $1}')
if [[ "$installed" != "$actual" ]]; then
  print -u2 '安装后哈希不一致，尝试恢复备份。'
  cp -p "$backup" "$asar"
  exit 1
fi

open -a "$app"
print "安装完成：$asar"
print "官方原版备份：$backup"
print '下一步：重新读取运行中的首页、设置页和模型菜单，完成中文界面验收。'
