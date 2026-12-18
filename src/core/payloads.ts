export interface CpuPayload {
  pct: number;
  threads: number[];
  clockGhz: number;
  /** Null where the platform exposes no usable sensor. Never coerce to zero. */
  tempC: number | null;
}

export interface MemPayload {
  usedGib: number;
  totalGib: number;
  swapUsedGib: number;
  swapTotalGib: number;
}

/**
 * The graphics card Kehai picked: the one with the most memory of its own that
 * is not a software renderer. Load and memory come from the counters Task
 * Manager reads; the sensors from what the driver reports, so a card without
 * them leaves those fields null rather than zero.
 */
export interface GpuPayload {
  /** False where no card reports, or on a platform Kehai can't read yet. */
  available: boolean;
  name: string;
  /** The busiest engine's load, as Task Manager shows it. */
  pct: number;
  /** What that engine does: 3d, compute, video, copy. */
  engine: string;
  memUsedGib: number;
  memTotalGib: number;
  tempC: number | null;
  /** The driver's own warning point. Null when it gives none: never guessed. */
  warnC: number | null;
  fanRpm: number | null;
  /** Of the card's power limit. */
  powerPct: number | null;
  /** Load once a second, the last minute, oldest first. */
  history: number[];
  /** The id of the card shown. */
  card: string;
  /** Every card that isn't a software renderer, for the choice. */
  cards: GpuCard[];
}

export interface GpuCard {
  /** Vendor, device and subsystem: the same after a restart. */
  id: string;
  name: string;
}

/**
 * Renderer → engine on `gpu:command`. Mirrors `Command` in `gpu.rs`. Null for
 * the card Kehai picks itself.
 */
export type GpuCommand = { action: 'pick'; card: string | null };

export interface NetInterface {
  name: string;
  rxBytesPerSec: number;
  txBytesPerSec: number;
}

export interface NetPayload {
  rxBytesPerSec: number;
  txBytesPerSec: number;
  active: NetInterface[];
}

export interface Volume {
  name: string;
  mount: string;
  usedBytes: number;
  totalBytes: number;
}

export interface DiskPayload {
  volumes: Volume[];
}

export interface ModelUsage {
  model: string;
  tokens: number;
}

export interface QuotaPayload {
  /** False when there is nothing to read — not the same as a quiet window. */
  available: boolean;
  reason: string | null;
  provider: string;
  /** Counted inside the current block, once per reply. All zero when there is none. */
  tokensIn: number;
  tokensOut: number;
  cacheRead: number;
  cacheWrite: number;
  requests: number;
  /** Block length in hours. */
  windowHours: number;
  /**
   * When the current block began, or null when the last one has ended and the
   * next request starts another. Reconstructed from transcripts: the provider
   * does not publish its window, so treat the reset time as an estimate.
   */
  blockStartMs: number | null;
  /** Until the current block ends. Zero when there is none. */
  resetsInMs: number;
  /** Tokens per minute over the last quarter of the block length. */
  burnPerMin: number;
  models: ModelUsage[];
  /** The last `windowHours`, rolling, whatever block each request fell in. */
  history: number[];
  /**
   * The budget the user configured, not a limit read from a provider — no local
   * source exposes the real plan limit. Null means none set, and the widget
   * shows counts without a percentage rather than inventing one.
   */
  budgetTokens: number | null;
}

/** Renderer → engine on `quota:command`. Mirrors `Command` in `quota.rs`. */
export interface QuotaCommand {
  action: 'set_root';
  /** Folder holding one subfolder of `.jsonl` transcripts per project. Null means the default. */
  path: string | null;
}

/**
 * Worked out from how each transcript ends. `tool` is a call that has not
 * returned, which is also all a permission prompt looks like — nothing is
 * written until it is answered — so nothing claims to know it is one.
 */
export type AgentState = 'error' | 'waiting' | 'tool' | 'working';

/** Mirrors `AgentSession` in `agents.rs`. */
export interface AgentSession {
  /** The transcript's name, which is the session's id. */
  id: string;
  /** The folder the agent works in, or the repository a worktree belongs to. */
  project: string;
  worktree: string | null;
  state: AgentState;
  /**
   * When it entered `state`: the prompt that started the turn, the oldest tool
   * call still unanswered, or the line that stopped it.
   */
  sinceMs: number;
  /** Sub-agents it started that are still at work. */
  subagents: number;
  /**
   * What the session runs in, from the session file the agent keeps while
   * it is open. Null when Kehai can't tell, and then a tap does nothing.
   */
  via: AgentVia | null;
}

