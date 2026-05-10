import { DiffEditor } from '@monaco-editor/react';

interface DiffViewerProps {
  original: string;
  modified: string;
  language: string;
  onAccept?: () => void;
  onReject?: () => void;
}

export function DiffViewer({ original, modified, language, onAccept, onReject }: DiffViewerProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 12px',
          backgroundColor: 'var(--bg-tertiary)',
          borderBottom: '1px solid var(--border-primary)',
        }}
      >
        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
          Diff Preview
        </span>
        <div style={{ flex: 1 }} />
        {onAccept && (
          <button
            onClick={onAccept}
            style={{
              padding: '3px 10px',
              fontSize: '11px',
              backgroundColor: 'var(--accent-green)',
              color: '#fff',
              border: 'none',
              borderRadius: '3px',
              cursor: 'pointer',
            }}
          >
            Accept
          </button>
        )}
        {onReject && (
          <button
            onClick={onReject}
            style={{
              padding: '3px 10px',
              fontSize: '11px',
              backgroundColor: 'var(--accent-red)',
              color: '#fff',
              border: 'none',
              borderRadius: '3px',
              cursor: 'pointer',
            }}
          >
            Reject
          </button>
        )}
      </div>

      {/* Diff editor */}
      <div style={{ flex: 1 }}>
        <DiffEditor
          height="100%"
          language={language}
          original={original}
          modified={modified}
          theme="vs-dark"
          options={{
            readOnly: true,
            fontSize: 12,
            renderSideBySide: true,
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
}
