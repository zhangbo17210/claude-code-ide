import { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { useEditorStore } from '@/stores/editorStore';
import { useThemeStore } from '@/stores/themeStore';
import { writeFile } from '@/lib/fs-client';

export function CodeEditor() {
  const { tabs, activeTabPath, updateContent, markDirty } = useEditorStore();
  const theme = useThemeStore((s) => s.theme);
  const editorRef = useRef<unknown>(null);

  const activeTab = tabs.find((t) => t.path === activeTabPath);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleSave = async () => {
    if (activeTab && activeTab.dirty) {
      try {
        await writeFile(activeTab.path, activeTab.content);
        markDirty(activeTab.path, false);
      } catch (err) {
        console.error('Failed to save file:', err);
      }
    }
  };

  const handleEditorMount = (editor: unknown) => {
    editorRef.current = editor;
  };

  if (!activeTab) {
    return (
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-muted)',
          backgroundColor: 'var(--bg-primary)',
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: '320px' }}>
          {/* Logo */}
          <div
            style={{
              width: '64px',
              height: '64px',
              margin: '0 auto 20px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-blue))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          </div>

          <h1 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>
            Claude Code IDE
          </h1>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '28px' }}>
            AI-powered code editor
          </p>

          {/* Shortcuts */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left' }}>
            {[
              { keys: ['Cmd', 'S'], label: 'Save file' },
              { keys: ['Cmd', 'O'], label: 'Open folder' },
              { keys: ['Enter'], label: 'Send message (in chat)' },
              { keys: ['Shift', 'Enter'], label: 'New line (in chat)' },
            ].map(({ keys, label }) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 10px',
                  borderRadius: '4px',
                  backgroundColor: 'var(--bg-secondary)',
                }}
              >
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{label}</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {keys.map((key) => (
                    <kbd
                      key={key}
                      style={{
                        padding: '2px 6px',
                        fontSize: '10px',
                        fontFamily: 'var(--font-mono)',
                        backgroundColor: 'var(--bg-tertiary)',
                        color: 'var(--text-muted)',
                        borderRadius: '3px',
                        border: '1px solid var(--border-secondary)',
                      }}
                    >
                      {key}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="editor-container" style={{ flex: 1 }}>
      <Editor
        height="100%"
        language={activeTab.language}
        value={activeTab.content}
        theme={theme === 'light' ? 'vs' : 'vs-dark'}
        onChange={(value) => {
          if (value !== undefined) {
            updateContent(activeTab.path, value);
          }
        }}
        onMount={handleEditorMount}
        options={{
          fontSize: 13,
          fontFamily: 'var(--font-mono)',
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          wordWrap: 'on',
          automaticLayout: true,
          tabSize: 2,
          insertSpaces: true,
          renderLineHighlight: 'line',
          lineNumbers: 'on',
          glyphMargin: false,
          folding: true,
          bracketPairColorization: { enabled: true },
          padding: { top: 8 },
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
        }}
      />
    </div>
  );
}
