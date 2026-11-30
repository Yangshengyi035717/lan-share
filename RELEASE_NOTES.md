## 局域网互传 v1.2.2

本版本修复桌面端 `Ctrl + +` 缩放快捷键不生效的问题，同时继续发布 **Windows / macOS / Linux** 三个平台产物。

### 下载

| 平台 | 文件 | 说明 |
| --- | --- | --- |
| Windows | `LanShare-1.2.2-portable.exe` | 免安装便携版，x64 |
| macOS | `LanShare-1.2.2-mac-universal.dmg` | Intel / Apple 芯片通用；另附 zip |
| Linux | `LanShare-1.2.2-linux-x64.AppImage` | 免安装 AppImage，x64 |

### 本次更新

- **修复 `Ctrl + +` 无法放大**：桌面端此前只注册了 `Ctrl + =`，而实际按 `Ctrl + +` 时发送的是 `Ctrl + Shift + =`；现已在 Electron 主进程统一处理主键盘 `+` / `=`、小键盘 `+` 以及 `Ctrl + -`、`Ctrl + 0`
- **网页端行为保持一致**：同一地址在浏览器中仍使用浏览器自带缩放，桌面端快捷键行为与网页端对齐
- 其余功能与 v1.2.1 保持一致：Vue 3 + TypeScript + Element Plus 界面、文件 / 文字两个入口、SSE 实时刷新、多格式在线预览、3D 拟物图标、启动动画、夜间模式开关

### 使用

**Windows**：下载 exe，双击运行；首次 SmartScreen 提示「未知发布者」时选「仍要运行」。

**macOS**：下载 dmg，把「局域网互传」拖进 Applications。应用未签名，首次启动请右键点应用选「打开」；若提示已损坏，执行：

```bash
xattr -cr "/Applications/局域网互传.app"
```

**Linux**：下载 AppImage，赋权后运行：

```bash
chmod +x LanShare-1.2.2-linux-x64.AppImage
./LanShare-1.2.2-linux-x64.AppImage
```

若缺少 FUSE，可安装 `libfuse2`，或加 `--appimage-extract-and-run` 运行。

启动后窗口标题与顶部会显示本机局域网地址，例如 `192.168.0.105:8080`；手机连同一 WiFi，浏览器输入该地址即可。

> 程序无鉴权，任何能访问该地址的人都能传 / 删文件，只建议在可信的家庭、办公室局域网使用。

### 说明

- Windows 便携版文件存在 exe 同级的 `upload`；macOS / Linux 写入用户数据目录
- 文字与文件消息在内存中保留最近 200 条，重启后清空
- 文件消息只是「引用」共享文件，删掉文件后旧消息里的下载链接会失效
- 预览通过局域网从运行程序的电脑读取，文件不经过任何第三方服务

### English

This release fixes the desktop `Ctrl + +` zoom shortcut and continues to ship **Windows, macOS and Linux** builds.

**Downloads**

| Platform | File | Notes |
| --- | --- | --- |
| Windows | `LanShare-1.2.2-portable.exe` | Portable, x64 |
| macOS | `LanShare-1.2.2-mac-universal.dmg` | Universal for Intel and Apple Silicon; zip also attached |
| Linux | `LanShare-1.2.2-linux-x64.AppImage` | AppImage, x64 |

**What's new in v1.2.2**

- **Fixed `Ctrl + +` zoom**: the desktop build previously only registered `Ctrl + =`, while pressing `Ctrl + +` actually sends `Ctrl + Shift + =`. The Electron main process now handles main-keyboard `+` / `=`, numpad `+`, `Ctrl + -` and `Ctrl + 0`
- **Matches browser behavior**: the same address still uses the browser's native zoom on the web, while desktop shortcuts now behave the same way
- Everything else matches v1.2.1: Vue 3 + TypeScript + Element Plus UI, separate file and text entries, SSE live updates, multi-format preview, 3D icons, startup animation and dark mode switch

**How to run**

- **Windows**: download the exe and double-click it; choose "More info → Run anyway" if SmartScreen warns.
- **macOS**: open the dmg and drag the app into Applications. It is unsigned; on first launch right-click and choose Open, or run:
  `xattr -cr "/Applications/局域网互传.app"`
- **Linux**:
  `chmod +x LanShare-1.2.2-linux-x64.AppImage && ./LanShare-1.2.2-linux-x64.AppImage`
  If FUSE is missing, install `libfuse2` or run with `--appimage-extract-and-run`.

The window shows the LAN address, e.g. `192.168.0.105:8080`. Open it from any device on the same WiFi.

> No authentication: anyone who can reach the address can upload or delete files. Use it only on a trusted LAN.

**Notes**

- Windows portable stores files in `upload` next to the exe; macOS / Linux use the user data directory
- Messages are kept in memory (last 200) and cleared on restart
- File messages reference shared files; deleting the file breaks old download links
- Preview streams over the LAN from the host PC; files never pass through a third-party service
