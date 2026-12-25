# 隐私 · Privacy

PC Glance 没有账号、没有广告、没有统计，不会把你的任何信息发给我们或别人。设置和记录只存在你自己的电脑里：`%APPDATA%\PC Glance`、`%LOCALAPPDATA%\PC Glance` 和 `%ProgramData%\PC Glance`。

PC Glance has no account, no ads and no analytics. It never sends anything about you or your PC to us or to anyone else. Settings and history stay on your PC, in the three folders above.

## 什么时候会联网 · When it goes online

| 什么时候 / When | 连到哪 / Where | 为什么 / Why |
|---|---|---|
| 窗口或小组件开着时，每两秒 / every 2 seconds while the window or the widget shows | `1.1.1.1` (Cloudflare), port 443 | 测网络延迟，连上就断开，不发内容 / measures latency; nothing is sent |
| 打开软件目录时 / when you open the app catalog | `api.winstall.app`, `raw.githubusercontent.com`, `github.com`, `www.google.com/s2/favicons` | 下载软件图标 / app icons |
| 你点了安装或更新 / when you install or update something | `winget` (Microsoft) and that program's own servers | 下载你选的软件 / downloads what you chose |

它不会自动检查更新，新版本请到 GitHub 下载页看。
It does not check for updates by itself; new versions are on the GitHub releases page.

Parts of StellarHub that are not in the menu are still in the program. Their connections, all started by the user, are listed in the [original's privacy page](docs/stellarhub/PRIVACY.md).
