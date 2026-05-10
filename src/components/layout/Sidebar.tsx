import React from 'react';
import { useWorkspaceStore } from '@/stores/workspaceStore';

interface SidebarProps {
  width: number;
  children: React.ReactNode;
}

export function Sidebar({ width, children }: SidebarProps) {
  const workspace = useWorkspaceStore((s) => s.workspace);

  return (
    <div
      style={{
        width: `${width}px`,
        minWidth: `${width}px`,
        height: '100%',
        backgroundColor: 'var(--bg-secondary)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Workspace header */}
      {workspace && (
        <div
          style={{
            padding: '8px 12px',
            borderBottom: '1px solid var(--border-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
          <span
            style={{
              fontSize: '11px',
              color: 'var(--text-secondary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {workspace.name}
          </span>
        </div>
      )}
      {children}
    </div>
  );
}
