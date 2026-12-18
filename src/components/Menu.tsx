import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

export interface MenuItem {
  id: string;
  label: string;
  /** On the right, quieter: a count, a kind. */
  detail?: ReactNode;
  icon?: ReactNode;
}

/**
 * A button that opens a short list over the panel, as a menu does, and says
 * which of it is chosen. The list opens outside the tile, which would clip it.
 */
export function MenuButton({
  label,
  items,
  value,
  onPick,
  width = 240,
}: {
  label: string;
  items: MenuItem[];
  value: string;
  onPick: (id: string) => void;
  width?: number;
}) {
  const [at, setAt] = useState<{ top: number; left: number } | null>(null);
  const button = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!at) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAt(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [at]);

  const toggle = () => {
    if (at) {
      setAt(null);
      return;
    }
    const r = button.current?.getBoundingClientRect();
    if (!r) return;
    // Right-aligned under the button, and kept on screen.
    setAt({ top: r.bottom + 4, left: Math.max(8, Math.min(window.innerWidth - width - 8, r.right - width)) });
  };

  return (
    <>
      {/*
        A tile's title bar is 28 px, the smallest a finger hits, so the button
        fills it and the pill drawn inside is the height of a tag, lined up
        with the title rather than pressed against the tile's edge.
      */}
      <button
        ref={button}
        aria-haspopup="menu"
        aria-expanded={at !== null}
        onClick={toggle}
        className="cc-menubutton"
        style={{ height: 28, minWidth: 28, maxWidth: 170, padding: 0, border: 0, background: 'transparent', display: 'inline-flex', alignItems: 'flex-end', flex: 'none' }}
      >
        <span
          style={{
            height: 22,
            minWidth: 0,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '0 8px',
            borderRadius: 6,
            border: '1px solid var(--cc-line)',
            background: 'var(--cc-pane-2)',
            color: 'var(--cc-muted)',
            fontSize: 12,
          }}
        >
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
          <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor" style={{ flex: 'none' }} aria-hidden>
            <path d="M1 2.5h6L4 6Z" />
          </svg>
        </span>
      </button>
      {at &&
        createPortal(
          <>
            <div onClick={() => setAt(null)} style={{ position: 'fixed', inset: 0, zIndex: 40 }} />
            <div
              role="menu"
              className="cc-glass"
              style={{
                position: 'fixed',
                top: at.top,
                left: at.left,
                zIndex: 41,
                width,
                maxHeight: `calc(100vh - ${at.top + 12}px)`,
                overflowY: 'auto',
                padding: 6,
                borderRadius: 16,
              }}
            >
              {items.map((item) => {
                const on = item.id === value;
                return (
                  <button
                    key={item.id}
                    role="menuitemradio"
                    aria-checked={on}
                    onClick={() => {
                      onPick(item.id);
                      setAt(null);
                    }}
                    style={{
                      height: 40,
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '0 10px',
                      border: 0,
                      borderRadius: 10,
                      background: on ? 'var(--cc-line)' : 'transparent',
                      color: 'var(--cc-text)',
                      textAlign: 'left',
                    }}
                  >
                    {item.icon}
                    <span className={on ? 'cc-title' : undefined} style={{ fontSize: 13, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.label}
                    </span>
                    {item.detail !== undefined && <span className="cc-mini">{item.detail}</span>}
                  </button>
                );
              })}
            </div>
          </>,
          document.body
        )}
    </>
  );
}