export type AgentVia = 'desktop' | 'vscode' | 'terminal';

/** Renderer → engine on `agents:command`. Never forwarded from a remote panel. */
export interface AgentCommand {
  action: 'jump';
  id: string;
}

/** Engine → renderer on `agents:jumped`, once for each jump. */
export interface AgentJumped {
  id: string;
  ok: boolean;
  via: AgentVia | null;
  /** Why not, for the log. The panel only says it couldn't. */
  reason: string | null;
}

/** Engine → renderer on `dev:agents`. Mirrors `AgentsPayload` in `agents.rs`. */
export interface AgentsPayload {
  /** False when there is nothing to read — not the same as no sessions. */
  available: boolean;
  reason: string | null;
  /**
   * Sessions written to in the last hour, the ones waiting on you first and
   * longest-waiting first within each state.
   */
  sessions: AgentSession[];
}

export interface MediaPayload {
  playing: boolean;
  title: string;
  artist: string;
  elapsedSec: number;
  durationSec: number;
  hasArt: boolean;
  player: string;
  /**
   * The player's own app id, the one its notifications and Start entry carry,
   * so a dock button for that app can say it is playing. Null when the player
   * gave none.
   */
  playerApp: string | null;
  /** The player takes a new position. Some browser tabs don't. */
  canSeek: boolean;
}

/**
 * Engine → renderer on `media:volume`: this computer's main output, as the
 * volume keys turn it, whatever is playing. Null where Kehai can't reach it.
 * Mirrors `VolumePayload` in `media.rs`.
 */
export interface VolumePayload {
  /** 0 to 100. */
  level: number;
  muted: boolean;
}

/** Renderer → engine on `media:command`. Mirrors `Command` in `media.rs`. */
export type MediaCommand =
  | { action: 'playpause' | 'next' | 'previous' }
  | { action: 'seek'; positionSec: number }
  /** Unmutes too, as the volume keys do. */
  | { action: 'volume'; level: number }
  | { action: 'mute'; muted: boolean };

/** Engine → renderer on `flow:pomodoro`. Mirrors `SprintPayload` in `flow.rs`. */
export interface SprintPayload {
  /** Idle is a block waiting to be started; it shows its full length. */
  state: 'idle' | 'running' | 'paused';
  mode: 'focus' | 'break';
  remainingSec: number;
  /**
   * The block on screen, which is not always the configured length: a changed
   * setting applies from the next block, not mid-countdown.
   */
  lengthSec: number;
  /** Which focus block this is, or which one the break follows. 1-based. */
  index: number;
  total: number;
  /** Kept across restarts, and reset at local midnight. */
  focusedTodaySec: number;
}

/**
 * Renderer → engine on `flow:command`. Mirrors `Command` in `flow.rs`. Start
 * and pause are separate rather than one toggle, so a command that arrives
 * twice cannot undo itself.
 */
export type FlowCommand =
  | { action: 'start' }
  | { action: 'pause' }
  | { action: 'skip' }
  | { action: 'reset' }
  | { action: 'configure'; focusMin: number; breakMin: number; sprints: number };

export interface ClockPayload {
  iso: string;
}

export interface NotifyItem {
  id: number;
  /** The app's own id, which stays put when its name changes. Rules are kept under it. */
  app: string;
  source: string;
  title: string;
  body: string;
  atMs: number;
  /** Its app shows its name only: the engine sends no title or body. */
  nameOnly: boolean;
  /**
   * What a tap on it opens on the PC: its app, or Windows' own notification
   * list for one Kehai can't trace to an app (a tray icon's pop-up, Windows'
   * own notices). Null where neither opens, and on a remote panel's copy.
   */
  opens: 'app' | 'list' | null;
}

/** One app with notifications in the list. Mirrors `App` in `notify.rs`. */
export interface NotifyApp {
  id: string;
  name: string;
  /** How many of its notifications are in the list, shown or not. */
  count: number;
  lastMs: number;
}

