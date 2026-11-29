English | [简体中文](README.md)

# LAN Share

A single-file Windows desktop app (Electron) for moving files and text between devices on the same LAN. Double-click it on your PC, then open the shown address in a browser on your phone, tablet, or another computer. No Node.js, no Python, no account required.

<img src="build/icon.png" width="96" alt="icon">

## Download

Grab `LanShare-1.1.2-portable.exe` from [Releases](https://github.com/Yangshengyi035717/lan-share/releases) — the binary ships only as a release asset, never in the repo.

## Features

- **Zero setup**: double-click the exe, the server starts on port 8080 automatically
- **Startup animation**: a logo splash screen appears first, then fades out as the main window fades in once the server and window are ready
- **3D skeuomorphic icons**: device avatars (laptop / phone / android / monitor / user), file types (image / video / audio / archive / PDF / document / sheet / slides / package / code) and the search, chat and folder icons are all glossy 3D artwork
- **Chat-style UI**: green bubbles are yours, white ones are others', with avatars, device name and time; the search box filters both messages and files
- **File transfer**: any type, multi-select; the green "＋" in the chat sends a file as a file message (download / open), while the Files tab is a shared file list
- **Live sync**: SSE push — a message sent from another device appears instantly, no refresh; unread counts show up while you are on the Files tab
- **Text / links**: `Enter` sends, `Shift+Enter` for a newline, URLs become clickable, every message has one-click copy
- **Cross-device**: phones, tablets and other computers on the same WiFi connect straight from the browser
- **Details**: single-instance lock, automatic port fallback when 8080 is taken, virtual adapters (Hyper-V / WSL / VMware / VPN) filtered out, follows system dark mode, auto-reconnect on drop

## Quick start

1. Download `LanShare-1.1.2-portable.exe` (~106 MB) from [Releases](https://github.com/Yangshengyi035717/lan-share/releases)
2. Double-click it (portable, no install; on first run choose "More info → Run anyway" if SmartScreen warns about an unknown publisher)
3. The window title bar and status line show your LAN address, e.g. `192.168.0.105:8080`
4. On your phone, join the same WiFi and open that address in a browser

## Usage

**💬 Chat tab (default)**

- Type in the composer: `Enter` sends, `Shift+Enter` adds a newline
- Click the green "＋" to pick files → they upload first, then post as a file message (name, size, download / open)
- You can also drag files into the chat area or press `Ctrl+V` to paste them — same result
- Bubbles: yours green on the right, others' white on the left, with an avatar (auto-coloured per device), device name and time; each message can be copied
- Messages from other devices arrive live, no refresh; while you are on the Files tab, unread counts pile up on the Chat tab

**📁 Files tab**

- Shared file list: name, size, which device uploaded it, and when; actions are Open, Download and Delete
- Click the dashed area or drop files to upload (uploads here only enter the library, no chat message)
- "Open" appears only for previewable types (image / video / audio / PDF / TXT / MD); everything else uses "Download"
- Deletion asks for confirmation and refreshes the list on every connected device

**Menu / header**

- Click the LAN address in the header (e.g. `192.168.0.105:8080`) to copy it for your phone
- "LAN Share → Copy LAN address" and "LAN Share → Open storage folder" work from the menu too

## Where files and messages live

- Files: the `upload` folder next to the exe in portable mode; if that location is read-only (e.g. placed under Program Files), it falls back to `%APPDATA%\LanShare\upload`
- Messages: kept in memory, last 200 entries, cleared when the app restarts (pure LAN transfer, no history archive)

## Project layout

```
lan-share-electron/
├── main.js            # Electron main process: splash, window, menu, single instance, port, storage dir
├── splash.html        # Startup animation (logo halo + spinning arc + progress bar)
├── assets/icons/      # 3D skeuomorphic icons (device avatars, file types, UI icons)
├── server.js          # Express backend: upload/download/preview/delete/messages/SSE (also runs standalone)
├── index.html         # Front end: chat-style layout with Chat / Files tabs
├── test-api.js        # Backend API self-test
├── ui-test.js         # UI end-to-end test over the DevTools protocol
├── ui-shot.js         # Optional: seed demo data and capture desktop/mobile screenshots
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
| POST | `/api/upload?name=xxx&from=device` | Streamed upload (writes `.part`, then renames; `from` optional) |
| GET | `/api/download?name=xxx` | Download (`Content-Disposition: attachment`) |
| GET | `/api/preview?name=xxx` | Inline preview |
| DELETE | `/api/file?name=xxx` | Delete a file |
| GET | `/api/messages` | Message history (last 200) |
| POST | `/api/messages` | Text `{ text, from }` or file message `{ type: "file", name, from }` |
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
