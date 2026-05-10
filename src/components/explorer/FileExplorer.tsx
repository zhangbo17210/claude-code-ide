import { useEffect, useCallback } from 'react';
import { useWorkspaceStore } from '@/stores/workspaceStore';
import { useEditorStore } from '@/stores/editorStore';
import { listDirectory, openWorkspace } from '@/lib/fs-client';
import { open } from '@tauri-apps/plugin-dialog';
import { FileTreeNode } from '@/types/workspace';
import { FileTreeItem } from './FileTreeItem';

export function FileExplorer() {
  const { workspace, fileTree, refreshKey, setWorkspace, setFileTree } =
    useWorkspaceStore();
  const activeTabPath = useEditorStore((s) => s.activeTabPath);

  const buildFileTree = useCallback(
    async (path: string): Promise<FileTreeNode[]> => {
      try {
        const entries = await listDirectory(path);
        const nodes: FileTreeNode[] = [];

        for (const entry of entries) {
          const node: FileTreeNode = {
            name: entry.name,
            path: entry.path,
            isDir: entry.is_dir,
            size: entry.size,
            expanded: false,
          };

          if (entry.is_dir) {
            if (path === workspace?.path) {
              node.expanded = true;
              node.children = await buildFileTree(entry.path);
            }
          }

          nodes.push(node);
        }

        return nodes;
      } catch (err) {
        console.error('Failed to build file tree:', err);
        return [];
      }
    },
    [workspace?.path]
  );

  const handleOpenFolder = async () => {
    try {
      const selected = await open({
        directory: true,
        multiple: false,
        title: 'Open Workspace Folder',
      });

      if (selected) {
        const info = await openWorkspace(selected);
        setWorkspace(info);
      }
    } catch (err) {
      console.error('Failed to open folder:', err);
    }
  };

  useEffect(() => {
    if (workspace) {
      buildFileTree(workspace.path).then(setFileTree);
    }
  }, [workspace, refreshKey, buildFileTree, setFileTree]);

  if (!workspace) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          padding: '20px',
          gap: '16px',
        }}
      >
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
        <div style={{ color: 'var(--text-muted)', fontSize: '12px', textAlign: 'center' }}>
          No workspace open
        </div>
        <button
          onClick={handleOpenFolder}
          style={{
            padding: '6px 14px',
            fontSize: '12px',
            backgroundColor: 'var(--accent-primary)',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            transition: 'opacity var(--transition-fast)',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
        >
          Open Folder
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Section header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px 12px',
          borderBottom: '1px solid var(--border-primary)',
        }}
      >
        <span
          style={{
            fontSize: '11px',
            fontWeight: 600,
            textTransform: 'uppercase',
            color: 'var(--text-secondary)',
            letterSpacing: '0.5px',
          }}
        >
          Explorer
        </span>
        <button
          onClick={handleOpenFolder}
          title="Open Folder"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            padding: '2px',
            borderRadius: '3px',
            transition: 'all var(--transition-fast)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--text-primary)';
            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-muted)';
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            <line x1="12" y1="11" x2="12" y2="17" />
            <line x1="9" y1="14" x2="15" y2="14" />
          </svg>
        </button>
      </div>

      {/* File tree */}
      <div style={{ flex: 1, overflow: 'auto', paddingTop: '2px', paddingBottom: '4px' }}>
        {fileTree.map((node) => (
          <FileTreeItem
            key={node.path}
            node={node}
            depth={0}
            activePath={activeTabPath}
          />
        ))}
      </div>
    </div>
  );
}