export interface NotifyPayload {
  /** False when the platform refused access — not the same as an empty tray. */
  available: boolean;
  /**
   * True until Kehai has been told it may read notifications. Nothing is read,
   * and the platform is asked nothing, before that.
   */
  pending: boolean;
  reason: string | null;
  /** What the panel may show. A hidden app's never arrive. */
  items: NotifyItem[];
  /** Every app in the list, hidden ones too. Always empty on a remote panel. */
  apps: NotifyApp[];
  /** On a remote panel, when the host shows remote panels none of them. */
  withheld: boolean;
}

/** What reaches the panel from one app. Mirrors `Rule` in `notify.rs`. */
/**
 * Engine → local renderer on `notify:icons`: the own icon of each app the
 * tile shows, as data URLs by app id. A remote panel never gets it and draws
 * initials. Mirrors `Icons` in `notify.rs`.
 */
export interface NotifyIconsPayload {
  icons: Record<string, string>;
}

export type NotifyRule = 'show' | 'name' | 'hide';

/** What a remote panel gets: the same as here, each app and how many, or nothing. */
export type NotifyRemote = 'same' | 'name' | 'nothing';

/**
 * Renderer → engine on `notify:command`. Mirrors `Command` in `notify.rs`.
 * `listen` is the go-ahead to ask for access and start reading; sent again, it
 * asks again after a refusal.
 */
export type NotifyCommand =
  | { action: 'listen' }
  | { action: 'dismiss'; id: number }
  /** The ones the tile shows. Without ids, all it may show; a hidden app's are never cleared. */
  | { action: 'clear'; ids?: number[] }
  /**
   * Brings `id`'s app forward, or opens Windows' list for it. Once its app
   * came forward, `ids` (what the row stands for) are cleared. Never
   * forwarded from a remote panel.
   */
  | { action: 'open'; id: number; ids: number[] };

/** Engine → local renderer on `notify:opened`, once for each open. */
export interface NotifyOpened {
  id: number;
  ok: boolean;
  /**
   * Its window came to the front; it had none, so it was started as the Start
   * menu would; or Windows' list was opened instead.
   */
  how: 'front' | 'started' | 'list' | null;
  /** Why not, for the log. The panel only says it couldn't. */
  reason: string | null;
}

/**
 * Renderer → engine on `notify:rules`, at launch and on every change. Its own
 * topic, so the bus's one retained command per topic cannot drop a `listen`.
 * An app not named shows. Mirrors `RulesCommand` in `notify.rs`.
 */
export interface NotifyRules {
  apps: Record<string, NotifyRule>;
  remote: NotifyRemote;
}

export interface ArtPayload {
  /** Data URL of the current cover, or null when the player exposes none. */
  dataUrl: string | null;
}

/** One connected display. Mirrors `Display` in `display.rs`. */
export interface DisplayInfo {
  /** Stable across restarts where the platform has a device path for it. */
  id: string;
  /** As the system numbers it, so 2 here is 2 in its own display settings. */
  number: number;
  /** What the monitor calls itself, when it says. */
  name: string | null;
  /** Physical pixels, in the system's arrangement of all the displays. */
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
  primary: boolean;
}

/**
 * Engine → local renderer on `app:displays`. Mirrors `DisplaysPayload` in
 * `display.rs`. Never sent to a remote panel, which has no window to place.
 */
export interface DisplaysPayload {
  displays: DisplayInfo[];
  /** The display the window is on now. */
  current: string | null;
  /** The display Kehai is for, which is not `current` while it is missing. */
  chosen: string | null;
  /** Kept from when it was chosen, so a missing display can still be named. */
  chosenName: string | null;
  chosenNumber: number | null;
  /** The chosen display is not connected, so Kehai is in a window on the main one. */
  missing: boolean;
  fill: boolean;
}

/** Renderer → engine on `display:command`. Mirrors `Command` in `display.rs`. */
export type DisplayCommand = { action: 'show'; id: string; fill: boolean };

/**
 * Engine → local renderer on `os:presence`. Mirrors `PresencePayload` in
 * `presence.rs`. Never sent to a remote panel: when you are at your desk is
 * nobody else's business.
 */
