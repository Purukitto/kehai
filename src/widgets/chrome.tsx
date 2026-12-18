import type { CSSProperties, ReactNode } from 'react';

/**
 * The shell every tile shares: pane background and an optional title. The
 * title names what the tile shows, small, in the corner, in the weight a row's
 * title has; which bus topic feeds it is for the code, not for the panel. A
 * tile whose content says what it is, a clock, goes without one.
 */
export function Pane({
  label,
  right,
  children,
  padded = true,
}: {
  label?: string;
  right?: ReactNode;
  children: ReactNode;
  padded?: boolean;
}) {
  return (
    <div
      style={{
        // Fill the tile. Without this the pane is only as tall as its content
        // and the rest of the cell shows the grid background through.
        flex: 1,
        background: 'var(--cc-pane)',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      {label && (
        <div
          style={{
            height: HEADER,
            flex: 'none',
            display: 'flex',
            alignItems: 'flex-end',
            gap: 8,
            padding: '0 16px',
            minWidth: 0,
          }}
        >
          <span className="cc-title" style={{ fontSize: 13, lineHeight: '22px', whiteSpace: 'nowrap' }}>{label}</span>
          <div style={{ flex: 1 }} />
          <span className="cc-mini" style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>
            {right}
          </span>
        </div>
      )}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          padding: padded ? 16 : 0,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** How tall a pane's title is, for a tile that works out what fits under it. */
export const HEADER = 28;

/** A plain bar: how much of something there is. */
export function Meter({ pct, color, height = 4 }: { pct: number; color: string; height?: number }) {
  return (
    <div style={{ height, background: 'var(--cc-line)', borderRadius: height / 2, overflow: 'hidden', flex: 'none' }}>
      <div style={{ height: '100%', width: `${Math.max(0, Math.min(100, pct))}%`, background: color, borderRadius: height / 2 }} />
    </div>
  );
}

export function Awaiting({ label }: { label: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center', flex: 1 }}>
      <span className="cc-label">{label}</span>
      <span style={{ fontSize: 30, fontWeight: 300, color: 'var(--cc-line-2)' }}>--</span>
      <span className="cc-mini">Nothing heard yet</span>
    </div>
  );
}

/** What a state's tag means, which sets its colour. */
export type Tone = 'accent' | 'accent-2' | 'ok' | 'danger' | 'neutral' | 'quiet';

/** A state, in a small tinted tag. */
export function Tag({ tone = 'neutral', children, style }: { tone?: Tone; children: ReactNode; style?: CSSProperties }) {
  return (
    <span className={tone === 'neutral' ? 'cc-tag' : `cc-tag cc-tag-${tone}`} style={style}>
      {children}
    </span>
  );
}

/** Up to two capitals from a name, for something with no icon of its own. */
export function initials(name: string): string {
  const words = name.replace(/[^\p{L}\p{N}\s]+/gu, ' ').split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? '?').slice(0, 1)).toUpperCase();
}

/**
 * A thing's own icon, as Windows draws it, or its initials on glass where
 * there is none: on a remote panel, or before the engine has made it.
 */
export function AppIcon({ src, name, px, tone }: { src?: string | null; name: string; px: number; tone?: 'accent' }) {
  return (
    <span
      aria-hidden
      className="cc-ico"
      style={{
        width: px,
        height: px,
        fontSize: Math.max(10, Math.round(px * 0.42)),
        ...(src ? { background: 'transparent' } : null),
        ...(tone === 'accent' && !src
          ? { color: 'var(--cc-accent)', background: 'color-mix(in srgb, var(--cc-accent) 16%, transparent)' }
          : null),
      }}
    >
      {src ? <img src={src} alt="" /> : initials(name)}
    </span>
  );
}
