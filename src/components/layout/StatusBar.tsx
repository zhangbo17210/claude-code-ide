import { useWorkspaceStore } from '@/stores/workspaceStore';
import { useChatStore } from '@/stores/chatStore';

export function StatusBar() {
  const workspace = useWorkspaceStore((s) => s.workspace);
  const isStreaming = useChatStore((s) => s.isStreaming);

  return (
    <div
      style={{
        height: '24px',
        minHeight: '24px',
        backgroundColor: 'var(--statusbar-bg)',
        color: 'var(--statusbar-text)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 10px',
        fontSize: '11px',
        userSelect: 'none',
        borderTop: '1px solid var(--border-primary)',
      }}
    >
      {/* Left section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {workspace && (
          <>
            {/* Git branch */}
            {workspace.gitBranch && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="18" r="3" />
                  <circle cx="6" cy="6" r="3" />
                  <path d="M13 6h3a2 2 0 0 1 2 2v7" />
                  <line x1="6" y1="9" x2="6" y2="21" />
                </svg>
                {workspace.gitBranch}
              </span>
            )}
            <span style={{ color: 'var(--text-muted)' }}>{workspace.name}</span>
          </>
        )}
      </div>

      {/* Right section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {isStreaming && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--accent-primary)' }}>
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--accent-primary)',
                animation: 'pulse 1.5s ease-in-out infinite',
              }}
            />
            Claude is thinking
          </span>
        )}
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          Claude Code IDE
        </span>
      </div>
    </div>
  );
}