export interface PresencePayload {
  /** False where the system gives no idle time: not the same as always here. */
  available: boolean;
  reason: string | null;
  /**
   * Away once nothing has been pressed, moved or touched for the delay the
   * renderer sent. Locked while the system's lock screen covers every display.
   */
  state: 'here' | 'away' | 'locked';
  /**
   * A game or a video fills a display, by Windows' own account. A tap that
   * would take the front from it asks for a second.
   */
  fullscreen: boolean;
}

/**
 * Renderer → engine on `presence:command`. Mirrors `Command` in
 * `presence.rs`. Null for never; until it arrives, nobody is ever away.
 */
export type PresenceCommand = { action: 'configure'; awayAfterSec: number | null };

/**
 * Engine → local renderer on `app:backlight`. Mirrors `BacklightPayload` in
 * `backlight.rs`. The brightness of the display Kehai is for, which the
 * display lets programs set over its own control line (DDC/CI). Never sent to
 * a remote panel: a tablet's screen is its own.
 */
export interface BacklightPayload {
  /**
   * False when that display doesn't let Kehai set it, when Kehai is not on it,
   * or on a system Kehai can't do it on yet.
   */
  available: boolean;
  /** Why not, in a sentence. */
  reason: string | null;
  /**
   * Yours, 0–100 of the display's range: what night and away come back to.
   * The slider sets it, and so do the display's own buttons by day.
   */
  yours: number | null;
  /** Where the display is now: below yours while night or away holds it down. */
  now: number | null;
}

/**
 * Renderer → engine on `backlight:command`. Mirrors `Command` in
 * `backlight.rs`. The engine writes the display once per change, never in
 * steps, since many displays save each change to their own memory.
 */
export type BacklightCommand =
  /** Yours, from the slider. */
  | { action: 'set'; level: number }
  /** Hold the display here for now. Null gives it back to yours. */
  | { action: 'hold'; level: number | null };

/** Engine → renderer on `app:update`. Mirrors `UpdatePayload` in `update.rs`. */
export interface UpdatePayload {
  /** The running version, read from the binary. */
  current: string;
  state: 'idle' | 'checking' | 'current' | 'available' | 'downloading' | 'installing' | 'failed';
  /** The newer version on offer, or null when none is known. */
  latest: string | null;
  /** That release's changelog section, as written in CHANGELOG.md. */
  notes: string | null;
  /**
   * False for the portable build and dev builds: there is no installer to hand
   * over to, so the offer is a link to the release page instead.
   */
  installable: boolean;
  /** Why `installable` is false. */
  reason: string | null;
  /** 0–1 while downloading. Null when the server sent no length. */
  progress: number | null;
  /** When a check last succeeded. */
  checkedAtMs: number | null;
  /** The last failure, cleared by the next check that succeeds. */
  error: string | null;
  /** Whether the engine checks by itself — the setting, echoed back. */
  auto: boolean;
}

/** One address another device might reach the host on. Mirrors `Address` in `remote.rs`. */
export interface RemoteAddress {
  /** The network adapter's own name, such as Ethernet or Wi-Fi. */
  adapter: string;
  ip: string;
  /** Made by software on the host (WSL, Hyper-V, Docker, a VM), so no other device can reach it. */
  virtual: boolean;
  /** Opens the panel at this address, key and name included. */
  link: string;
}

/**
 * Engine → local renderer on `app:remote`. Mirrors `RemotePayload` in
 * `remote.rs`. Never sent to a remote panel: it carries the key.
 */
export interface RemotePayload {
  on: boolean;
  listening: boolean;
  port: number;
  /** What this machine calls itself, as the links and the network name it. */
  name: string;
  /** Where another machine can open the panel, real adapters first. */
  addresses: RemoteAddress[];
  key: string | null;
  control: boolean;
  /** Remote panels connected right now. */
  clients: number;
  error: string | null;
}

/** Renderer → engine on `remote:command`. Mirrors `Command` in `remote.rs`. */
export type RemoteCommand =
  | { action: 'configure'; on: boolean; port: number; control: boolean }
  | { action: 'new_key' };

/**
 * Renderer → engine on `update:command`. Mirrors `Command` in `update.rs`.
 * Carries no URL: where updates come from is compiled into the engine.
 */
