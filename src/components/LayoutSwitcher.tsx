import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { usePress } from '../core/dock';
import type { DockButton } from '../core/dock';
import { ON_TABLET } from '../core/front';
import { PRESETS, PRESET_ORDER, useSettings } from '../core/settings';
import type { Arrangement, Layout } from '../core/types';
import { useWindowShape } from '../core/useWindowShape';
import { Icon } from '../widgets/Dock';
import { Tag } from '../widgets/chrome';

/** Presets first, then yours in the order they were made: the order a swipe walks. */
function useOrder(): string[] {
  const { settings } = useSettings();
  return [...PRESET_ORDER, ...settings.layouts.map((l) => l.id)];
}

/** Far enough to be meant, and mostly sideways, so a tap or a scroll never switches. */
const SWIPE_PX = 48;

/**
 * Sideways swipes along the header change layout on a touchscreen: left for
 * the next, right for the one before, wrapping at either end.
 *
 * Touch and pen only. A mouse drag on the header moves the window, and a mouse
 * has the button anyway.
 */
export function useLayoutSwipe() {
  const { settings, useLayout } = useSettings();
  const order = useOrder();
  const start = useRef<{ x: number; y: number; id: number } | null>(null);

  const step = (by: number) => {
    const at = Math.max(0, order.indexOf(settings.layoutId));
    useLayout(order[(at + by + order.length) % order.length]);
  };

  return {
    onPointerDown: (e: ReactPointerEvent) => {
      start.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY, id: e.pointerId };
    },
    onPointerUp: (e: ReactPointerEvent) => {
      const s = start.current;
      start.current = null;
      if (!s || s.id !== e.pointerId) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };
}

/** What each preset is for, in a few words beside its name. */
const ABOUT: Record<string, string> = {
  stage: 'one big readout',
  panel: 'everything at once',
  ambient: 'a few values, large',
};

/** One entry in the list: a layout to use, or a scene to run. */
interface Entry {
  key: string;
  section: 'Presets' | 'Yours' | 'Scenes';
  name: string;
  about: string;
  layout?: Layout;
  scene?: DockButton;
}

