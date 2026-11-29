## 局域网互传 v1.1.0

Windows 便携版单文件 exe，双击即用。同一 WiFi 下的手机、平板、其他电脑用浏览器打开窗口里显示的地址，就能像聊天一样互传文件、文字和链接。

### 本次更新

- **全新聊天式界面**：自己发的绿色气泡靠右、对方白色气泡靠左，带头像（按设备名自动配色）、设备名与时间；消息少时贴着输入框，多了自动滚到底
- **顶部搜索框**：一个输入框同时过滤聊天消息和文件列表
- **聊天里直接发文件**：点左下角绿色「＋」选文件 → 先上传，再以一条文件消息发进聊天流，气泡里带文件名、大小和「下载 / 打开」
- **文件与聊天分开**：「文件」页签保留共享文件清单（文件名、大小、来自哪台设备、时间），可打开 / 下载 / 删除；文件列表与聊天记录互不干扰
- **实时更新 + 未读提示**：SSE 推送，其他设备一发这边立刻出现，不用刷新；停在文件页签时，「聊天」页签上会累积未读数字
- **拖拽 / 粘贴进聊天**：把文件拖进聊天区或直接 `Ctrl+V`，同样会发成文件消息

### 使用

1. 下载本页附件 `LanShare-1.1.0-portable.exe`（约 106 MB）
2. 双击运行，窗口标题与顶部会显示本机局域网地址，例如 `192.168.0.105:8080`
3. 手机连同一 WiFi，浏览器输入该地址即可

> exe 未做代码签名，首次运行 SmartScreen 提示「未知发布者」时选「仍要运行」。
> 程序无鉴权，任何能访问该地址的人都能传 / 删文件，只建议在可信的家庭、办公室局域网使用。

### 说明

- 上传的文件存在 exe 同级的 `upload` 文件夹
- 文字与文件消息在内存中保留最近 200 条，重启后清空
- 文件消息只是「引用」共享文件，删掉文件后旧消息里的下载链接会失效

### English

Portable single-file Windows build. Run it, then open the address shown in the window from any phone, tablet or computer on the same WiFi — now with a chat-style UI.

**What's new in v1.1.0**

- **Chat-style layout**: your messages in green bubbles on the right, others' in white on the left, with avatars (auto-coloured per device), device name and time
- **One search box** filters both messages and files
- **Send files from the chat**: the green "＋" uploads and then posts a file message with name, size, download / open
- **Files and chat stay separate**: the Files tab keeps the shared file list (name, size, uploader, time) with open / download / delete
- **Live updates + unread badge**: SSE push, no refresh; unread counts accumulate on the Chat tab while you are on Files
- **Drag & drop / paste into the chat** also sends a file message

Unsigned binary: on SmartScreen choose "More info → Run anyway". No authentication — use it only on a trusted LAN. Messages are kept in memory (last 200) and cleared on restart.
