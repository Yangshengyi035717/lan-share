English | [简体中文](README.md)

# LAN Share

A cross-platform desktop app (Windows / macOS / Linux, Electron + Vue 3 + TypeScript + Element Plus) for moving files and text between devices on the same LAN. Run it on your computer, then open the shown address in a browser on your phone, tablet, or another computer. It can also preview common formats — Word, Excel, PowerPoint, PDF and more — right in the browser. No Node.js, no Python, no account required.

<img src="build/icon.png" width="96" alt="icon">

## Download

Each GitHub Release ships all three platforms:

| Platform | File | Notes |
| --- | --- | --- |
| Windows | `LanShare-1.3.0-portable.exe` | Portable, x64 |
| macOS | `LanShare-1.3.0-mac-universal.dmg` | Universal for Intel and Apple Silicon (zip also provided) |
| Linux | `LanShare-1.3.0-linux-x64.AppImage` | AppImage, x64 |

Binaries are release assets only, never committed to the repo.

## Features

- **Zero setup**: launch the app and the server starts on port 8080 automatically; the same codebase runs on Windows / macOS / Linux
- **Vue 3 + TypeScript + Element Plus**: the front end is built from Vue single-file components with Vite 7; inputs, dialogs, progress bars and toasts come from Element Plus, and Electron loads the built output directly
- **In-browser preview**: images, video, audio, PDF; Word (.docx), Excel (.xlsx / .csv), PowerPoint (.pptx); Markdown, plain text, highlighted code and ZIP listings. Parsing happens locally in the browser — files never leave your LAN
- **Startup animation**: a logo splash screen appears first, then fades out as the main window fades in once the server and window are ready
- **3D skeuomorphic icons**: device avatars (laptop / phone / android / monitor / user), file types (image / video / audio / archive / PDF / document / sheet / slides / package / code) and the search, chat and folder icons are all glossy 3D artwork
- **Chat-style UI**: green bubbles are yours, white ones are others', with avatars, device name and time; the search box filters both messages and files
- **File transfer**: any type, multi-select; the green "＋" in the chat sends a file as a file message (preview / download), while the Files tab is a shared file list
- **Live sync**: SSE push — a message sent from another device appears instantly, no refresh; unread counts show up while you are on the Files tab
- **Text / links**: `Enter` sends, `Shift+Enter` for a newline, URLs become clickable, every message has one-click copy
- **Cross-device**: phones, tablets and other computers on the same WiFi connect straight from the browser
- **Dark mode switch**: the moon / sun button next to the tabs flips between light and dark instantly and remembers your choice; first launch follows the system theme
- **Support me**: the "赞赏我" button next to the tabs opens a WeChat / Alipay donation QR dialog; click a QR code to enlarge it
- **Zoom shortcuts**: the desktop app supports `Ctrl + +` / `Ctrl + -` / `Ctrl + 0`, including the numpad plus key, matching browser behavior
- **Details**: single-instance lock, automatic port fallback when 8080 is taken, virtual adapters (Hyper-V / WSL / VMware / VPN) filtered out, auto-reconnect on drop

## Quick start

**Windows**

