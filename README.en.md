English | [简体中文](README.md)

# LAN Share

A single-file Windows desktop app (Electron) for moving files and text between devices on the same LAN. Double-click it on your PC, then open the shown address in a browser on your phone, tablet, or another computer. No Node.js, no Python, no account required.

<img src="build/icon.png" width="96" alt="icon">

## Download

Grab `LanShare-1.0.0-portable.exe` from [Releases](https://github.com/Yangshengyi035717/lan-share/releases) — the binary ships only as a release asset, never in the repo.

## Features

- **Zero setup**: double-click the exe, the server starts on port 8080 automatically
- **File transfer**: any type, any size, multi-select; click to pick, drag & drop, or paste files directly; preview images, video, audio, PDF, TXT and MD inline, or download and delete
- **Text / links**: chat-style message stream pushed over SSE — **a message sent from another device shows up instantly, no refresh needed**; every message has a one-click copy button and URLs become clickable
- **Cross-device**: phones, tablets and other computers on the same WiFi connect straight from the browser
- **Details**: single-instance lock, automatic port fallback when 8080 is taken, virtual adapters (Hyper-V / WSL / VMware / VPN) filtered out, follows system dark mode, auto-reconnect on drop

## Quick start

1. Download `LanShare-1.0.0-portable.exe` (~106 MB) from [Releases](https://github.com/Yangshengyi035717/lan-share/releases)
2. Double-click it (portable, no install; on first run choose "More info → Run anyway" if SmartScreen warns about an unknown publisher)
3. The window title bar and status line show your LAN address, e.g. `192.168.0.105:8080`
4. On your phone, join the same WiFi and open that address in a browser

## Usage

**📁 Files tab**

- Click the dashed area, drop files into it, or paste files with `Ctrl+V` anywhere on the page
- Uploads show a live progress bar, then land in the shared file list
- "Open" appears only for previewable types (image / video / audio / PDF / TXT / MD); everything else uses "Download"
- Deletion asks for confirmation and refreshes the list on every connected device

**💬 Text / links tab**

- Type text or a link; `Enter` sends, `Shift+Enter` inserts a newline
- Messages render as bubbles — yours on the right, others' on the left, with device label and time
- Each message has a "Copy" action; URLs are clickable automatically
- A red dot appears on the tab when a new message arrives while you are on the Files tab

**Menu**

- "LAN Share → Copy LAN address" puts the address on your clipboard
- "LAN Share → Open storage folder" opens the upload directory

## Where files and messages live

- Files: the `upload` folder next to the exe in portable mode; if that location is read-only (e.g. placed under Program Files), it falls back to `%APPDATA%\LanShare\upload`
- Messages: kept in memory, last 200 entries, cleared when the app restarts (pure LAN transfer, no history archive)

## Project layout

```
lan-share-electron/
├── main.js            # Electron main process: window, menu, single instance, port, storage dir
├── server.js          # Express backend: upload/download/preview/delete/messages/SSE (also runs standalone)
├── index.html         # Front end: two tabs + message stream
├── test-api.js        # Backend API self-test
├── ui-test.js         # UI end-to-end test over the DevTools protocol
├── build/icon.png     # App icon
└── dist/              # Build output (gitignored, not committed)
```

## Run from source / rebuild

```powershell
npm install                # install dependencies (first time)
npm start                  # run Electron in dev mode
npm run dist               # build the portable single-file exe → dist/
npm run dist:installer     # build an NSIS installer
```

Backend only, without the Electron shell:

```powershell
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
| POST | `/api/upload?name=xxx` | Streamed upload (writes `.part`, then renames) |
| GET | `/api/download?name=xxx` | Download (`Content-Disposition: attachment`) |
| GET | `/api/preview?name=xxx` | Inline preview |
| DELETE | `/api/file?name=xxx` | Delete a file |
| GET | `/api/messages` | Message history (last 200) |
| POST | `/api/messages` | Send a message `{ text, from }` |
| DELETE | `/api/messages` | Clear messages |
| GET | `/api/events` | SSE: file list, message history, new messages |

## FAQ

**The phone can't open the address?**
Make sure both devices are on the same WiFi, then check the Windows firewall — allow access on "Private networks" when the prompt appears, or add the program manually. If 8080 is occupied the app moves to 8081/8082…; use the port shown in the window title.

**"Unknown publisher" warning?**
The exe is unsigned, so SmartScreen warns once. Choose "More info → Run anyway".

**Is it secure?**
There is no authentication: anyone who can reach the address can upload or delete files. Use it on a trusted home or office LAN only, not on public WiFi.

## Tech stack

Electron 45 (main process + Chromium renderer), Express 4, Server-Sent Events, plain HTML/CSS/JS. No database, no external service.

## License

MIT
