## 局域网互传 v1.3.0

新增「赞赏我」模块：页签右侧按钮打开微信 / 支付宝收款码弹窗，二维码点击即可放大。继续提供 **Windows / macOS / Linux** 三平台产物。

### 下载

| 平台 | 文件 | 说明 |
| --- | --- | --- |
| Windows | `LanShare-1.3.0-portable.exe` | 免安装便携版，x64 |
| macOS | `LanShare-1.3.0-mac-universal.dmg` | Intel / Apple 芯片通用；另附 zip |
| Linux | `LanShare-1.3.0-linux-x64.AppImage` | 免安装 AppImage，x64 |

### 本次更新

- **新增「赞赏我」入口**：位于页签右侧、夜间模式按钮旁，浅色与深色主题都已适配
- **微信 / 支付宝双收款码**：弹窗内并排展示，二维码可点击全屏放大，方便手机扫码
- **桌面与手机布局**：宽屏双列展示，窄屏自动改为上下排列，弹窗内部可滚动
- 保留 v1.2.2 的 `Ctrl + +` / `Ctrl + -` / `Ctrl + 0` 缩放修复，以及 Vue 3 + TypeScript + Element Plus 界面、文件 / 文字入口、SSE 实时刷新、多格式在线预览、3D 图标、启动动画、夜间模式

### 使用

**Windows**：下载 exe，双击运行；首次 SmartScreen 提示「未知发布者」时选「仍要运行」。

**macOS**：下载 dmg，把「局域网互传」拖进 Applications。应用未签名，首次启动请右键点应用选「打开」；若提示已损坏，执行：

```bash
xattr -cr "/Applications/局域网互传.app"
```

**Linux**：下载 AppImage，赋权后运行：

```bash
chmod +x LanShare-1.3.0-linux-x64.AppImage
./LanShare-1.3.0-linux-x64.AppImage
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

This release adds a "Support me" module with WeChat and Alipay donation QR codes, and continues to ship **Windows, macOS and Linux** builds.

**Downloads**

| Platform | File | Notes |
| --- | --- | --- |
| Windows | `LanShare-1.3.0-portable.exe` | Portable, x64 |
| macOS | `LanShare-1.3.0-mac-universal.dmg` | Universal for Intel and Apple Silicon; zip also attached |
| Linux | `LanShare-1.3.0-linux-x64.AppImage` | AppImage, x64 |

**What's new in v1.3.0**

- **New "Support me" entry** next to the tabs and theme button, styled for both light and dark themes
- **WeChat and Alipay QR codes** shown side by side, click either one to open a full-screen preview for easier scanning
- **Desktop and mobile layouts**: two columns on wide screens, stacked on narrow screens with a scrollable dialog body
- Keeps the v1.2.2 `Ctrl + +` / `Ctrl + -` / `Ctrl + 0` zoom fix, plus the Vue 3 + TypeScript + Element Plus UI, file/text entries, SSE live updates, multi-format preview, 3D icons, startup animation and dark mode

**How to run**

- **Windows**: download the exe and double-click it; choose "More info → Run anyway" if SmartScreen warns.
- **macOS**: open the dmg and drag the app into Applications. It is unsigned; on first launch right-click and choose Open, or run:
  `xattr -cr "/Applications/局域网互传.app"`
- **Linux**:
  `chmod +x LanShare-1.3.0-linux-x64.AppImage && ./LanShare-1.3.0-linux-x64.AppImage`
  If FUSE is missing, install `libfuse2` or run with `--appimage-extract-and-run`.

The window shows the LAN address, e.g. `192.168.0.105:8080`. Open it from any device on the same WiFi.

> No authentication: anyone who can reach the address can upload or delete files. Use it only on a trusted LAN.

**Notes**

- Windows portable stores files in `upload` next to the exe; macOS / Linux use the user data directory
- Messages are kept in memory (last 200) and cleared on restart
- File messages reference shared files; deleting the file breaks old download links
- Preview streams over the LAN from the host PC; files never pass through a third-party service