1. Download `LanShare-1.3.0-portable.exe` (~110 MB) from [Releases](https://github.com/Yangshengyi035717/lan-share/releases)
2. Double-click it (portable, no install; on first run choose "More info → Run anyway" if SmartScreen warns about an unknown publisher)
3. The window title bar and status line show your LAN address, e.g. `192.168.0.105:8080`
4. On your phone, join the same WiFi and open that address in a browser

**macOS**

1. Download `LanShare-1.3.0-mac-universal.dmg`, open it and drag "局域网互传" into Applications
2. The app is unsigned; on first launch right-click it and choose Open, or run:
   `xattr -cr "/Applications/局域网互传.app"`
3. The window shows the LAN address; open it from your phone

**Linux**

1. Download `LanShare-1.3.0-linux-x64.AppImage`
2. Make it executable and run:
   `chmod +x LanShare-1.3.0-linux-x64.AppImage && ./LanShare-1.3.0-linux-x64.AppImage`
3. If FUSE is missing, install `libfuse2` or run with `--appimage-extract-and-run`

## Usage

**💬 Chat tab (default)**

- Type in the composer: `Enter` sends, `Shift+Enter` adds a newline
- Click the green "＋" to pick files → they upload first, then post as a file message (name, size, download / open)
- You can also drag files into the chat area or press `Ctrl+V` to paste them — same result
- Bubbles: yours green on the right, others' white on the left, with an avatar (auto-coloured per device), device name and time; each message can be copied
- Messages from other devices arrive live, no refresh; while you are on the Files tab, unread counts pile up on the Chat tab

**📁 Files tab**

- Shared file list: name, size, which device uploaded it, and when; each row carries a 3D file-type icon
- Every file supports Preview, Download and Delete; preview reads the file over the LAN instead of downloading it first
- Click the dashed area or drop files to upload (uploads here only enter the library, no chat message)
- Deletion asks for confirmation and refreshes the list on every connected device

**👀 Preview**

The preview dialog picks a renderer based on the file type:

| Type | Formats | Renderer |
| --- | --- | --- |
| Image | png / jpg / gif / webp / svg / bmp / avif | Native image, click to zoom |
| Video / audio | mp4 / webm / mov / mp3 / wav / m4a / flac etc. | Native player |
| PDF | pdf | Browser built-in PDF viewer |
| Word | docx | docx-preview layout rendering |
| Excel | xlsx / xls / csv | SheetJS parsing with sheet switching |
| PowerPoint | pptx | pptx-preview; unsupported layouts fall back to a per-slide text outline |
| Text | txt / log / json / xml / yaml / config | Monospace view |
| Markdown | md / markdown | Headings, lists, tables and code blocks, sanitized with DOMPurify |
| Code | js / ts / py / go / java / sql / html / css etc. | highlight.js syntax highlighting |
| Archive | zip | File listing inside the archive |
| Legacy Office | doc / xls / ppt | Download and open with Office / WPS |

Very large files over the preview limit (text 1.5 MB, Office 60–80 MB, ZIP 150 MB) prompt you to download instead, so the browser tab does not run out of memory.

**Menu / header**

- Click the LAN address in the header (e.g. `192.168.0.105:8080`) to copy it for your phone
- "LAN Share → Copy LAN address" and "LAN Share → Open storage folder" work from the menu too

## Where files and messages live

- Files: the `upload` folder next to the exe in Windows portable mode; on macOS / Linux they are written under the user data directory (`~/Library/Application Support/局域网互传/upload` on macOS, `~/.config/局域网互传/upload` on Linux). If that location is read-only (e.g. under Program Files), it falls back to the user data directory
- Messages: kept in memory, last 200 entries, cleared when the app restarts (pure LAN transfer, no history archive)

## Project layout

```
lan-share-electron/
├── main.js            # Electron main process: splash, window, menu, single instance, port, storage dir
├── splash.html        # Startup animation (logo halo + spinning arc + progress bar)
├── assets/icons/      # 3D skeuomorphic icons (device avatars, file types, UI icons)
├── assets/donate/     # WeChat appreciation and Alipay collection QR codes
├── server.js          # Express backend: upload/download/preview/delete/messages/SSE (also runs standalone)
├── index.html         # Vite entry + first-frame boot mask
├── vite.config.ts     # Vite build config (outputs to renderer/)
├── src/               # Vue 3 + TypeScript front-end source
│   ├── App.vue        # State hub: SSE, unread count, search, preview
│   ├── components/    # Header, chat, message bubble, files tab, preview dialog
│   ├── preview/       # Format detection and highlight registration
│   ├── styles/        # Chat-app look + preview styles
│   └── main.ts        # Mounts Element Plus / dark mode / device name
├── renderer/          # Vite build output (gitignored, generated while packaging)
├── test-api.js        # Backend API self-test
├── ui-test.js         # UI end-to-end test over the DevTools protocol
├── ui-shot.js         # Optional: seed demo data and capture desktop/mobile screenshots
├── build/icon.png     # App icon
└── dist/              # Build output (gitignored, not committed)
```

## Run from source / rebuild

```powershell
npm install                # install dependencies (first time)
npm run build:renderer     # vue-tsc type check + Vite build into renderer/
npm start                  # build, then run Electron
npm run dist               # Windows portable exe (= dist:win)
npm run dist:win           # Windows portable exe → dist/
npm run dist:mac           # macOS universal dmg + zip (must run on macOS)
npm run dist:linux         # Linux x64 AppImage (must run on Linux)
npm run dist:installer     # Windows NSIS installer
```

> Releases are built by a GitHub Actions matrix (`windows-latest` / `macos-latest` / `ubuntu-latest`) and published to one Release. macOS and Linux packages must be built on their own OS; Windows cannot cross-build them.

Backend only, without the Electron shell:

```powershell
npm run build:renderer     # generate renderer/ once
node server.js             # defaults to 8080, falls back if taken
node test-api.js           # run the API self-test in another terminal
```

Behind a slow connection in mainland China, set mirrors before building:

```powershell
$env:ELECTRON_MIRROR='https://npmmirror.com/mirrors/electron/'
$env:ELECTRON_BUILDER_BINARIES_MIRROR='https://npmmirror.com/mirrors/electron-builder-binaries/'
```

## HTTP API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | Front-end page |
| GET | `/api/info` | Port, LAN addresses, storage directory |
| GET | `/api/files` | File list |
| POST | `/api/upload?name=xxx&from=device` | Streamed upload (writes `.part`, then renames; `from` optional) |
| GET | `/api/download?name=xxx` | Download (`Content-Disposition: attachment`) |
| GET | `/api/preview?name=xxx` | Inline preview (Range supported for native media/PDF viewers) |
| DELETE | `/api/file?name=xxx` | Delete a file |
| GET | `/api/messages` | Message history (last 200) |
| POST | `/api/messages` | Text `{ text, from }` or file message `{ type: "file", name, from }` |
| DELETE | `/api/messages` | Clear messages |
| GET | `/api/events` | SSE: file list, message history, new messages |

## FAQ

**The phone can't open the address?**
Make sure both devices are on the same WiFi, then check the Windows firewall — allow access on "Private networks" when the prompt appears, or add the program manually. If 8080 is occupied the app moves to 8081/8082…; use the port shown in the window title.

**"Unknown publisher" / cannot open?**

The Windows exe and macOS app are unsigned. On Windows choose "More info → Run anyway" in SmartScreen. On macOS right-click the app and choose Open, or run `xattr -cr "/Applications/局域网互传.app"`. On Linux make the AppImage executable first with `chmod +x`.

**Is it secure?**
There is no authentication: anyone who can reach the address can upload or delete files. Use it on a trusted home or office LAN only, not on public WiFi.

## Tech stack

Electron 45 (main process + Chromium renderer), Express 4 (upload / download / SSE), Vue 3 + TypeScript + Element Plus, Vite 7, docx-preview / SheetJS / pptx-preview / marked / DOMPurify / highlight.js / JSZip. Packaging uses electron-builder: Windows portable, macOS universal dmg/zip, Linux x64 AppImage. No database, no external service.

## License

MIT