/** A layout's tiles in this window's shape, drawn small: which one it is at a glance. */
function Thumb({ arrangement }: { arrangement: Arrangement }) {
  const { cols, rows } = arrangement.grid;
  const W = 34;
  const H = 26;
  const s = Math.min(W / cols, H / rows);
  const ox = (W - cols * s) / 2;
  const oy = (H - rows * s) / 2;
  return (
    <span aria-hidden className="cc-ico" style={{ width: 40, height: 32, borderRadius: 8 }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {arrangement.tiles.map((t, i) => {
          const [r1, c1, r2, c2] = t.area;
          return (
            <rect
              key={i}
              x={ox + (c1 - 1) * s + 0.6}
              y={oy + (r1 - 1) * s + 0.6}
              width={Math.max(1, (c2 - c1) * s - 1.2)}
              height={Math.max(1, (r2 - r1) * s - 1.2)}
              rx={1.2}
              fill={i === 0 ? 'var(--cc-accent)' : 'var(--cc-muted)'}
              opacity={i === 0 ? 0.7 : 0.35}
            />
          );
        })}
      </svg>
    </span>
  );
}

/**
 * The layout on screen, named in the header, and a tap away from any other,
 * or a scene from the dock. The list opens in the middle of the panel rather
 * than under the header, which can be hiding itself at the top edge. With a
 * keyboard, Ctrl K opens it and typing narrows it.
 */
export function LayoutSwitcher({ onManage }: { onManage: () => void }) {
  const { settings, layout, useLayout } = useSettings();
  const order = useOrder();
  const shape = useWindowShape().shape;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const { press, saidOf } = usePress(useLayout);
  const list = useRef<HTMLDivElement | null>(null);

  const entries = useMemo<Entry[]>(() => {
    const out: Entry[] = [];
    for (const id of order) {
      const preset = PRESETS[id];
      const mine = settings.layouts.find((l) => l.id === id);
      const l = preset ?? mine;
      if (!l) continue;
      out.push({ key: id, section: preset ? 'Presets' : 'Yours', name: l.name, about: preset ? (ABOUT[id] ?? '') : `${l.shapes[shape].tiles.length} tiles`, layout: l });
    }
    for (const b of Object.values(settings.dock.buttons)) {
      if (b.kind !== 'scene') continue;
      const n = b.steps?.length ?? 0;
      out.push({ key: `scene:${b.id}`, section: 'Scenes', name: b.name, about: `${n} ${n === 1 ? 'step' : 'steps'}`, scene: b });
    }
    return out;
  }, [order, settings.layouts, settings.dock, shape]);

  const q = query.trim().toLowerCase();
  const shown = q ? entries.filter((e) => e.name.toLowerCase().includes(q) || e.about.toLowerCase().includes(q) || e.section.toLowerCase().includes(q)) : entries;
  const sel = shown[Math.min(at, shown.length - 1)];

  const show = () => {
    setQuery('');
    // Opens on the layout in use, so Enter alone changes nothing.
    setAt(Math.max(0, entries.findIndex((e) => e.key === settings.layoutId)));
    setOpen(true);
  };

  // Ctrl K, or ⌘K, from anywhere on the panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) setOpen(false);
        else show();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    list.current?.querySelector('[data-sel="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [at, open]);

  const act = (e: Entry | undefined) => {
    if (!e) return;
    if (e.layout) {
      useLayout(e.layout.id);
      setOpen(false);
    } else if (e.scene && press(e.scene, () => undefined)) {
      setOpen(false);
    }
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setAt((i) => Math.min(shown.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setAt((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      act(sel);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    }
  };

  const verb = sel?.scene ? 'Run' : 'Use';

  return (
    <>
      <button
        // Remounts on every change of layout, which replays the flash: a swipe
        // that landed says where it landed.
        key={layout.id}
        className="cc-barchip cc-flash"
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Change layout (Ctrl K). On a touchscreen, swipe along the header."
        onClick={() => (open ? setOpen(false) : show())}
        style={{ maxWidth: 220 }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{layout.name}</span>
        <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor" style={{ flex: 'none' }}>
          <path d="M1 2.5h6L4 6Z" />
        </svg>
      </button>
      {open &&
        createPortal(
          <>
            <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'rgb(0 0 0 / 0.35)' }} />
            <div
              role="dialog"
              aria-label="Layouts and scenes"
              className="cc-glass"
              onKeyDown={onListKey}
              style={{
                position: 'fixed',
                zIndex: 41,
                left: '50%',
                top: 'max(12px, 10vh)',
                transform: 'translateX(-50%)',
                width: 'min(560px, calc(100vw - 24px))',
                maxHeight: 'calc(100vh - max(24px, 20vh))',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 20,
                overflow: 'hidden',
              }}
            >
              <div className="cc-keyboard-only" style={{ flex: 'none', height: 52, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', borderBottom: '1px solid var(--cc-line)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--cc-muted)" strokeWidth="1.8" aria-hidden style={{ flex: 'none' }}>
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-4-4" />
                </svg>
                <input
                  autoFocus={!ON_TABLET && !matchMedia('(pointer: coarse)').matches}
                  aria-label="Find a layout or scene"
                  placeholder="Layouts and scenes"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setAt(0);
                  }}
                  spellCheck={false}
                  style={{ flex: 1, minWidth: 0, font: 'inherit', fontSize: 15, color: 'var(--cc-text)', background: 'transparent', border: 0, outline: 'none' }}
                />
                <span className="cc-key">Esc</span>
              </div>

              <div ref={list} role="listbox" aria-label="Layouts and scenes" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '2px 0 8px' }}>
                {shown.length === 0 && <div className="cc-mini" style={{ padding: '18px 16px' }}>Nothing called that</div>}
                {shown.map((e, i) => {
                  const on = e.key === settings.layoutId;
                  const said = e.scene ? saidOf(e.scene.id) : undefined;
                  const first = i === 0 || shown[i - 1].section !== e.section;
                  return (
                    <div key={e.key}>
                      {first && <div className="cc-sec">{e.section}</div>}
                      <button
                        role="option"
                        aria-selected={sel === e}
                        data-sel={sel === e}
                        onPointerMove={() => setAt(i)}
                        onClick={() => act(e)}
                        style={{
                          width: 'calc(100% - 16px)',
                          margin: '0 8px',
                          height: 48,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '0 8px',
                          border: 0,
                          borderRadius: 12,
                          background: sel === e ? 'var(--cc-line)' : 'transparent',
                          color: 'var(--cc-text)',
                          textAlign: 'left',
                        }}
                      >
                        {e.layout ? (
                          <Thumb arrangement={e.layout.shapes[shape]} />
                        ) : (
                          <span aria-hidden className="cc-ico" style={{ width: 40, height: 32, borderRadius: 8, color: 'var(--cc-text)' }}>
                            <Icon glyph={e.scene?.glyph ?? 'play'} size={18} />
                          </span>
                        )}
                        <span style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'baseline', gap: 8 }}>
                          <span className="cc-title" style={{ flex: '0 1 auto', minWidth: 0, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {e.name}
                          </span>
                          <span className="cc-mini" style={{ flex: '1 1 0', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {e.about}
                          </span>
                        </span>
                        {said ? (
                          <span className="cc-mini" style={{ flex: 'none', color: said.color }}>
                            {said.text}
                          </span>
                        ) : (
                          on && <Tag tone="accent">In use</Tag>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="cc-actionbar" style={{ height: 52 }}>
                <span className="cc-mini" style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {sel ? (sel.key === settings.layoutId ? `${sel.name} is on screen` : sel.name) : ''}
                </span>
                <button
                  className="cc-chip cc-bare"
                  style={{ minHeight: 36, padding: '0 12px', color: 'var(--cc-muted)' }}
                  onClick={() => {
                    setOpen(false);
                    onManage();
                  }}
                >
                  Manage layouts
                </button>
                <button className="cc-chip cc-primary" style={{ minHeight: 36, padding: '0 16px', gap: 8 }} disabled={!sel} onClick={() => act(sel)}>
                  {verb}
                  <span className="cc-keyboard-only" aria-hidden style={{ fontSize: 11, opacity: 0.7 }}>
                    ↵
                  </span>
                </button>
              </div>
            </div>
          </>,
          document.body
        )}
    </>
  );
}
