## 局域网互传 v1.2.0

Windows 便携版单文件 exe，双击即用。同一 WiFi 下的手机、平板、其他电脑用浏览器打开窗口里显示的地址，就能像聊天一样互传文件、文字和链接；现在还能直接在浏览器里预览 Word、Excel、PPT、PDF 等常见文件。

### 本次更新

- **前端重构为 Vue 3 + TypeScript + Element Plus**
  - 使用 Vue 单文件组件拆分顶栏、聊天、消息气泡、文件页签和预览弹窗
  - 输入框、按钮、弹窗、进度条、消息提示统一换成 Element Plus 组件
  - Vite 7 构建，TypeScript 严格模式类型检查；Electron 直接加载构建产物
  - 原有 IM 布局、绿白气泡、文件 / 文字两个入口、SSE 实时刷新、启动动画、3D 拟物图标全部保留
- **新增在线预览**
  - 图片、视频、音频：原生查看器 / 播放器，图片可点击放大
  - PDF：浏览器内置 PDF 查看器，支持翻页和缩放
  - Word（.docx）：docx-preview 按页排版渲染
  - Excel（.xlsx / .xls / .csv）：SheetJS 解析成表格，多工作表可切换
  - PPT（.pptx）：pptx-preview 渲染；不兼容的版式自动降级成逐页文字大纲
  - Markdown：渲染标题、列表、表格和代码块，DOMPurify 清洗
  - 代码：highlight.js 语法高亮
  - 文本 / JSON / 配置文件：等宽字体展示
  - ZIP：列出压缩包内文件目录
  - 旧版 .doc / .xls / .ppt 和 rar / 7z 提示下载后用本地软件打开
- **文件页签升级**：每个文件都有「预览 / 下载 / 删除」，预览直接读局域网数据，不产生额外下载
- **新增夜间模式开关**：页签右侧月亮 / 太阳按钮一键切换日间 / 夜间主题，偏好保存在本地；首次打开仍跟随系统深浅色，启动画面也会同步
- 修复表格预览表头样式冲突、PPT 兼容模式高度与背景、Excel 多行表头错位等问题

### 使用

1. 下载本页附件 `LanShare-1.2.0-portable.exe`（约 110 MB）
2. 双击运行，先看到启动动画，随后进入聊天界面；窗口标题与顶部会显示本机局域网地址，例如 `192.168.0.105:8080`
3. 手机连同一 WiFi，浏览器输入该地址即可
4. 文件页签点「预览」看文件内容，点「下载」保存原文件

> exe 未做代码签名，首次运行 SmartScreen 提示「未知发布者」时选「仍要运行」。
> 程序无鉴权，任何能访问该地址的人都能传 / 删文件，只建议在可信的家庭、办公室局域网使用。

### 说明

- 上传的文件存在 exe 同级的 `upload` 文件夹
- 文字与文件消息在内存中保留最近 200 条，重启后清空
- 文件消息只是「引用」共享文件，删掉文件后旧消息里的下载链接会失效
- 预览通过局域网从运行程序的电脑读取，文件不经过任何第三方服务

### English

Portable single-file Windows build. Run it, then open the address shown in the window from any phone, tablet or computer on the same WiFi. Common files can now be previewed directly in the browser.

**What's new in v1.2.0**

- **Front end rebuilt with Vue 3 + TypeScript + Element Plus**
  - Vue single-file components for the header, chat, message bubbles, files tab and preview dialog
  - Inputs, buttons, dialogs, progress bars and toasts now use Element Plus
  - Built with Vite 7 and strict TypeScript checks; Electron loads the built output directly
  - The IM layout, green/white bubbles, separate file and text entries, SSE live updates, startup animation and 3D icons are all preserved
- **In-browser preview**
  - Images, video and audio: native viewer / player, images zoom on click
  - PDF: browser built-in viewer with paging and zoom
  - Word (.docx): paginated layout with docx-preview
  - Excel (.xlsx / .xls / .csv): parsed by SheetJS, switchable sheets
  - PowerPoint (.pptx): rendered by pptx-preview; unsupported layouts fall back to a per-slide text outline
  - Markdown: headings, lists, tables and code blocks, sanitized with DOMPurify
  - Code: highlight.js syntax highlighting
  - Text / JSON / config: monospace view
  - ZIP: file listing inside the archive
  - Legacy .doc / .xls / .ppt and rar / 7z prompt you to download and open locally
- **Files tab upgrade**: every file has Preview / Download / Delete; preview streams over the LAN instead of downloading a copy
- **Dark mode switch**: a moon / sun button beside the tabs flips between light and dark instantly, remembers the choice locally, and the startup screen follows it too
- Fixed sticky/stacked table headers, PPT fallback height and background, and Excel header alignment

Unsigned binary: on SmartScreen choose "More info → Run anyway". No authentication — use it only on a trusted LAN. Messages are kept in memory (last 200) and cleared on restart. Preview streams over the LAN from the host PC; files never pass through a third-party service.
