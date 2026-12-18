import { useEffect, useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { bus } from '../core/bus';
import { mmss, p2 } from '../core/format';
import { ON_TABLET, SAID_MS, SURE_MS, useSaid, useSure } from '../core/front';
import type { Said } from '../core/front';
import { useHideText } from '../core/quiet';
import { REMOTE_PANEL } from '../core/remoteSource';
import { useSettings } from '../core/settings';
import { useTileSize } from '../core/TileSize';
import { useTopic } from '../core/useTopic';
import type { NotifyCommand, NotifyIconsPayload, NotifyItem, NotifyOpened, NotifyPayload, SprintPayload } from '../core/payloads';
import type { WidgetProps } from '../core/types';
import { MenuButton } from '../components/Menu';
import { AppIcon, Pane } from './chrome';

/** An app's name, short enough to sit beside the time. Dim: which app is not news. */
function shortSource(source: string): string {
  return source.replace(/\s+/g, ' ').trim().slice(0, 18);
}

/** The filter that shows every app. */
const ALL = '*';

function timeOf(atMs: number): string {
  if (!atMs) return '--:--';
  const d = new Date(atMs);
  return `${p2(d.getHours())}:${p2(d.getMinutes())}`;
}

function clear(ids: number[]) {
  bus.publish<NotifyCommand>('notify:command', 'widget.notify', { action: 'clear', ids });
}

/**
 * One row on the tile: a notification, or every one from an app set to show
 * its name only, as one row with how many.
 */
interface Line {
  key: string;
  app: string;
  source: string;
  atMs: number;
  /** Everything the row stands for, which its dismiss clears. */
  ids: number[];
  item: NotifyItem | null;
  /** What a tap opens, as the engine traced it. */
  opens: NotifyItem['opens'];
}

/** Newest first, as the items come. A name-only app's row sits where its newest one would. */
function lines(items: NotifyItem[]): Line[] {
  const out: Line[] = [];
  const grouped = new Map<string, Line>();
  for (const item of items) {
    const opens = item.opens ?? null;
    if (!item.nameOnly) {
      out.push({ key: `${item.id}:${item.atMs}`, app: item.app, source: item.source, atMs: item.atMs, ids: [item.id], item, opens });
      continue;
    }
    const group = grouped.get(item.app);
    if (group) {
      group.ids.push(item.id);
      continue;
    }
    const line = { key: `app:${item.app}`, app: item.app, source: item.source, atMs: item.atMs, ids: [item.id], item: null, opens };
    grouped.set(item.app, line);
    out.push(line);
  }
  return out;
}

/** What a tap did, by how the engine got there. */
const OPENED: Record<NonNullable<NotifyOpened['how']>, string> = {
  front: 'Opened',
  started: 'Starting it',
  list: 'Opened Windows’ list',
};

/**
 * Opening a row's app on the PC, and what the last tap on each row led to,
 * for a moment. A row its app came forward for leaves once the engine has
 * cleared it, so it says so first.
 */
function useOpen() {
  const { said, say } = useSaid();
  const sure = useSure();

  useEffect(() => {
    const stop = bus.subscribe('notify:opened', (e) => {
      // The bus hands back the last answer on subscribe. Only a fresh one is news.
      if (Date.now() - e.ts > SAID_MS) return;
      const r = e.data as NotifyOpened;
      say(
        String(r.id),
        r.ok && r.how
          ? { text: OPENED[r.how], color: 'var(--cc-text)' }
          : { text: 'Couldn’t open it', color: 'var(--cc-danger)' }
      );
    });
    return stop;
    // `say` only sets state and timers it owns, so the first one serves.
  }, []);

  const open = (line: Line) => {
    if (!line.opens) return;
    const key = String(line.ids[0]);
    if (ON_TABLET) {
      say(key, { text: 'Open it on the PC', color: 'var(--cc-muted)' });
      return;
    }
    if (!sure(key)) {
      say(key, { text: 'Tap again to open', color: 'var(--cc-accent)' }, SURE_MS);
      return;
    }
    bus.publish<NotifyCommand>('notify:command', 'widget.notify', { action: 'open', id: line.ids[0], ids: line.ids });
  };

  // A row is keyed by its first notification, which the answer names.
  const saidOf = (line: Line): Said | undefined => said[String(line.ids[0])];
  return { open, saidOf };
}

/** Enter or Space on something drawn as a row rather than a button. */
const onKey = (go: () => void) => (e: KeyboardEvent) => {
  if (e.target !== e.currentTarget) return;
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    go();
  }
};

