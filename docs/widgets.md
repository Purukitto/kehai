# Widgets and sources

[Documentation](README.md) › Widgets and sources

- [Widgets](#widgets)
- [Game widgets](#game-widgets)
- [Writing a game widget](#writing-a-game-widget)
- [Sources by platform](#sources-by-platform)
- [When a source is unavailable](#when-a-source-is-unavailable)

## Widgets

| Widget | Shows | Reads |
| --- | --- | --- |
| **Main readout** `stage` | One large reading with tabs for tokens, agents, machine and focus. Moves to Agents while one waits on you | agent tokens, agent sessions, processor, graphics, memory, focus timer |
| **Machine** `telemetry` | CPU history, the graphics card, memory, network, volumes | processor, graphics, memory, network, disk |
| **Status strip** `vitals` | The readings you choose in a line: CPU, GPU, GPU temperature, memory, network, unread, agents | processor, graphics, memory, network, notifications, agent sessions |
| **Agents** `agents` | Which agent sessions are working and which are waiting on you | agent sessions |
| **Token usage** `quota` | Agent tokens in the current 5-hour block, and when it resets | agent tokens |
| **Now playing** `media` | Track, transport, seek, cover art and this computer's volume | media session |
| **Notifications** `notify` | System notification feed: tap one to open its app, or dismiss it | notifications |
| **Dock** `dock` | Buttons you choose: apps, Steam games, links and files, toggles and scenes, each showing what Kehai knows about it | apps and games, microphone, notifications, media session, agent sessions, focus timer |
| **Clock** `clock` | Time and date; hours over minutes in a tall tile | clock |
| **Focus timer** `sprint` | Start, pause, skip, reset | focus timer |
| **Counter-Strike 2** `cs2` | Your health, armour, money, weapon, the score and your match, while you play | Counter-Strike 2, sent by the game to this PC |

Every widget lays itself out for the size of its tile, so the same widget is a full
pane in one layout and a single row in another.

**Settings → Widgets** lists every widget, what it reads and whether that is reporting.
Which widgets are on screen is under **Settings → Layout → On this layout**.

A widget's options open from its tile: hold it, or right-click it. **Options** under
Settings → Widgets opens the same ones. Each group of options says where it applies:
album art, the status strip's readings and the main readout's tabs are kept with one
tile, the main readout following attention and the graphics card are for every
layout, and the Notifications rules are for this computer and every remote panel.
Changing a preset's tile saves a copy of it under Yours.

### The machine and the graphics card

The main readout's Machine tab shows the processor and, on a PC with a graphics card,
the card beside it: each with its load, temperature, a sentence and a meter, then load
per thread for the processor and the last minute of load for the card. The Machine
tile gives the card a section of its own, and the status strip has **GPU** and
**GPU temp** readings.

A card's load is its busiest engine's — 3D, video, compute or copy — as Task Manager
shows it, so it can read lower than a vendor's tool that measures how long the card was
busy at all. Its memory is the card's own; integrated graphics, which has almost none,
counts the system memory it shares. Temperature, fan speed and power come from the
card's driver, and turn up only where the driver reports them. Temperature turns red at
the warning point the driver gives, and on a card that gives none it is never coloured.
Load is never coloured: a card at 100% in a game is doing its job.

With more than one card, Kehai shows the one with the most memory of its own. Where two
or more report, the strip's, the main readout's and the Machine tile's options each
offer **Graphics card**, one setting for the whole panel.

The status strip shows the readings its options switch on, in a fixed order. In a
single line it shrinks its values until they all fit, and leaves out whole any that
still do not. A reading this PC can't give leaves the strip: both GPU readings without
a card, and GPU temp on a card whose driver reports no temperature.

### Notifications

Each app with a notification in the Windows list appears in the Notifications options,
newest first, marked **New** the first time. Each can **Show**, show its **Name only**,
as one row on the tile with how many, or **Hide**, which leaves it off the tile and out
of the count. Kehai decides this before anything reaches the panel, so a hidden app's
notifications never leave this computer. The Windows list itself is left alone, and
**Clear all** clears only what the tile shows.

**Tap a notification to open its app.** Its window comes to the front on the display
it is on, restored if it was minimised. An app with no window, such as one waiting in
the tray, is started from its Start menu entry, as the Start menu would start it, and
shows itself. Once it is up, the notification is cleared from the tile and from the
Windows list, as clicking it in Windows does. A row that opens has a › at the end of
its text, and for a moment says what the tap did: **Opened**, **Starting it**, or
**Couldn't open it**, in which case the notification stays and the log says why.

Windows tells other programs which app a notification came from, never the chat or
link it leads to, so a tap brings the app forward rather than that message. A phone's
notifications through Phone Link open Phone Link. A notification Kehai can't trace to an
app, such as an older program's tray pop-up or Windows' own notices, opens the Windows
notification list on the main display instead, where clicking it does exactly what it
meant; it stays on the tile until it leaves that list. A **Name only** row opens its
app and, once it is up, clears all of that app's notifications.

Tablets can't open apps on the PC: a tap there says **Open it on the PC**. Opening an
app works on Windows only for now.

While a focus block runs, the tile shows only how many are waiting and when the break
comes, unless the options turn that off. It does not follow Windows' Do Not Disturb:
Windows does not tell other apps reliably whether it is on, and a tile that went quiet
while Do Not Disturb showed off would look broken.

Remote panels see each app's name and how many unless the options say otherwise:
**Same as here**, **Name only** or **Nothing**.

Each row leads with the app's own icon, as Windows draws it, then what it says, with
the time on the right and, in a tile wide enough for it, the app's name dimmer beside
the text. In a tile tall enough for two lines a row, rows are under **Now**, the last
15 minutes, and **Earlier**. With more than one app,
**All apps** in the tile's corner shows one app's rows at a time. A remote panel draws
each app's initials instead of its icon.

Rows that don't fit whole in the tile wait off it, rather than the last one being cut
through; the count at the foot still includes them.

### While a game is full screen

A tap that brings a window forward would also take the front from a game or a video
filling the main display. So while another program fills its display, the first tap on
a notification, an agent session or a dock button that opens something only says **Tap
again to open** (or **Tap again to go to it**, or **Tap again**) for 3 seconds, and a
second tap on the same one goes. The tray's menu needs
no second click, since using it already means leaving the game.

### Now playing

Previous, play or pause, and next control whatever is playing on the machine. Tap or
drag the progress bar to seek — in a one-row tile, the line along its bottom edge —
and the player moves when you let go. A player that cannot seek, such as some browser
tabs, keeps a plain line.

The speaker after next opens this computer's volume: mute, − and +, which move it by
2 as the volume keys do, and ten steps to tap. It goes back to the buttons after a few
seconds untouched. A wide tile keeps the volume beside the buttons instead, and with
nothing playing the speaker stays, because it is the computer's volume, not the
track's.

### Token usage and agents

Both read local coding agent session transcripts, and neither needs an account or an
API call. Usage is counted per 5-hour block: one opens with the first request after
the last one closed, on the hour before it, and the widget shows when it resets. The
provider does not publish how its window works, so that time is an estimate worked out
from the transcripts, the same way other local usage tools do it.

**Agents** shows each session from the last hour, the ones waiting on you first. A tool
call that has not returned shows as **TOOL**. That is also all a permission prompt
looks like, because nothing is written until it is answered, so Kehai lights one that
has been open for half a minute but never claims it is waiting on you.

**Tap a session to go to it.** Its window comes to the front on the display it is on,
and the row says so for a moment: **Opened the desktop app**, **Opened VS Code** or
**Opened the terminal**. The one waiting on you says **Go to** under its status. The
agent's desktop app has no way to open one session from outside, so it comes forward
and you pick the session in its own list; Kehai doesn't pick a tab in a terminal or
an editor either. If Windows keeps another window in front, the row says **Couldn't
bring it forward**, and the log says why. Ambient's line goes to the session it names,
and the tray's menu lists up to three sessions waiting on you, to go to with a click.
While a game or a video is full screen, a tap asks for a second, as
[a notification does](#while-a-game-is-full-screen).

Kehai knows which sessions are open from the small file the agent keeps for each one
beside its transcripts. A session you have closed leaves the list, and stops counting
as waiting. An agent that keeps no such files shows its sessions as before, with
nothing to tap. Tablets can't go to a session, since only the PC can bring its own
windows forward: a tap there says **Open it on the PC**. Going to a window works on
Windows only for now.

What these read, and what they never read, is in [Privacy](privacy.md).

### Dock

A Dock tile holds buttons you choose. Each button is kept once and sorted into groups,
such as Work, Play or a call, and each Dock tile shows one group, picked in its options:
a layout for games can show your games while Panel shows the apps you work in. A button
can be in more than one group. A new dock starts with one group of four toggles.

- **An app** from the Start menu. A tap brings its window to the front, or starts it as
  the Start menu would. Its button shows what Kehai already knows about it: how many of
  its notifications are in the Windows list, an agent session waiting in it (a count in
  the accent colour), that it is what Now playing shows, that it has the microphone, and
  a small dot while it has a window open. Each of these can be turned off in the
  button's options.
- **A Steam game**, with the cover Steam keeps for it on this PC. A tap brings the game
  forward if it is running, or asks Steam to start it, as Steam's own shortcuts do. A
  game Kehai reads, such as Counter-Strike 2, shows the score during a match.
- **A link, a file or a folder**: an https link, or a file or folder picked in Windows'
  own picker. Windows opens it as File Explorer would.
- **A toggle.** **Mic** mutes this PC's microphone for every app, and says which app is
  listening. **Sound** mutes the PC, as the mute key does. **Focus** starts and pauses
  the focus timer and shows its countdown. **Music** plays and pauses what Now playing
  shows. A muted microphone or PC shows in the danger colour.
- **A scene**: several steps in order from one tap. A step opens an app, a game, a link
  or a file, or sets something: the layout on this panel, the focus timer, the PC's
  sound, the microphone, the music, or the display's brightness. A scene never closes
  anything, sends no keystrokes and runs no commands. If a step fails, the rest still
  run, and the button says how many did.

Buttons are as big as the tile allows, down to a finger's width; any that don't fit go
behind **+N**, which shows the whole group in the tile until **Back**. A free place says
**Add**. Hold the tile, or right-click it, to add, change, reorder (drag ⠿) or remove
buttons and groups. Removing a button asks for a second tap.

A tap says what it did for a moment: **Opened**, **Starting it**, **Steam is starting
it**, or **Couldn't open it**, and the log says why. While a game or a video fills its
display, a button that would bring something forward asks for a second tap, as
[a notification does](#while-a-game-is-full-screen); toggles act at once. Tablets show
the dock and what it knows, live, and a tap there says to press it on the PC. The dock
works on Windows only for now.

## Game widgets

A game widget reads what a game sends to Kehai on this PC, through a route its
publisher offers. Kehai never reads a game's memory, injects into it or watches its
screen. It does two things: it keeps the panel still while you play, and it fills the
gaps, after you die, at half time, between matches, with what the game does not keep.
It never copies the game's own HUD, which is already where you are looking.

### Counter-Strike 2

Uses Valve's game state integration, the route Valve describes for lighting, overlays
and peripherals on the player's PC.

1. Put the **Counter-Strike 2** tile on a layout, from **Settings → Layout → On this
   layout** or the arranger.
2. Press **Set up** on the tile, or under **Settings → Widgets**. Kehai finds CS2
   through Steam's list of library folders, or asks for its folder, and shows the file
   it will write, what it asks the game for and what it never asks for.
3. **Write the file** puts `gamestate_integration_kehai_cs2.cfg` in
   `game\csgo\cfg`. Start CS2, or restart it: it reads the file when it starts.

**While you're in a round, the panel goes still.** Dark, nothing moving or lighting
up, the score dimly and how many notifications and agents are waiting. They are kept,
not shown. It opens by itself when you die and watch a teammate, at half time and
after the match, and a touch opens it sooner. **While you play**, in the tile's
options, can leave the panel as it is instead, or put another layout on screen for
the match.

In the gaps the tile shows the score and the round, who won each round so far, and
your kills, assists, deaths and MVPs, which stay yours while you watch someone else.
Between matches, and after CS2 closes, it shows **Tonight**: each match since the last
three-hour break, how it ended, the score from your side and your figures, with the
time played. CS2 forgets these between matches; Kehai keeps the last 60, on this
panel only, and **Forget them** in the options clears them. Deathmatch has no rounds,
so the score goes.

It never shows your health, money or weapons, which the HUD already does, and never
other players, where anyone is, or the bomb's timer: CS2 does not send when the bomb
was planted, and a countdown made from it is an aid some leagues ban.

Each side is in CS2's own colour, so it reads from the corner of your eye.
**Colours** in its options switch to the theme's.

A copy set up with 0.11 has CS2 still sending health, money and weapons. Kehai shows
none of it, and **Remove** then **Set up** writes the smaller file.

**Remove**, in the options, deletes Kehai's file. Other programs' files in that folder,
such as Overwolf's, are left as they are.

FACEIT lists game config files as safe, but has not said whether its anti-cheat minds
another program running alongside. If you play there, one match settles it.

## Writing a game widget

A game widget is a single `.widget.json` file: data, never code. Put it in the widgets
folder (**Settings → Widgets → Your widgets folder → Open folder**) and Kehai checks it
within a few seconds. A file that does not pass is listed with why, and never half
loaded. `src/widgets/cs2.widget.json` is a complete example.

Beside the usual `kehai`, `id`, `name`, `about` and `min`, it has:

| Field | What it says |
| --- | --- |
| `source` | Where the state comes from. `kind` is `valve-gsi`, the only kind so far, with `steamApp` (the game's Steam app id), `cfgDir` (its settings folder, inside the game's), `data` (the blocks to ask for, as the game names them), `game` and `short` (its names), `icon` (an SVG path on a 16 × 16 grid, one colour, never a game's own logo unless its publisher allows), and `asks` and `never`, which Set up shows |
| `match` | `in`: a value present only during a match. `title`: what the header says, with `{path}` for values. `phase` and `over`: when the match has ended. `still`: optional, a condition for when the player is in play, and the panel goes still; without it, the whole match is |
| `subject` | Optional. `self` and `who`: the player's id and the id the state is about. When they differ the player is out, watching someone, and the panel opens |
| `readings` | 1 to 12, in order of importance, each drawn by one of Kehai's displays |

Each reading has an `id`, a `name` and an `about` for its options, and can say `on:
false` to wait to be turned on, `when` or `unless` (`{ "path", "is": [values] }`, or
`"below"` and `"above"` for a number) to apply only sometimes, and `own: true` to stay
the player's while they watch someone. Colours are the game's own, as `#rrggbb`: a
side's `hex`, a meter's `color` or `ramp` (steps of `above` and `color`), a number's
`color`, and an item's `low` (`below`, a share of `max`, and `color`). A player can
always switch them to the theme's.

List what the game does not show the player, never a copy of its HUD: the tile is
read in the gaps, not during play. A racing game's fuel for so many laps, or a
strategy game's timings, earn a place; health and ammo do not.

The displays:

| `display` | Draws | Fields |
| --- | --- | --- |
| `teams` | Two sides' scores, the round, its phase and who won each round | `you`, `sides` (two, each `label`, `is`, `score`, `color`, `wins`), `round`, `history`, `phase`, `alert` |
| `meters` | Values out of a maximum, with a bar | `items`: `label`, `value`, `max`, `low`, `tag` |
| `numbers` | Plain values | `items`: `label`, `value`, `prefix` |
| `item` | One thing in hand, with a count | `label`, `item`, `names`, `strip`, `count`, `max`, `rest` |
| `stats` | A row of small values | `label`, `items`: `label`, `short`, `value` |
| `line` | A line of text | `label`, `text` with `{path}` for values |

A value is found by path: keys joined by dots (`player.state.health`), `*` for any one
key's value, and `*[key=value]` for the one whose `key` is `value`
(`player.weapons.*[state=active].name`). Kehai asks the game only for the `data` blocks
the file names and drops anything else it sends, so a widget only ever sees what its
file asked for.

Before writing one for a game, read the game's terms and what its publisher offers:
a widget should use only a route the publisher documents or plainly allows, and show
only what the game already shows you.

## Sources by platform

| Source | Windows | Linux | macOS |
| --- | --- | --- | --- |
| CPU, memory, network, disk | via `sysinfo` | via `sysinfo` | via `sysinfo` |
| CPU package temperature | usually unavailable — [see below](#why-cpu-temperature-is-usually-missing-on-windows) | label varies | label varies |
| Graphics card load and memory | the counters Task Manager reads, with the cards listed by DXGI | not wired | not wired |
| Graphics card temperature, fan and power | from the card's driver, where it reports them (Windows 10 2004 or later) | not wired | not wired |
| Media session, transport and seek | via GSMTC, including cover art | via MPRIS; cover art only from local files | not wired |
| System volume | the default output, as the volume keys turn it | not wired | not wired |
| Microphone mute, and which app is listening | the default microphone (and the one for calls); Windows' privacy records | not wired | not wired |
| Dock: apps, Steam games, links and files | the Start menu, and Steam's library and cached covers | not wired | not wired |
| Notifications | via `UserNotificationListener` | via a session-bus monitor; only those that arrive while Kehai runs | not wired |
| Opening a notification's app | its window, else its Start menu entry; Windows' list for the rest | not wired | not wired |
| Agent token usage | optional — needs local agent transcripts | same | same |
| Agent sessions | optional — the same transcripts | same | same |
| Focus timer | kept by the engine | same | same |
| Whether you are at the computer | time since the last input, the lock, and whether the window in front fills its display | not wired | not wired |
| The display's brightness | over the display's own control line (DDC/CI), where it answers | not wired | not wired |
| A game's state | sent by the game to `127.0.0.1` once set up; Steam found through the registry | the same; Steam found in your home folder | not wired |

## When a source is unavailable

The widget says so, and **Settings → Sources** shows it as **UNAVAILABLE** with the
reason. Nothing shows a zero it does not have — see the
[design notes](design.md#undefined-is-a-real-state).

### Why CPU temperature is usually missing on Windows

CPU die temperature lives in model-specific registers — the digital thermal sensor on
Intel, Tctl on AMD — and reading one takes the `rdmsr` instruction, which only kernel
mode can execute. The two routes Windows offers ordinary processes are an ACPI thermal
zone, which needs elevation and on many desktops reports a chassis zone or nothing at
all, and `Win32_TemperatureProbe`, which almost no hardware populates.

Tools like HWMonitor and HWiNFO get around this by installing a kernel driver. Kehai
deliberately does not: a driver needs administrator rights to install, and generic
MSR-access drivers have a history of letting unprivileged code read and write hardware
registers. That is a poor trade for one number on a dashboard.