export type UpdateCommand =
  | { action: 'check' }
  | { action: 'install' }
  | { action: 'set_auto'; on: boolean }
  | { action: 'open_release' }
  | { action: 'open_support' };

/**
 * Engine → local renderer on `app:window`. Mirrors `WindowPayload` in
 * `shell.rs`. Never sent to a remote panel, which has no window here.
 */
export interface WindowPayload {
  /** A taskbar button, and a place in Alt+Tab. Off unless turned on. */
  taskbar: boolean;
  start: WindowStart;
  /** False where the desktop has no tray: then closing quits. */
  tray: boolean;
}

/** Only the tray suits a desk where a tablet is the panel. */
export type WindowStart = 'panel' | 'tray';

/** Renderer → engine on `window:command`. Mirrors `Command` in `shell.rs`. */
export type WindowCommand =
  | { action: 'hide' }
  | { action: 'quit' }
  | { action: 'set_taskbar'; on: boolean }
  | { action: 'set_start'; start: WindowStart };

/** One thing that went wrong, as About lists it. Mirrors `Problem` in `log.rs`. */
export interface LogProblem {
  atMs: number;
  /** Which part of Kehai: `poller.update`, `remote`, `panel`, `kehai`. */
  src: string;
  level: 'info' | 'warn' | 'error';
  /** In words for the panel. */
  what: string;
  /** What happens now, or what to do. */
  then: string | null;
  /** The cause as the code saw it. */
  detail: string;
  /** The same problem again, counted rather than listed again. */
  count: number;
}

/**
 * Engine → local renderer on `app:log`. Mirrors `LogPayload` in `log.rs`.
 * Never sent to a remote panel.
 */
export interface LogPayload {
  /** Where kehai.log is, when there is one. */
  file: string | null;
  /** More detail: on until Kehai restarts. */
  detail: boolean;
  /** The last few, newest first. */
  problems: LogProblem[];
  /** When Kehai last closed by crashing, until it is dismissed. */
  crashedAtMs: number | null;
}

/** Engine → local renderer on `app:log-copy`: the log's last lines, once COPY asks. */
export interface LogCopyPayload {
  text: string;
  atMs: number;
}

/** Renderer → engine on `log:command`. Mirrors `Command` in `log.rs`. */
export type LogCommand =
  | { action: 'write'; level: 'warn' | 'error'; what: string; detail: string }
  | { action: 'detail'; on: boolean }
  | { action: 'open_folder' }
  | { action: 'copy' }
  | { action: 'report' }
  | { action: 'dismiss_crash' };

/**
 * Renderer → engine on `log:context`: what the panel knows that the engine
 * does not, for a bug report. Never notification text or anything a source read.
 */
export interface LogContext {
  text: string;
}

/**
 * Engine → renderer on `game:<widget>`: what a set-up game last said. Mirrors
 * `GamePayload` in `pollers/game.rs`. Remote panels get it too; the key never
 * reaches it.
 */
export interface GamePayload {
  /** `none` once removed, `waiting` until the game first sends, `set` after, `gone` when Kehai's file is gone. */
  setup: 'none' | 'waiting' | 'set' | 'gone';
  heardMs: number | null;
  /** Heard from within the last heartbeat and a half. */
  live: boolean;
  /** The game's last post, only the blocks its widget's file asked for. */
  data: Record<string, unknown> | null;
}

/** Where a game was found for SET UP, or why not. Mirrors `Found` in `pollers/game.rs`. */
export interface GameFound {
  widget: string;
  folder: string | null;
  by: 'steam' | 'chosen';
  /** Where Kehai's file would go. */
  file: string | null;
  /** Other programs' game state files in that folder, left as they are. */
  others: string[];
  reason: string | null;
}

/** Engine → local renderer on `game:setup`. Mirrors `SetupPayload` in `pollers/game.rs`. */
export interface GameSetupPayload {
  supported: boolean;
  port: number | null;
  listening: boolean;
  error: string | null;
  games: { widget: string; name: string; folder: string; file: string; writtenMs: number }[];
  found: GameFound | null;
}

/** What the engine needs of a widget's game source. Mirrors `Source` in `pollers/game.rs`. */
export interface GameSourceSpec {
  kind: 'valve-gsi';
  steamApp: number;
  cfgDir: string;
  data: string[];
}

