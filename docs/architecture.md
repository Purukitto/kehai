# Architecture

[Documentation](README.md) › Architecture

Kehai is a [Tauri 2](https://tauri.app) desktop app. A Rust **integration engine**
polls system sources on background threads and pushes normalised events to the
renderer; the React front end is a pure consumer that lays widgets out on a CSS grid.
Nothing in the UI can call an API, and no reading is ever sent anywhere.

- [Overview](#overview)
- [The bus](#the-bus)
- [Commands](#commands)
- [Where things are](#where-things-are)

## Overview

```mermaid
flowchart LR
    subgraph engine["Integration engine — Rust"]
        direction TB
        P["cpu · mem · gpu · net · disk · flow · display<br/>quota · agents · media · notify · update · presence<br/><i>one thread each</i>"]
    end

    BUS[["Envelope bus<br/><i>last value retained per topic</i>"]]

    subgraph renderer["Renderer — React"]
        direction TB
        W["Grid → widgets<br/><i>useTopic subscriptions</i>"]
    end

    P --> BUS
    BUS -- "Tauri event, replayed on attach" --> W
    W -. "media · notify · flow · quota · update · remote · display · presence · gpu :command" .-> P
    BUS -- "WebSocket, key required" --> RP["Remote panel<br/><i>same renderer, another machine</i>"]
```

## The bus

Everything on the bus is one shape:

```json
{ "topic": "telemetry:cpu", "ts": 1755781234567, "src": "poller.cpu", "data": {} }
```

Widgets subscribe to the topics they need and nothing else — no props thread through
the tree. **Both** buses retain the last value per topic: the renderer's so a
late-mounted widget renders immediately instead of booting blank, and the engine's
because Tauri events are fire-and-forget, so a publish-on-change source would otherwise
stay silent forever after one missed send. The renderer emits `ui:hello` once
subscribed and the engine replays every retained topic in reply.

## Commands

Each poller owns one thread, so a stalled source can only stall itself. The renderer is
read-only except for twenty command topics — `media:command`, `notify:command`,
`notify:rules`, `flow:command`, `quota:command`, `update:command`, `remote:command`,
`display:command`, `presence:command`, `backlight:command`, `gpu:command`, `window:command`, `log:command`,
`log:context`, `game:command`, `widgets:command`, `agents:command`, `dock:command`,
`dock:pins` and `mic:command`. The UI states an intent; the engine owns the
side effect and runs it off the event thread, so a wedged media player cannot freeze
the panel and a slow download cannot either.

A remote panel is the same renderer, served by the engine and fed by a WebSocket
instead of the Tauri bridge. It can forward the first three of those commands, and
only the actions the panel has buttons for, while the host allows control; the engine
checks every one again.

## Where things are

| Path | What |
| --- | --- |
| `src/core/bus.ts` | Pub/sub with last-value retention and wildcard topics |
| `src/core/mockSource.ts` | Stand-in for the engine — publishes the real topics |
| `src/core/tauriSource.ts` | Bridges engine events onto the bus, both directions |
| `src/core/remoteSource.ts` | The same, for a remote panel, over a WebSocket |
| `src/core/payloads.ts` | Every payload shape, mirrored by hand from Rust |
| `src/core/layout.ts` | Validates a stored or imported layout, in either format |
| `src/core/useWindowShape.ts` | Picks landscape, bar or portrait from the window |
| `src/core/settings.tsx` | The settings store and everything that persists |
| `src/setup/Setup.tsx` | First-run setup: display, sources, layout, the last few choices |
| `src/components/DisplayMap.tsx` | The displays as the system arranges them, for setup and Settings |
| `src/components/QrCode.tsx` | The pairing code in Settings → Remote |
| `src/components/Stale.tsx` | What a remote panel shows over its tiles when the host goes away |
| `src/components/HideSheet.tsx` | What closing the panel says the first time |
| `src/grid/Grid.tsx` | Renders a layout onto a CSS grid |
| `src/grid/Arranger.tsx` | The tile arranger |
| `src/widgets/` | One module per widget, beside its description file, `<id>.widget.json` |
| `src/widgets/registry.ts` | The only way a widget is reached |
| `src/core/widget.ts` | Validates a widget's description file: name, minimum size, the sources it reads or the game it brings |
| `src/core/sources.ts` | The sources widgets read, and the topics each publishes on |
| `src/core/game.ts` | A game widget's file: its source, its readings and the paths into the game's state |
| `src/widgets/Game.tsx` | Draws every game widget from its file, at any size |
| `src/components/GameSetup.tsx` | Set up: where the game is and the file Kehai writes there |
| `src/core/matchLayout.ts` | Puts a chosen layout on screen while a match is live |
| `src/core/gameSession.ts` | Whether the player is in play, which stills the panel, and the matches kept for the tile's Tonight |
| `src/core/gameState.ts` | Reads a game's state through its widget file: the score, whose view it is, whether the player is in play |
| `src/components/Playing.tsx` | The still panel shown over everything while the player is in play |
| `src/layouts/*.layout.json` | The three shipped presets |
| `src/styles/tokens.css` | Thirteen custom properties per theme |
| `src-tauri/src/bus.rs` | Mints envelopes, retains them, emits them |
| `src-tauri/src/shell.rs` | The tray icon and its menu, the taskbar button, hiding rather than closing |
| `src-tauri/src/log.rs` | The log file, the last problems, the crash record, the bug-report link |
| `src-tauri/src/threads.rs` | Starts every engine thread under a name, and keeps what each name spent |
| `src-tauri/src/pollers/` | One thread per source |
| `src-tauri/src/pollers/media.rs` | Now playing, seek and the system volume |
| `src-tauri/src/pollers/transcripts.rs` | Finds and follows agent transcripts, for the quota and agents pollers |
| `src-tauri/src/pollers/sessions.rs` | Which agent sessions are open, and which window each runs in |
| `src-tauri/src/pollers/front.rs` | The windows open on this PC, and bringing one to the front |
| `src-tauri/src/pollers/launch.rs` | Where a notification's app id leads, and opening that app or Windows' list |
| `src-tauri/src/pollers/update.rs` | Checks GitHub Releases and hands over to the installer |
| `src-tauri/src/pollers/display.rs` | Keeps the window on the display it is for, and names the displays |
| `src-tauri/src/pollers/presence.rs` | Says whether anyone is at the computer, for the quiet panel, and whether something fills its display |
| `src-tauri/src/pollers/backlight.rs` | Sets the brightness of the display Kehai is for, over DDC/CI, and gives it back |
| `src-tauri/src/pollers/gpu.rs` | The graphics card's load, memory and, from its driver, temperature, fan and power |
| `src-tauri/src/pollers/game.rs` | Finds a game through Steam, writes and removes its file, and listens on 127.0.0.1 for what it sends |
| `src-tauri/src/pollers/widgets.rs` | Hands the widgets folder's files to the panel to check |
| `src-tauri/src/remote.rs` | Serves the panel, the bus and the API to other machines, and announces it |
| `scripts/release.ts` | Cuts a release: version, changelog, commit, tag |

The reasoning behind the presets, the theme system and the "UI only consumes" rule is
in the [design notes](design.md). [CONTRIBUTING.md](../CONTRIBUTING.md) covers adding a
widget or a poller.
