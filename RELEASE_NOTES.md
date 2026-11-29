## 局域网互传 v1.1.2

Windows 便携版单文件 exe，双击即用。同一 WiFi 下的手机、平板、其他电脑用浏览器打开窗口里显示的地址，就能像聊天一样互传文件、文字和链接。

### 本次更新

- **图标全面 3D 拟物化**：替换掉原来的 emoji，整套图标按薄荷绿 + 天蓝主色重绘
  - 设备头像：笔记本、手机、安卓机器人、显示器、通用用户
  - 文件类型：图片、视频、音频、压缩包、PDF、文档、表格、演示、安装包、代码、通用文件
  - 界面图标：搜索放大镜、聊天气泡、文件夹（拖拽上传区）、应用 logo
- 图标以 256px PNG 随包提供，通过 `/assets/icons/` 本地加载，不依赖外网
- 其余功能与 v1.1.1 一致：启动过渡动画、聊天式界面、聊天内发文件、搜索、未读提示、文件清单

### 使用

1. 下载本页附件 `LanShare-1.1.2-portable.exe`（约 106 MB）
2. 双击运行，先看到启动动画，随后进入聊天界面；窗口标题与顶部会显示本机局域网地址，例如 `192.168.0.105:8080`
3. 手机连同一 WiFi，浏览器输入该地址即可

> exe 未做代码签名，首次运行 SmartScreen 提示「未知发布者」时选「仍要运行」。
> 程序无鉴权，任何能访问该地址的人都能传 / 删文件，只建议在可信的家庭、办公室局域网使用。

### 说明

- 上传的文件存在 exe 同级的 `upload` 文件夹
- 文字与文件消息在内存中保留最近 200 条，重启后清空
- 文件消息只是「引用」共享文件，删掉文件后旧消息里的下载链接会失效

### English

Portable single-file Windows build. Run it, then open the address shown in the window from any phone, tablet or computer on the same WiFi.

**What's new in v1.1.2**

- **All icons are now 3D skeuomorphic artwork** instead of emoji, drawn in the same mint-green / sky-blue palette:
  - Device avatars: laptop, phone, android robot, monitor, generic user
  - File types: image, video, audio, archive, PDF, document, sheet, slides, package, code, generic
  - UI icons: search magnifier, chat bubble, folder (drop zone), app logo
- Icons ship as 256px PNGs inside the app under `/assets/icons/`, no external requests
- Everything else matches v1.1.1: startup transition, chat-style UI, send files from the chat, search, unread badge, shared file list

Unsigned binary: on SmartScreen choose "More info → Run anyway". No authentication — use it only on a trusted LAN. Messages are kept in memory (last 200) and cleared on restart.
