## 局域网互传 v1.1.1

Windows 便携版单文件 exe，双击即用。同一 WiFi 下的手机、平板、其他电脑用浏览器打开窗口里显示的地址，就能像聊天一样互传文件、文字和链接。

### 本次更新

- **启动过渡动画**：双击后先出现带 logo 的启动画面（呼吸光晕 + 旋转光弧 + 进度光条），服务和窗口就绪后淡出，主界面同时淡入，不再是一段空白等待
- 网页端（手机 / 其他电脑）打开时也有一层轻量加载遮罩，页面就绪后自动淡出
- 设置 `LANSHARE_SPLASH_MS` 环境变量可调整启动画面最短停留时间（默认 1100ms）
- 其余功能与 v1.1.0 一致：聊天式界面、聊天内发文件、搜索、未读提示、文件清单

### 使用

1. 下载本页附件 `LanShare-1.1.1-portable.exe`（约 106 MB）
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

**What's new in v1.1.1**

- **Startup transition**: a splash screen with the logo (breathing halo, spinning arc, progress bar) appears first, then fades out as the main window fades in — no more blank wait
- Browser clients get a lightweight loading overlay that fades out once the page is ready
- Set `LANSHARE_SPLASH_MS` to change the minimum splash duration (default 1100 ms)
- Everything else matches v1.1.0: chat-style UI, send files from the chat, search, unread badge, shared file list

Unsigned binary: on SmartScreen choose "More info → Run anyway". No authentication — use it only on a trusted LAN. Messages are kept in memory (last 200) and cleared on restart.
