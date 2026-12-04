简体中文 | [English](README.en.md)

# 局域网互传 · LAN Share

一款跨平台桌面应用（Windows / macOS / Linux，Electron + Vue 3 + TypeScript + Element Plus）：本机运行后，同一局域网里的手机、平板、其他电脑用浏览器打开地址，就能互传文件、文字和链接，还能直接在浏览器里预览 Word、Excel、PPT、PDF 等常见文件。不需要装 Node、不需要装 Python、不需要登录任何账号。

<img src="build/icon.png" width="96" alt="icon">

## 下载

GitHub Release 同时提供三个平台：

| 平台 | 文件 | 说明 |
| --- | --- | --- |
| Windows | `LanShare-1.3.0-portable.exe` | 免安装便携版，x64 |
| macOS | `LanShare-1.3.0-mac-universal.dmg` | Intel / Apple 芯片通用（同时提供 zip） |
| Linux | `LanShare-1.3.0-linux-x64.AppImage` | 免安装 AppImage，x64 |

所有产物只作为 Release 附件提供，不入仓库。

## 特性

- **零配置**：打开应用即用，服务自动起在本机 8080 端口；Windows / macOS / Linux 同一套代码
- **Vue 3 + TypeScript + Element Plus**：前端用 Vue 单文件组件与 Vite 7 构建，输入框、弹窗、进度条、消息提示都来自 Element Plus；Electron 直接加载构建产物
- **多格式在线预览**：图片、视频、音频、PDF；Word（.docx）、Excel（.xlsx / .csv）、PPT（.pptx）；Markdown、纯文本、代码高亮、ZIP 目录。纯前端解析，文件不经过第三方服务
- **启动动画**：先出现带 logo 的启动画面，服务和窗口就绪后淡出、主界面淡入
- **3D 拟物图标**：设备头像（笔记本 / 手机 / 安卓机器人 / 显示器 / 用户）、文件类型（图片 / 视频 / 音频 / 压缩包 / PDF / 文档 / 表格 / 演示 / 安装包 / 代码）、搜索 / 聊天 / 文件夹均换成 3D 质感图标
- **聊天式界面**：绿色气泡是自己、白色是对方，带头像、设备名与时间；顶部搜索框同时过滤消息和文件
- **文件互传**：任意类型、支持多选；聊天里的绿色「＋」把文件发成一条文件消息（带预览 / 下载），「文件」页签是一份共享文件清单
- **实时同步**：SSE 推送，另一台设备一发送这边立刻出现，无需刷新；停在文件页签时新消息会显示未读数字
- **文字 / 链接**：Enter 发送、Shift+Enter 换行，链接自动可点，每条消息一键复制
- **跨设备**：同一 WiFi 下的手机、平板、其他电脑，浏览器直连
- **夜间模式**：页签右侧的月亮 / 太阳按钮一键切换日间与夜间主题，选择会记在本地；首次打开默认跟随系统深浅色
- **赞赏我**：页签右侧的「赞赏我」按钮打开微信 / 支付宝收款码弹窗，二维码可点击放大
- **界面缩放**：桌面端支持 `Ctrl + +` / `Ctrl + -` / `Ctrl + 0`，主键盘和小键盘加号均可，行为与网页端一致
- **细节**：单实例运行、端口被占用自动顺延、虚拟网卡（Hyper-V / WSL / VMware / VPN）自动过滤、断线自动重连

## 快速开始

**Windows**