function Row({
  line,
  dense,
  said,
  icon,
  showSource,
  onOpen,
}: {
  line: Line;
  dense: boolean;
  said?: Said;
  icon?: string;
  /** The app's name beside what it says: left out where the tile is narrow and an icon says it. */
  showSource: boolean;
  onOpen?: (line: Line) => void;
}) {
  const item = line.item;
  const [pressed, setPressed] = useState(false);
  const tappable = Boolean(onOpen && line.opens);
  // Every row that opens says so, except on a tablet, which can't.
  const cue = tappable && !ON_TABLET;
  const go = () => onOpen?.(line);
  const px = dense ? 24 : 28;
  // What it says leads; which app sent it is beside it, dimmer, and its icon
  // already says the same at a glance.
  const title = item ? item.title || item.body || '(no text)' : `${line.ids.length} new`;
  const under = item ? (item.title && item.body ? item.body : null) : 'what they say isn’t shown';
  return (
    <div
      className="cc-notify-row"
      role={tappable ? 'button' : undefined}
      tabIndex={tappable ? 0 : undefined}
      aria-label={tappable ? (line.opens === 'list' ? 'Open it in Windows’ notification list' : `Open ${line.source}`) : undefined}
      onClick={tappable ? go : undefined}
      onKeyDown={tappable ? onKey(go) : undefined}
      onPointerDown={tappable ? () => setPressed(true) : undefined}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      data-notify-row={line.ids[0]}
      style={{
        flex: 'none',
        width: 'calc(100% - 16px)',
        margin: '0 8px',
        padding: dense ? '6px 8px' : '7px 8px',
        borderRadius: 12,
        display: 'flex',
        alignItems: dense || !under ? 'center' : 'flex-start',
        gap: 12,
        minWidth: 0,
        cursor: tappable ? 'pointer' : undefined,
        background: pressed ? 'var(--cc-pane-2)' : undefined,
      }}
    >
      <span style={{ display: 'inline-flex', marginTop: dense || !under ? 0 : 1 }}>
        <AppIcon src={icon} name={line.source} px={px} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
          <span
            style={{ flex: '0 1 auto', minWidth: 0, fontSize: dense ? 13 : 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: item ? undefined : 'var(--cc-muted)' }}
            className={item ? 'cc-title' : undefined}
            title={item ? title : undefined}
          >
            {title}
          </span>
          {/* Where it came from gives way first: the icon already says it. */}
          {showSource ? (
            <span className="cc-mini" style={{ flex: '0 100 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {shortSource(line.source)}
            </span>
          ) : null}
          <span style={{ flex: 1 }} />
          {said ? (
            <span className="cc-mini" style={{ flex: 'none', color: said.color, whiteSpace: 'nowrap' }}>
              {said.text}
            </span>
          ) : (
            <span className="cc-mini" style={{ flex: 'none' }}>{timeOf(line.atMs)}</span>
          )}
        </div>
        {!dense && under && (
          <div className="cc-mini" style={{ fontSize: 13, color: 'var(--cc-muted)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {under}
          </div>
        )}
      </div>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', alignSelf: 'center' }}>
        <button
          className="cc-dismiss"
          onClick={(e) => {
            // The row opens; its cross only dismisses.
            e.stopPropagation();
            clear(line.ids);
          }}
          aria-label="Dismiss"
          title={item ? 'Dismiss — also clears it from the system tray' : 'Dismiss them all — also clears them from the system tray'}
        >
          <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
        {cue && (
          <span aria-hidden className="cc-notify-cue" style={{ width: 20, textAlign: 'center', fontSize: 15, lineHeight: 1, color: 'var(--cc-dim)' }}>
            ›
          </span>
        )}
      </div>
    </div>
  );
}

/** Newer than this is under Now; the rest under Earlier. */
const NOW_MS = 15 * 60_000;

/** How many, and from how many apps, while a focus block holds the list back. */
function Count({ items, why }: { items: NotifyItem[]; why: string }) {
  const size = useTileSize();
  const apps = new Set(items.map((i) => i.app)).size;
  return (
    <div style={{ margin: 'auto', textAlign: 'center', padding: 16 }}>
      <div className="cc-display" style={{ fontSize: Math.max(28, Math.min(96, size.h * 0.28)), lineHeight: 1, color: 'var(--cc-text)' }}>
        {items.length}
      </div>
      <div className="cc-label" style={{ marginTop: 12 }}>
        {items.length === 0 ? 'Nothing waiting' : `waiting, from ${apps} ${apps === 1 ? 'app' : 'apps'}`}
      </div>
      <div className="cc-mini" style={{ marginTop: 8 }}>
        {why}
      </div>
    </div>
  );
}

export function NotificationSink(_: WidgetProps) {
  const { settings, allowNotifications } = useSettings();
  const feed = useTopic<NotifyPayload>('sys:notify');
  const sprint = useTopic<SprintPayload>('flow:pomodoro');
  const size = useTileSize();
  const hideText = useHideText();
  // An app's id, or ALL.
  const [filter, setFilter] = useState(ALL);
  const { open, saidOf } = useOpen();

  const icons = useTopic<NotifyIconsPayload>('notify:icons')?.icons;

  // Every app with a row, by name: what the menu filters by.
  const apps = useMemo(() => {
    const seen = new Map<string, { name: string; n: number }>();
    for (const i of feed?.items ?? []) {
      const a = seen.get(i.app);
      if (a) a.n += 1;
      else seen.set(i.app, { name: shortSource(i.source), n: 1 });
    }
    return [...seen].sort((a, b) => a[1].name.localeCompare(b[1].name));
  }, [feed]);

  if (!feed) {
    return (
      <Pane label="Notifications">
        <span className="cc-mini">Nothing heard yet</span>
      </Pane>
    );
  }

  // Not refused, just not asked: a quiet tile with the one button that asks.
  // A remote panel cannot give the host's go-ahead, so it only says so.
  if (feed.pending) {
    return (
      <Pane label="Notifications">
        <div style={{ margin: 'auto', textAlign: 'center', padding: 16 }}>
          <div style={{ fontSize: 14, color: 'var(--cc-muted)' }}>Not allowed yet</div>
          <div className="cc-mini" style={{ marginTop: 4, lineHeight: 1.6 }}>
            {REMOTE_PANEL ? 'Allow it on the machine Kehai runs on.' : 'Kehai reads none of them until you allow it.'}
          </div>
          {!REMOTE_PANEL && (
            <button className="cc-chip" style={{ marginTop: 16, padding: '6px 16px' }} onClick={allowNotifications}>
              Allow
            </button>
          )}
        </div>
      </Pane>
    );
  }

  // A refused listener must not look like a quiet day.
  if (!feed.available) {
    return (
      <Pane label="Notifications">
        <div style={{ margin: 'auto', textAlign: 'center', padding: 16 }}>
          <div style={{ fontSize: 14, color: 'var(--cc-danger)' }}>Can’t read notifications</div>
          <div className="cc-mini" style={{ marginTop: 8, lineHeight: 1.6 }}>{feed.reason}</div>
        </div>
      </Pane>
    );
  }

  // The host shows remote panels none of them, and this is one.
  if (feed.withheld) {
    return (
      <Pane label="Notifications">
        <div style={{ margin: 'auto', textAlign: 'center', padding: 16 }}>
          <div style={{ fontSize: 14, color: 'var(--cc-muted)' }}>Kept on the PC</div>
          <div className="cc-mini" style={{ marginTop: 8, lineHeight: 1.6 }}>
            The PC shows remote panels none of its notifications.
          </div>
        </div>
      </Pane>
    );
  }

  const focusing = settings.notify.quietFocus && sprint?.state === 'running' && sprint.mode === 'focus';
  if (focusing && !hideText) {
    return (
      <Pane label="Notifications" right="Focusing">
        <Count items={feed.items} why={`The list comes back at the break, in ${mmss(sprint.remainingSec)}.`} />
      </Pane>
    );
  }

  // Nobody is at the desk: how many, not who from or what they say.
  if (hideText) {
    return (
      <Pane label="Notifications">
        <div style={{ margin: 'auto', textAlign: 'center', padding: 16 }}>
          <div style={{ fontSize: 14, color: 'var(--cc-muted)' }}>
            {feed.items.length === 0 ? 'Nothing waiting' : `${feed.items.length} waiting`}
          </div>
          {feed.items.length > 0 && (
            <div className="cc-mini" style={{ marginTop: 4 }}>
              Hidden while you’re away
            </div>
          )}
        </div>
      </Pane>
    );
  }

  // An app that has gone from the list leaves nothing to filter by.
  const on = apps.some(([id]) => id === filter) ? filter : ALL;
  const visible = feed.items.filter((i) => on === ALL || i.app === on);
  const rows = lines(visible);
  const dense = size.h < 320;
  const onName = apps.find(([id]) => id === on)?.[1].name;
  const textless = REMOTE_PANEL && feed.items.length > 0 && feed.items.every((i) => i.nameOnly);
  // Grouped by when, in a tile tall enough for two lines a row: in a short
  // one the labels cost a row each.
  const grouped = !dense;
  // A narrow tile keeps the line for what it says; the icon names the app,
  // unless there is none to draw.
  const sourceFits = size.w >= 460;
  const newest = rows[0]?.atMs ?? 0;
  const firstEarlier = rows.findIndex((r) => newest - r.atMs > NOW_MS || Date.now() - r.atMs > NOW_MS);
  const nowCount = firstEarlier < 0 ? rows.length : firstEarlier;

  const menu =
    apps.length > 1 && size.w >= 240 ? (
      <MenuButton
        label={onName ?? 'All apps'}
        value={on}
        onPick={setFilter}
        items={[
          { id: ALL, label: 'All apps', detail: feed.items.length },
          ...apps.map(([id, a]) => ({ id, label: a.name, detail: a.n, icon: <AppIcon src={icons?.[id]} name={a.name} px={20} /> })),
        ]}
      />
    ) : undefined;

  return (
    <Pane label="Notifications" padded={false} right={menu}>
      {/*
        Rows that don't fit whole wrap into a second column, which is out of
        sight: a row cut through is a tap target cut through.
      */}
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', flexWrap: 'wrap', alignContent: 'flex-start', paddingTop: grouped ? 0 : 4 }}>
        {rows.length === 0 ? (
          <div style={{ margin: 'auto', width: '100%', textAlign: 'center' }}>
            <span className="cc-mini">Nothing waiting</span>
          </div>
        ) : (
          rows.map((line, i) => {
            const row = <Row key={line.key} line={line} dense={dense} said={saidOf(line)} icon={icons?.[line.app]} showSource={sourceFits || !icons?.[line.app]} onOpen={open} />;
            if (!grouped || (i !== 0 && i !== nowCount)) return row;
            // A label goes with its first row, so it never stands alone at the foot.
            return (
              <div key={line.key} style={{ flex: 'none', width: '100%' }}>
                <div className="cc-sec">{i < nowCount ? 'Now' : 'Earlier'}</div>
                {row}
              </div>
            );
          })
        )}
      </div>

      <div className="cc-actionbar">
        <span className="cc-mini" style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {textless
            ? 'What they say stays on the PC'
            : on === ALL
              ? `${feed.items.length} shown`
              : `${visible.length} of ${feed.items.length} shown`}
        </span>
        {visible.length > 0 && (
          <button
            className="cc-chip cc-bare"
            style={{ minHeight: 36, padding: '0 12px' }}
            onClick={() => clear(visible.map((i) => i.id))}
            title="Dismiss what the tile shows, here and in the system tray. A hidden app's stay."
          >
            {onName ? `Clear ${onName}` : 'Clear all'}
          </button>
        )}
      </div>
    </Pane>
  );
}
