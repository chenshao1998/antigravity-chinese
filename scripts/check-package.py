"""Only fetch metadata for the optional exact-version route."""
import json, re, sys, urllib.error, urllib.request

repo = "antigravity-cn-community/Antigravity-Chinese-Localization"
version = sys.argv[1]
if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+",version):
    sys.exit("无效版本")
tag = "v" + version
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None
try:
    url = f"https://api.github.com/repos/{repo}/releases/tags/{tag}"
    with urllib.request.build_opener(NoRedirect).open(url, timeout=15) as response:
        release = json.load(response)
    if release["tag_name"] != tag or release["draft"] or release["prerelease"]:
        sys.exit("版本不符或非正式发布")
    assets = {a["name"]:a for a in release["assets"]}
    for name in ("app.asar","SHA256SUMS.txt"):
        expected = f"https://github.com/{repo}/releases/download/{tag}/{name}"
        if name not in assets or assets[name]["browser_download_url"] != expected or assets[name]["size"] <= 0:
            sys.exit("包或校验文件缺失，或来源不符")
    print(f"找到同版资源 https://github.com/{repo}/releases/tag/{tag}，仅核对元数据，尚未下载或安装。")
except urllib.error.HTTPError as error:
    if error.code == 404:
        print(f"没有查到 {tag} 的公开发布包，仍可使用本地中文启动器。")
        sys.exit(3)
    sys.exit(f"GitHub HTTP {error.code}，无法判断发布状态。")
except (ValueError, KeyError, TypeError, OSError) as error:
    sys.exit(f"网络或响应异常，无法判断是否有包。{type(error).__name__}")
