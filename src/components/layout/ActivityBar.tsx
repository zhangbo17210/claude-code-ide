import { useState, useRef, forwardRef } from 'react';
import { ThemeSelector } from '@/components/settings/ThemeSelector';
import { useTerminalStore } from '@/stores/terminalStore';

interface ActivityBarProps {
  activePanel: 'explorer' | 'search' | 'git' | null;
  chatVisible: boolean;
  onTogglePanel: (panel: 'explorer' | 'search' | 'git') => void;
  onToggleChat: () => void;
}

const icons = {
  files: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
      <polyline points="13 2 13 9 20 9" />
    </svg>
  ),
  search: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  git: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="18" r="3" />
      <circle cx="6" cy="6" r="3" />
      <path d="M13 6h3a2 2 0 0 1 2 2v7" />
      <line x1="6" y1="9" x2="6" y2="21" />
    </svg>
  ),
  chat: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  terminal: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  ),
  settings: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  ),
};

export function ActivityBar({ activePanel, chatVisible, onTogglePanel, onToggleChat }: ActivityBarProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLButtonElement>(null);
  const terminalVisible = useTerminalStore((s) => s.terminalVisible);
  const toggleTerminal = useTerminalStore((s) => s.toggleTerminal);

  return (
    <div
      style={{
        width: '48px',
        minWidth: '48px',
        height: '100%',
        backgroundColor: 'var(--activity-bar-bg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: '4px',
        borderRight: '1px solid var(--border-primary)',
      }}
    >
      {/* Top section */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', flex: 1 }}>
        <ActivityItem
          icon={icons.files}
          active={activePanel === 'explorer'}
          onClick={() => onTogglePanel('explorer')}
          tooltip="Explorer"
        />
        <ActivityItem
          icon={icons.search}
          active={activePanel === 'search'}
          onClick={() => onTogglePanel('search')}
          tooltip="Search"
        />
        <ActivityItem
          icon={icons.git}
          active={activePanel === 'git'}
          onClick={() => onTogglePanel('git')}
          tooltip="Source Control"
        />
      </div>

      {/* Bottom section */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', paddingBottom: '8px' }}>
        <ActivityItem
          icon={icons.chat}
          active={chatVisible}
          onClick={onToggleChat}
          tooltip="Claude Chat"
        />
        <ActivityItem
          icon={icons.terminal}
          active={terminalVisible}
          onClick={toggleTerminal}
          tooltip="Terminal"
        />
        <ActivityItem
          ref={settingsRef}
          icon={icons.settings}
          active={settingsOpen}
          onClick={() => setSettingsOpen((prev) => !prev)}
          tooltip="Settings"
        />
      </div>

      <ThemeSelector
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        anchorRef={settingsRef}
      />
    </div>
  );
}

interface ActivityItemProps {
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
  tooltip: string;
}

const ActivityItem = forwardRef<HTMLButtonElement, ActivityItemProps>(
  ({ icon, active, onClick, tooltip }, ref) => {
    return (
      <button
        ref={ref}
        onClick={onClick}
        title={tooltip}
        style={{
          width: '44px',
          height: '44px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: active ? 'var(--text-primary)' : 'var(--text-muted)',
          position: 'relative',
          transition: 'color var(--transition-fast)',
          borderRadius: '6px',
        }}
        onMouseEnter={(e) => {
          if (!active) e.currentTarget.style.color = 'var(--text-secondary)';
          e.currentTarget.style.backgroundColor = 'var(--activity-bar-hover)';
        }}
        onMouseLeave={(e) => {
          if (!active) e.currentTarget.style.color = 'var(--text-muted)';
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        {active && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: '8px',
              bottom: '8px',
              width: '2px',
              backgroundColor: 'var(--activity-bar-active)',
              borderRadius: '0 2px 2px 0',
            }}
          />
        )}
        {icon}
      </button>
    );
  }
);
