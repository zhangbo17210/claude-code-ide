import { useState } from 'react';
import { FileTreeNode } from '@/types/workspace';
import { useWorkspaceStore } from '@/stores/workspaceStore';
import { useEditorStore, detectLanguage } from '@/stores/editorStore';
import { readFile, listDirectory } from '@/lib/fs-client';

interface FileTreeItemProps {
  node: FileTreeNode;
  depth: number;
  activePath: string | null;
}

export function FileTreeItem({ node, depth, activePath }: FileTreeItemProps) {
  const toggleFolder = useWorkspaceStore((s) => s.toggleFolder);
  const setNodeChildren = useWorkspaceStore((s) => s.setNodeChildren);
  const openFile = useEditorStore((s) => s.openFile);
  const [hovered, setHovered] = useState(false);
  const [loading, setLoading] = useState(false);

  const isActive = !node.isDir && node.path === activePath;

  const loadChildren = async (path: string) => {
    try {
      const entries = await listDirectory(path);
      const children: FileTreeNode[] = entries.map((entry) => ({
        name: entry.name,
        path: entry.path,
        isDir: entry.is_dir,
        size: entry.size,
        expanded: false,
      }));
      setNodeChildren(path, children);
    } catch (err) {
      console.error('Failed to load directory:', err);
    }
  };

  const handleClick = async () => {
    if (node.isDir) {
      if (!node.expanded && (!node.children || node.children.length === 0)) {
        setLoading(true);
        await loadChildren(node.path);
        setLoading(false);
      } else {
        toggleFolder(node.path);
      }
    } else {
      try {
        const content = await readFile(node.path);
        const language = detectLanguage(node.name);
        openFile(node.path, node.name, content, language);
      } catch (err) {
        console.error('Failed to read file:', err);
      }
    }
  };

  return (
    <div>
      <div
        onClick={handleClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          padding: '1px 8px',
          paddingLeft: `${8 + depth * 12}px`,
          cursor: 'pointer',
          backgroundColor: isActive
            ? 'var(--bg-active)'
            : hovered
            ? 'var(--bg-hover)'
            : 'transparent',
          height: '22px',
          userSelect: 'none',
          borderLeft: isActive ? '2px solid var(--accent-primary)' : '2px solid transparent',
          transition: 'background-color var(--transition-fast)',
        }}
      >
        {/* Expand/collapse arrow for directories */}
        {node.isDir && (
          <span
            style={{
              fontSize: '10px',
              width: '14px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              transform: node.expanded ? 'rotate(90deg)' : 'none',
              transition: 'transform 0.1s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {loading ? (
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
            ) : (
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            )}
          </span>
        )}
        {!node.isDir && <span style={{ width: '14px' }} />}

        {/* Icon */}
        <span
          style={{
            width: '16px',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {node.isDir ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill={node.expanded ? 'var(--accent-primary)' : 'none'} stroke={node.expanded ? 'var(--accent-primary)' : 'var(--text-muted)'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
          ) : (
            getFileIcon(node.name)
          )}
        </span>

        {/* Name */}
        <span
          style={{
            fontSize: '12px',
            color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
            fontWeight: isActive ? 500 : 400,
          }}
        >
          {node.name}
        </span>
      </div>

      {/* Children */}
      {node.isDir && node.expanded && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeItem key={child.path} node={child} depth={depth + 1} activePath={activePath} />
          ))}
        </div>
      )}
    </div>
  );
}

function getFileIcon(filename: string): React.ReactNode {
  const ext = filename.split('.').pop()?.toLowerCase() || '';

  const iconColors: Record<string, string> = {
    ts: '#3178c6',
    tsx: '#3178c6',
    js: '#f7df1e',
    jsx: '#f7df1e',
    py: '#3776ab',
    rs: '#ff4f00',
    go: '#00add8',
    html: '#e34c26',
    css: '#264de4',
    json: '#fbbf24',
    md: '#888888',
    yaml: '#888888',
    yml: '#888888',
    toml: '#888888',
    sh: '#4eaa25',
    sql: '#f29111',
    vue: '#42b883',
    svelte: '#ff3e00',
    rb: '#cc342d',
    java: '#ed8b00',
    kt: '#7f52ff',
    swift: '#fa7343',
    c: '#a8b9cc',
    cpp: '#a8b9cc',
    h: '#a8b9cc',
  };

  const color = iconColors[ext] || '#888888';

  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
      <polyline points="13 2 13 9 20 9" />
    </svg>
  );
}