/** Renderer → engine on `game:command`. Mirrors `Command` in `pollers/game.rs`. */
export type GameCommand =
  | { action: 'find'; widget: string; source: GameSourceSpec }
  | { action: 'choose'; widget: string; source: GameSourceSpec }
  | { action: 'setup'; widget: string; name: string; source: GameSourceSpec; folder: string }
  | { action: 'remove'; widget: string }
  | { action: 'open'; widget: string };

/** Engine → local renderer on `widgets:local`: the files in the widgets folder. */
export interface LocalWidgetsPayload {
  folder: string;
  files: { name: string; text: string | null; error: string | null }[];
}

/** Renderer → engine on `widgets:command`. */
export type WidgetsCommand = { action: 'open' };

// ------------------------------------------------------------------ dock

/**
 * Something a dock button or a scene step opens, as the engine knows it: an
 * app by the id its Start entry carries, a Steam game by its app number, a
 * web link, or a file or folder chosen with Windows' own picker.
 */
export type DockTarget =
  | { kind: 'app'; id: string }
  | { kind: 'game'; id: string }
  | { kind: 'link'; url: string }
  | { kind: 'path'; path: string; folder: boolean };

/** One app in the Start menu, which a button can open. */
export interface DockApp {
  id: string;
  name: string;
  /** A window of it is open now. */
  running: boolean;
}

/** One installed Steam game. */
export interface DockGame {
  /** Steam's app number, as text. */
  id: string;
  name: string;
  running: boolean;
  /** From Steam's own record, 0 for never. */
  playedMs: number;
}

/**
 * Engine → local renderer on `dock:apps`: what the add sheet offers. Sent when
 * the sheet asks, never polled: first at once, then again once every app's
 * icon is made. Mirrors `AppsPayload` in `pollers/dock.rs`.
 */
export interface DockAppsPayload {
  apps: DockApp[];
  games: DockGame[];
  /** Null when Steam isn't installed, or Kehai can't find it. */
  steam: string | null;
  /** Icons and covers as data URLs, by `kind:id`. */
  icons: Record<string, string>;
}

/** What the engine knows of one pinned app or game, by `kind:id`. */
export interface DockLive {
  running: boolean;
  /** It has the microphone open now, by Windows' own record. */
  listening: boolean;
  /** Agent sessions run in it that wait on you. */
  waiting: number;
}

/**
 * Engine → renderer on `dock:state`: only what the dock's buttons name, on a
 * change. Mirrors `StatePayload` in `pollers/dock.rs`.
 */
export interface DockStatePayload {
  live: Record<string, DockLive>;
}

/**
 * Engine → renderer on `dock:icons`: the icon or cover of each app and game
 * the buttons name, as data URLs by `kind:id`. Mirrors `IconsPayload`.
 */
export interface DockIconsPayload {
  icons: Record<string, string>;
}

/**
 * Renderer → engine on `dock:pins`: everything the buttons and scenes open.
 * The engine opens nothing else. Mirrors `Pins` in `pollers/dock.rs`.
 */
export interface DockPins {
  targets: DockTarget[];
}

/** Renderer → engine on `dock:command`. Mirrors `Command` in `pollers/dock.rs`. */
export type DockCommand =
  | { action: 'list' }
  /** `at`: when it was pressed. A replayed press is older and dropped. */
  | { action: 'open'; press: string; target: DockTarget; at: number }
  | { action: 'pick'; folder: boolean };

/** Engine → local renderer on `dock:picked`: a file or folder picked in Windows' picker. */
export interface DockPicked {
  path: string;
  folder: boolean;
  name: string;
}

/** Engine → local renderer on `dock:opened`: how one open ended. */
export interface DockOpened {
  /** The press it answers, as the renderer named it. */
  press: string;
  ok: boolean;
  /** `launched` is a game handed to Steam. */
  how: 'front' | 'started' | 'launched' | 'link' | null;
  reason: string | null;
}

/** Engine → renderer on `os:mic`: the default microphone, as Windows' mic settings show it. */
export interface MicPayload {
  available: boolean;
  muted: boolean;
  /** Apps with it open now, by name, newest first. */
  listening: string[];
}

/** Renderer → engine on `mic:command`. */
export type MicCommand = { action: 'mute'; muted: boolean };
