## 局域网互传 v1.0.0

Windows 便携版单文件 exe，双击即用。同一 WiFi 下的手机、平板、其他电脑用浏览器打开窗口里显示的地址，就能互传文件和文字 / 链接。

### 功能

- **文件互传**：点击 / 拖拽 / 粘贴上传，任意类型任意大小；图片、视频、音频、PDF、TXT、MD 可在线打开，其他可下载；支持删除
- **文字 / 链接**：聊天式消息流，SSE 实时推送，另一台设备发送后本机立刻出现，无需刷新；每条可一键复制，链接自动可点
- **省心细节**：单实例运行、端口被占用自动顺延、虚拟网卡（Hyper-V / WSL / VMware / VPN）自动过滤、跟随系统深色模式、断线自动重连

### 使用

1. 下载本页附件 `LanShare-1.0.0-portable.exe`（约 106 MB）
2. 双击运行，窗口标题栏与状态栏会显示本机局域网地址，例如 `192.168.0.105:8080`
3. 手机连同一 WiFi，浏览器输入该地址即可

> exe 未做代码签名，首次运行 SmartScreen 提示「未知发布者」时选「仍要运行」。
> 程序无鉴权，任何能访问该地址的人都能传 / 删文件，只建议在可信的家庭、办公室局域网使用。

### 说明

- 上传的文件存在 exe 同级的 `upload` 文件夹
- 文字消息在内存中保留最近 200 条，重启后清空

### English

Portable single-file Windows build. Run it, then open the address shown in the window from any phone, tablet or computer on the same WiFi.

- **Files**: upload by click / drag & drop / paste, any type and size; inline preview for images, video, audio, PDF, TXT, MD; download and delete supported
- **Text / links**: chat-style stream pushed over SSE — messages from other devices appear instantly without refreshing; one-click copy; clickable URLs
- Single instance, automatic port fallback, virtual adapters filtered out, dark mode, auto-reconnect

Unsigned binary: on SmartScreen choose "More info → Run anyway". No authentication — use it only on a trusted LAN.
