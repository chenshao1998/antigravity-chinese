#!/bin/zsh
set -euo pipefail
umask 077
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
unset NODE_OPTIONS NODE_PATH
root=${0:A:h:h}
engine="$root/assets/engine"
name='Antigravity 中文版.app'
dest="$HOME/Applications/$name"
id=local.chenshao.antigravity.zh-launcher
base="$HOME/Library/Application Support/Chenshao Antigravity"
mode=${1:---check-only}
if [[ -n "${ANTIGRAVITY_APP_PATH:-}" && "$mode" != --uninstall && "$mode" != --glossary ]]; then
  print -u2 '检测到自定义应用路径，请先确认启动目标再处理。'
  exit 2
fi
die(){ print -u2 -- "$*"; exit 1; }
usage(){ print '用法：--check-only | --install | --launch | --uninstall | --check-package | --glossary [list|pending|add|review|remove|undo]'; }
check_launcher(){
  [[ ! -L "$1" && -d "$1" ]] && /usr/bin/codesign --verify --strict --deep "-R=identifier \"$id\"" "$1" || die "启动器签名或标识不符，已保留原文件：$1"
}
launcher_active(){
  local commands
  commands=$(/bin/ps -axww -o comm=) || die '无法判断中文启动器状态，保留原文件。'
  /usr/bin/grep -Fqx "$dest/Contents/MacOS/ZhLauncher" <<< "$commands"
}
archive_launcher(){
  check_launcher "$dest"
  launcher_active && die '请先正常退出中文模式下的反重力，再操作启动器。'
  mkdir -p "$base/backups"
  previous=$(mktemp -d "$base/backups/launcher.XXXXXXXX")/launcher.backup
  mv "$dest" "$previous"
  print "原启动器已保留到 $previous"
}
case "$mode" in
  -h|--help) usage; exit 0;;
  --uninstall) (( $# == 1 )) || exit 2
    if [[ -e "$dest" ]]; then archive_launcher; fi
    print '已停用本用户的中文启动器，保留官方应用和个人词典。'; exit 0;;
  --glossary) shift; exec node "$root/scripts/glossary.cjs" "$@";;
  --install|--launch|--check-only|--check-package) (( $# <= 1 )) || { usage; exit 2; };;
  *) usage; exit 2;;
esac
[[ "$(uname -s)" == Darwin ]] || die '仅适用于 macOS。'
app=/Applications/Antigravity.app
if [[ -d "$HOME/Applications/Antigravity.app" ]]; then
  [[ ! -d "$app" ]] || die '检测到两个原版，先确认实际使用的应用路径，保留两份。'
  app="$HOME/Applications/Antigravity.app"
fi
asar="$app/Contents/Resources/app.asar"
[[ -f "$asar" ]] || die "缺少官方应用或 app.asar：$app"
version=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$app/Contents/Info.plist")
[[ "$version" =~ '^[0-9]+\.[0-9]+\.[0-9]+$' ]] || die "无法识别正式版本：$version"
print "反重力 $version  $app"
shasum -a 256 "$asar"
if pgrep -f '/Antigravity\.app/Contents/MacOS/Antigravity([[:space:]]|$)' >/dev/null; then print '反重力正在运行。安装不会退出应用。'; fi
/usr/bin/codesign --verify --deep --strict '-R=identifier "com.google.antigravity" and anchor apple generic and certificate leaf[subject.OU] = "EQHXZ8M8AV"' "$app" || die 'Google 签名异常。请先恢复同版本原版或重新安装官方应用。'
/usr/sbin/spctl --assess --type execute "$app" || die 'macOS 未通过安全检查，请先检查原版应用。'
print 'Google 签名及 macOS 评估通过'
if [[ "$mode" == --check-package ]]; then exec python3 "$root/scripts/check-package.py" "$version"; fi
node -e 'const [a,b]=process.versions.node.split(".").map(Number);if(a<18||a===18&&b<18)process.exit(1)' || die '需要 Node.js 18.18 或更高版本'
(cd "$engine" && shasum -a 256 --quiet -c SHA256SUMS) || die '随附引擎校验失败，请恢复完整 Skill。'
node -e 'const p=process.argv[1];const {dictionary}=require(p+"/dictionary");const g=require(p+"/glossary").readGlossary(true); console.log("本地词典",Object.keys(dictionary).length,"条，个人增补",Object.keys(g).length,"条")' "$engine/src"
if [[ -e "$dest" || -L "$dest" ]]; then check_launcher "$dest"; print "已安装 $dest"
  if ! diff -qr "$engine/src" "$dest/Contents/Resources/src" >/dev/null || ! cmp -s "$engine/macos-launcher/helper.js" "$dest/Contents/Resources/helper.js"; then
    print '已安装的引擎与当前 Skill 版本不同，请运行 --install 更新。'
    [[ "$mode" == --install ]] || exit 4
  fi
fi
case "$mode" in
  --launch)
    [[ -d "$dest" ]] || die "请先用 --install 安装中文启动器。"
    check_launcher "$dest"
    exec /usr/bin/open "$dest";;
  --check-only)
    print '只读检查完成。中文效果须从中文启动器进入后确认。'; exit 0;;
esac
[[ "$(sw_vers -productVersion | cut -d. -f1)" -ge 13 ]] || die '构建需要 macOS 13 或更新版本'
xcrun --find swiftc >/dev/null || die '构建需要 Xcode 命令行工具'
if [[ -e "$dest" ]] && launcher_active; then
  die '中文启动器正在运行，先保存工作并正常退出中文模式，暂不重复构建。'
fi
mkdir -p "$HOME/Applications"
stage=$(mktemp -d "$HOME/Applications/.chenshao-zh.XXXXXXXX")
previous=''
placed=0
cleanup(){
  local rc=$?
  if (( rc != 0 && placed == 1 )) && [[ -e "$dest" ]]; then
    mkdir -p "$base/backups"
    mv "$dest" "$(mktemp -d "$base/backups/rejected.XXXXXXXX")/launcher.backup"
  fi
  if [[ ! -e "$dest" && -n "$previous" && -d "$previous" ]]; then mv "$previous" "$dest"; fi
  rm -rf -- "$stage"
}
trap cleanup EXIT
/bin/bash "$engine/macos-launcher/build.sh" "$stage"
check_launcher "$stage/$name"
if [[ -e "$dest" ]]; then archive_launcher; fi
mv "$stage/$name" "$dest"
placed=1
check_launcher "$dest"
print "安装完成 $dest"
print '请双击中文启动器或执行 --launch，核对实际中文菜单。'
