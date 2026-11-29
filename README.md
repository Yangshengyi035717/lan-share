简体中文 | [English](README.en.md)

# 局域网互传 · LAN Share

一款单文件 Windows 桌面应用（Electron）：本机双击运行，同一局域网里的手机、平板、其他电脑用浏览器打开地址，就能互传文件和文字/链接。不需要装 Node、不需要装 Python、不需要登录任何账号。

<img src="build/icon.png" width="96" alt="icon">

## 下载

从 [Releases](https://github.com/Yangshengyi035717/lan-share/releases) 下载 `LanShare-1.0.0-portable.exe`（exe 只作为发布附件提供，不入仓库）。

## 特性

- **零配置**：双击 exe 即用，服务自动起在本机 8080 端口
- **文件互传**：任意类型、任意大小、支持多选；点击选择 / 拖拽 / 直接粘贴文件；列表内可在线打开（图片、视频、音频、PDF、TXT、MD）或下载、删除
- **文字 / 链接**：聊天式消息流，实时推送（SSE），**另一台设备一发送这边立刻出现，无需刷新**；每条消息可一键复制，链接自动可点
- **跨设备**：同一 WiFi 下的手机、平板、其他电脑，浏览器直连
- **细节**：单实例运行、端口被占用自动顺延、虚拟网卡（Hyper-V / WSL / VMware / VPN）自动过滤、跟随系统深色模式、断线自动重连

## 快速开始

1. 从 [Releases](https://github.com/Yangshengyi035717/lan-share/releases) 下载 `LanShare-1.0.0-portable.exe`（约 106 MB）
2. 双击运行（免安装；首次运行 SmartScreen 提示「未知发布者」时选「仍要运行」）
3. 窗口标题栏与状态栏会显示本机局域网地址，例如 `192.168.0.105:8080`
4. 手机连同一个 WiFi，浏览器输入这个地址即可

## 使用说明

**📁 文件互传页签**

- 点击虚线框选文件，或把文件拖进去，或在页面里直接 `Ctrl+V` 粘贴文件
- 上传带实时进度条；完成后进入「共享文件」列表
- 「打开」只对可预览的格式显示（图片 / 视频 / 音频 / PDF / TXT / MD），其他走「下载」
- 删除会二次确认，删除后所有设备列表同步刷新

**💬 文字 / 链接页签**

- 输入文字或链接，`Enter` 发送、`Shift+Enter` 换行
- 消息按气泡展示，自己发的靠右、对方靠左，带设备标识与时间
- 每条消息右下角有「复制」，链接会自动变成可点击
- 切到文件页签时若来了新消息，文字页签右上角会亮小红点

**其他**

- 菜单「局域网互传 → 复制局域网访问地址」一键复制地址，方便发给手机
- 菜单「局域网互传 → 打开文件存放文件夹」直接打开上传目录

## 文件与消息存在哪

- 文件：便携版在 exe 同级的 `upload` 文件夹；若该目录不可写（例如放进 Program Files），回退到 `%APPDATA%\局域网互传\upload`
- 消息：内存中保留最近 200 条，重启程序后清空（纯局域网互传，不做历史归档）

## 目录结构

```
lan-share-electron/
├── main.js            # Electron 主进程：开窗、菜单、单实例、端口选择、存储目录
├── server.js          # Express 后端：上传/下载/预览/删除/消息/SSE（也可单独 node 运行）
├── index.html         # 前端页面：两个页签 + 消息流
├── test-api.js        # 后端接口自测脚本
├── ui-test.js         # 基于 DevTools 协议的 UI 端到端自测
├── build/icon.png     # 应用图标
└── dist/              # 打包产物目录（本地生成，已 gitignore，不入库）
```

## 从源码运行 / 重新打包

```powershell
npm install                # 首次安装依赖
npm start                  # 开发模式直接跑 Electron
npm run dist               # 打便携版单文件 exe → dist/
npm run dist:installer     # 打 NSIS 安装包
```

单独起后端（不套 Electron 壳）：

```powershell
node server.js             # 默认 8080，被占用自动顺延
node test-api.js           # 另开终端跑接口自测
```

国内网络建议先设镜像再打包：

```powershell
$env:ELECTRON_MIRROR='https://npmmirror.com/mirrors/electron/'
$env:ELECTRON_BUILDER_BINARIES_MIRROR='https://npmmirror.com/mirrors/electron-builder-binaries/'
```

## HTTP 接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/` | 前端页面 |
| GET | `/api/info` | 端口、局域网地址、存储目录 |
| GET | `/api/files` | 文件列表 |
| POST | `/api/upload?name=xxx` | 流式上传（先写 `.part` 再改名） |
| GET | `/api/download?name=xxx` | 下载（`Content-Disposition: attachment`） |
| GET | `/api/preview?name=xxx` | 在线预览（inline） |
| DELETE | `/api/file?name=xxx` | 删除文件 |
| GET | `/api/messages` | 消息历史（最近 200 条） |
| POST | `/api/messages` | 发送消息 `{ text, from }` |
| DELETE | `/api/messages` | 清空消息 |
| GET | `/api/events` | SSE：文件列表、消息历史、新消息推送 |

## 常见问题

**手机打不开地址？**
先确认两台设备在同一个 WiFi；再检查 Windows 防火墙是否放行——首次运行弹出提示时选「允许访问」，或到防火墙里给该程序放行「专用网络」。若 8080 被占用，程序会自动改用 8081/8082…，以窗口标题栏显示的端口为准。

**提示未知发布者？**
exe 未做代码签名，SmartScreen 会拦一下，选「仍要运行」。

**安全吗？**
没有鉴权，任何能访问该地址的人都能传/删文件，只建议在家庭、办公室这类可信局域网使用；不要在公共 WiFi 上开着。

## 技术栈

Electron 45（主进程 + Chromium 渲染）、Express 4、Server-Sent Events、原生 HTML/CSS/JS，无数据库、无外部服务依赖。

## License

MIT