1. 从 [Releases](https://github.com/Yangshengyi035717/lan-share/releases) 下载 `LanShare-1.3.0-portable.exe`（约 110 MB）
2. 双击运行（免安装；首次运行 SmartScreen 提示「未知发布者」时选「仍要运行」）
3. 窗口标题栏与状态栏会显示本机局域网地址，例如 `192.168.0.105:8080`
4. 手机连同一个 WiFi，浏览器输入这个地址即可

**macOS**

1. 下载 `LanShare-1.3.0-mac-universal.dmg`，打开后把「局域网互传」拖进 Applications
2. 应用未签名，首次启动请右键点应用选「打开」；若提示已损坏，在终端执行：
   `xattr -cr "/Applications/局域网互传.app"`
3. 窗口顶部会显示局域网地址，手机浏览器打开即可

**Linux**

1. 下载 `LanShare-1.3.0-linux-x64.AppImage`
2. 赋予执行权限并运行：
   `chmod +x LanShare-1.3.0-linux-x64.AppImage && ./LanShare-1.3.0-linux-x64.AppImage`
3. 若系统缺少 FUSE，可安装 `libfuse2`，或加 `--appimage-extract-and-run` 参数运行

## 使用说明

**💬 聊天页签（默认）**

- 底部输入框打字：`Enter` 发送、`Shift+Enter` 换行
- 点左下角绿色「＋」选文件 → 先上传，再以一条文件消息（文件名、大小、下载 / 打开）发进聊天流
- 也能把文件拖进聊天区，或直接 `Ctrl+V` 粘贴文件，效果相同
- 气泡：自己绿色靠右、对方白色靠左，带头像（按设备名自动配色）、设备名与时间；每条消息可「复制」
- 其他设备发来的消息实时出现，不用刷新；停在文件页签时，「聊天」上会累积未读数字

**📁 文件页签**

- 共享文件清单：文件名、大小、来自哪台设备、上传时间；带 3D 文件类型图标
- 每个文件都可以「预览」「下载」「删除」；预览不下载原文件，直接读取局域网里的数据
- 顶部虚线框点击或拖拽上传（这里上传只入库，不往聊天里发消息）
- 删除会二次确认，删除后所有设备列表同步刷新

**👀 在线预览**

预览弹窗按格式自动选择渲染方式：

| 类型 | 支持格式 | 渲染方式 |
| --- | --- | --- |
| 图片 | png / jpg / gif / webp / svg / bmp / avif | 原生图片，点击放大 |
| 视频 / 音频 | mp4 / webm / mov / mp3 / wav / m4a / flac 等 | 原生播放器 |
| PDF | pdf | 浏览器内置 PDF 查看器 |
| Word | docx | docx-preview 排版渲染 |
| Excel | xlsx / xls / csv | SheetJS 解析，多工作表切换 |
| PPT | pptx | pptx-preview 渲染；不兼容版式自动降级为逐页文字大纲 |
| 文本 | txt / log / json / xml / yaml / 配置文件 | 等宽字体展示 |
| Markdown | md / markdown | 渲染标题、列表、表格、代码块，DOMPurify 清洗 |
| 代码 | js / ts / py / go / java / sql / html / css 等 | highlight.js 语法高亮 |
| 压缩包 | zip | 列出包内文件目录 |
| 旧版 Office | doc / xls / ppt | 提示下载后用 Office / WPS 打开 |

超过预览上限的大文件（文本 1.5 MB、Office 60–80 MB、ZIP 150 MB）会提示直接下载，避免把浏览器内存打满。

**其他**

- 顶部点局域网地址（如 `192.168.0.105:8080`）可一键复制，方便发到手机
- 菜单「局域网互传 → 复制局域网访问地址」同样可复制
- 菜单「局域网互传 → 打开文件存放文件夹」直接打开上传目录

## 文件与消息存在哪

- 文件：Windows 便携版在 exe 同级的 `upload` 文件夹；macOS / Linux 会写入用户数据目录 `.../局域网互传/upload`（macOS 为 `~/Library/Application Support/`，Linux 为 `~/.config/`）。若目录不可写（例如放进 Program Files），回退到用户数据目录
- 消息：内存中保留最近 200 条，重启程序后清空（纯局域网互传，不做历史归档）

## 目录结构

```
lan-share-electron/
├── main.js            # Electron 主进程：启动画面、开窗、菜单、单实例、端口选择、存储目录
├── splash.html        # 启动动画（logo 光晕 + 旋转光弧 + 进度条）
├── assets/icons/      # 3D 拟物图标（设备头像、文件类型、界面图标）
├── assets/donate/     # 微信赞赏码、支付宝收款码
├── server.js          # Express 后端：上传/下载/预览/删除/消息/SSE（也可单独 node 运行）
├── index.html         # Vite 入口 + 首帧启动遮罩
├── vite.config.ts     # Vite 构建配置（产物输出到 renderer/）
├── src/               # Vue 3 + TypeScript 前端源码
│   ├── App.vue        # 状态中心：SSE、未读数、搜索、预览
│   ├── components/    # 顶栏、聊天、消息气泡、文件页签、预览弹窗
│   ├── preview/       # 格式识别与高亮注册
│   ├── styles/        # IM 外观 + 预览样式
│   └── main.ts        # 挂载 Element Plus / 深色模式 / 设备名
├── renderer/          # Vite 构建产物（已 gitignore，打包时生成）
├── test-api.js        # 后端接口自测脚本
├── ui-test.js         # 基于 DevTools 协议的 UI 端到端自测
├── ui-shot.js         # 可选：灌演示数据并按桌面/手机宽度截图
├── build/icon.png     # 应用图标
└── dist/              # 打包产物目录（本地生成，已 gitignore，不入库）
```

## 从源码运行 / 重新打包

```powershell
npm install                # 首次安装依赖
npm run dev                # 另开终端先跑 node server.js，再跑 Vite；浏览器打开 5173/app/ 调前端（/api、/assets 已代理到 8080）
npm run build:renderer     # vue-tsc 类型检查 + Vite 构建到 renderer/
npm start                  # 构建后跑 Electron
npm run dist               # 打 Windows 便携版 exe（= dist:win）
npm run dist:win           # 打 Windows 便携版 exe → dist/
npm run dist:mac           # 打 macOS universal dmg + zip（需在 macOS 上跑）
npm run dist:linux         # 打 Linux x64 AppImage（需在 Linux 上跑）
npm run dist:installer     # 打 Windows NSIS 安装包
```

> 三平台打包在 GitHub Actions 的矩阵里执行：`windows-latest` / `macos-latest` / `ubuntu-latest`，产物统一汇总到一个 Release。macOS 与 Linux 产物需要在对应系统上构建，不能从 Windows 交叉打包。

单独起后端（不套 Electron 壳）：

```powershell
npm run build:renderer     # 首次需要先生成 renderer/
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
| POST | `/api/upload?name=xxx&from=设备名` | 流式上传（先写 `.part` 再改名，`from` 可选） |
| GET | `/api/download?name=xxx` | 下载（`Content-Disposition: attachment`） |
| GET | `/api/preview?name=xxx` | 在线预览（inline，支持 Range，供浏览器原生播放/翻页） |
| DELETE | `/api/file?name=xxx` | 删除文件 |
| GET | `/api/messages` | 消息历史（最近 200 条） |
| POST | `/api/messages` | 发文本 `{ text, from }` 或文件消息 `{ type: "file", name, from }` |
| DELETE | `/api/messages` | 清空消息 |
| GET | `/api/events` | SSE：文件列表、消息历史、新消息推送 |

## 常见问题

**手机打不开地址？**
先确认两台设备在同一个 WiFi；再检查 Windows 防火墙是否放行——首次运行弹出提示时选「允许访问」，或到防火墙里给该程序放行「专用网络」。若 8080 被占用，程序会自动改用 8081/8082…，以窗口标题栏显示的端口为准。

**提示未知发布者 / 无法打开？**

Windows exe 未做代码签名，SmartScreen 会拦一下，选「仍要运行」。macOS 版同样未签名：右键应用选「打开」，或执行 `xattr -cr "/Applications/局域网互传.app"`；Linux AppImage 记得先 `chmod +x`。

**安全吗？**
没有鉴权，任何能访问该地址的人都能传/删文件，只建议在家庭、办公室这类可信局域网使用；不要在公共 WiFi 上开着。

## 技术栈

Electron 45（主进程 + Chromium 渲染）、Express 4（上传 / 下载 / SSE）、Vue 3 + TypeScript + Element Plus、Vite 7、docx-preview / SheetJS / pptx-preview / marked / DOMPurify / highlight.js / JSZip。打包使用 electron-builder：Windows portable、macOS universal dmg/zip、Linux x64 AppImage。无数据库、无外部服务依赖。

## License

MIT
