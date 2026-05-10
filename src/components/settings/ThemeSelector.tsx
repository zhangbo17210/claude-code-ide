import { useEffect, useRef } from 'react';
import { useThemeStore, Theme } from '@/stores/themeStore';

const THEMES: { id: Theme; label: string; colors: [string, string, string] }[] = [
  { id: 'dark', label: 'Dark', colors: ['#0a0a0a', '#1a1a1a', '#7c5cff'] },
  { id: 'light', label: 'Light', colors: ['#ffffff', '#ebebeb', '#7c5cff'] },
  { id: 'high-contrast', label: 'High Contrast', colors: ['#000000', '#141414', '#a78bfa'] },
];

interface ThemeSelectorProps {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
}

export function ThemeSelector({ open, onClose, anchorRef }: ThemeSelectorProps) {
  const { theme, setTheme } = useThemeStore();
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return (
    <div
      ref={popoverRef}
      style={{
        position: 'fixed',
        left: '52px',
        bottom: '48px',
        width: '200px',
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-secondary)',
        borderRadius: '8px',
        boxShadow: 'var(--shadow-md)',
        padding: '6px',
        zIndex: 100,
        animation: 'fadeIn 0.15s ease',
      }}
    >
      <div
        style={{
          padding: '4px 8px 6px',
          fontSize: '11px',
          fontWeight: 600,
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
        }}
      >
        Theme
      </div>
      {THEMES.map((t) => (
        <button
          key={t.id}
          onClick={() => {
            setTheme(t.id);
            onClose();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            width: '100%',
            padding: '8px',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            backgroundColor: theme === t.id ? 'var(--bg-active)' : 'transparent',
            transition: 'background-color var(--transition-fast)',
          }}
          onMouseEnter={(e) => {
            if (theme !== t.id) e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
          }}
          onMouseLeave={(e) => {
            if (theme !== t.id) e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          {/* Color preview */}
          <div
            style={{
              display: 'flex',
              gap: '2px',
              padding: '3px',
              borderRadius: '4px',
              border: '1px solid var(--border-primary)',
              backgroundColor: t.colors[0],
            }}
          >
            <div style={{ width: '10px', height: '14px', borderRadius: '2px', backgroundColor: t.colors[1] }} />
            <div style={{ width: '10px', height: '14px', borderRadius: '2px', backgroundColor: t.colors[2] }} />
          </div>
          <span
            style={{
              fontSize: '12px',
              color: theme === t.id ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: theme === t.id ? 500 : 400,
            }}
          >
            {t.label}
          </span>
          {theme === t.id && (
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ marginLeft: 'auto' }}
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </button>
      ))}
    </div>
  );
}
