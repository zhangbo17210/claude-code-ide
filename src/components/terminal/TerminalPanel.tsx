import { useEffect, useRef, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { useThemeStore } from '@/stores/themeStore';
import { useWorkspaceStore } from '@/stores/workspaceStore';
import { useTerminalStore, TerminalEntry } from '@/stores/terminalStore';
import '@xterm/xterm/css/xterm.css';

const THEMES: Record<string, object> = {
  dark: {
    background: '#0d0d0d',
    foreground: '#e0e0e0',
    cursor: '#7c6bf0',
    selectionBackground: 'rgba(124, 107, 240, 0.3)',
    black: '#1a1a1a',
    red: '#ff6b6b',
    green: '#69db7c',
    yellow: '#ffd43b',
    blue: '#74c0fc',
    magenta: '#da77f2',
    cyan: '#66d9e8',
    white: '#e0e0e0',
    brightBlack: '#666666',
    brightRed: '#ff8787',
    brightGreen: '#8ce99a',
    brightYellow: '#ffe066',
    brightBlue: '#a5d8ff',
    brightMagenta: '#e599f7',
    brightCyan: '#99e9f2',
    brightWhite: '#ffffff',
  },
  light: {
    background: '#f8f8f8',
    foreground: '#1a1a1a',
    cursor: '#5b4cc4',
    selectionBackground: 'rgba(91, 76, 196, 0.2)',
    black: '#1a1a1a',
    red: '#e03131',
    green: '#2f9e44',
    yellow: '#e8590c',
    blue: '#1971c2',
    magenta: '#9c36b5',
    cyan: '#0c8599',
    white: '#1a1a1a',
    brightBlack: '#868e96',
    brightRed: '#f03e3e',
    brightGreen: '#37b24d',
    brightYellow: '#f59f00',
    brightBlue: '#339af0',
    brightMagenta: '#ae3ec9',
    brightCyan: '#15aabf',
    brightWhite: '#000000',
  },
  'high-contrast': {
    background: '#050505',
    foreground: '#ffffff',
    cursor: '#ffff00',
    selectionBackground: 'rgba(255, 255, 0, 0.3)',
    black: '#000000',
    red: '#ff0000',
    green: '#00ff00',
    yellow: '#ffff00',
    blue: '#0000ff',
    magenta: '#ff00ff',
    cyan: '#00ffff',
    white: '#ffffff',
    brightBlack: '#808080',
    brightRed: '#ff8080',
    brightGreen: '#80ff80',
    brightYellow: '#ffff80',
    brightBlue: '#8080ff',
    brightMagenta: '#ff80ff',
    brightCyan: '#80ffff',
    brightWhite: '#ffffff',
  },
};

interface TerminalOutput {
  id: string;
  data: string;
}

interface TerminalInstance {
  term: Terminal;
  fitAddon: FitAddon;
  unlisten: () => void;
  container: HTMLDivElement;
  spawned: boolean;
}

export function TerminalPanel({ height }: { height: number }) {
  const instancesRef = useRef<Map<string, TerminalInstance>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);
  const theme = useThemeStore((s) => s.theme);
  const workspace = useWorkspaceStore((s) => s.workspace);

  const { terminals, activeTerminalId, addTerminal, removeTerminal, setActiveTerminal } =
    useTerminalStore();

  const createInstance = useCallback(
    async (entry: TerminalEntry) => {
      if (instancesRef.current.has(entry.id)) return;

      const term = new Terminal({
        fontSize: 13,
        fontFamily: 'var(--font-mono), Menlo, Monaco, "Courier New", monospace',
        theme: THEMES[theme] || THEMES.dark,
        cursorBlink: true,
        cursorStyle: 'bar',
        scrollback: 5000,
        allowTransparency: true,
      });

      const fitAddon = new FitAddon();
      const webLinksAddon = new WebLinksAddon();
      term.loadAddon(fitAddon);
      term.loadAddon(webLinksAddon);

      // Create a container div for this terminal
      const containerDiv = document.createElement('div');
      containerDiv.style.width = '100%';
      containerDiv.style.height = '100%';
      containerDiv.style.overflow = 'hidden';
      term.open(containerDiv);

      // Listen for output filtered by ID
      const unlisten = await listen<TerminalOutput>('terminal://output', (event) => {
        if (event.payload.id === entry.id) {
          term.write(event.payload.data);
        }
      });

      // Send input to Rust
      term.onData((data) => {
        invoke('terminal_write', { id: entry.id, data }).catch((err) => {
          console.error('Terminal write failed:', err);
        });
      });

      const instance: TerminalInstance = {
        term,
        fitAddon,
        unlisten,
        container: containerDiv,
        spawned: false,
      };
      instancesRef.current.set(entry.id, instance);

      // Append to DOM
      if (containerRef.current) {
        containerRef.current.appendChild(containerDiv);
      }

      // Spawn the shell
      try {
        const cwd = workspace?.path || undefined;
        await invoke('terminal_spawn', { id: entry.id, shell: null, cwd });
        instance.spawned = true;
      } catch (err) {
        console.error('Terminal spawn failed:', err);
        term.write('\r\n\x1b[31mFailed to spawn terminal: ' + String(err) + '\x1b[0m\r\n');
      }

      // Fit after DOM is ready
      setTimeout(() => {
        fitAddon.fit();
        invoke('terminal_resize', { id: entry.id, cols: term.cols, rows: term.rows }).catch(
          () => {}
        );
      }, 80);
    },
    [theme, workspace?.path]
  );

  const destroyInstance = useCallback((id: string) => {
    const inst = instancesRef.current.get(id);
    if (inst) {
      inst.unlisten();
      inst.term.dispose();
      inst.container.remove();
      instancesRef.current.delete(id);
    }
  }, []);

  // Create instances for new terminals, destroy removed ones
  useEffect(() => {
    const currentIds = new Set(terminals.map((t) => t.id));
    // Create new
    for (const entry of terminals) {
      if (!instancesRef.current.has(entry.id)) {
        createInstance(entry);
      }
    }
    // Destroy removed
    for (const [id] of instancesRef.current) {
      if (!currentIds.has(id)) {
        destroyInstance(id);
      }
    }
  }, [terminals, createInstance, destroyInstance]);

  // Toggle visibility of terminal containers based on activeTerminalId
  useEffect(() => {
    for (const [id, inst] of instancesRef.current) {
      inst.container.style.display = id === activeTerminalId ? 'block' : 'none';
    }
    // Fit the active terminal
    if (activeTerminalId) {
      const inst = instancesRef.current.get(activeTerminalId);
      if (inst) {
        setTimeout(() => {
          inst.fitAddon.fit();
          invoke('terminal_resize', {
            id: activeTerminalId,
            cols: inst.term.cols,
            rows: inst.term.rows,
          }).catch(() => {});
        }, 50);
      }
    }
  }, [activeTerminalId]);

  // Theme change: recreate all xterm.js instances (PTY stays alive)
  useEffect(() => {
    const t = THEMES[theme] || THEMES.dark;
    const entries = Array.from(instancesRef.current.entries());
    if (entries.length === 0) {
      // No terminals yet, just update container bg
      if (containerRef.current) {
        containerRef.current.style.backgroundColor = (t as any).background || '#0d0d0d';
      }
      return;
    }

    (async () => {
      for (const [id, oldInst] of entries) {
        const wasVisible = oldInst.container.style.display !== 'none';
        oldInst.unlisten();
        oldInst.term.dispose();
        oldInst.container.remove();

        const term = new Terminal({
          fontSize: 13,
          fontFamily: 'var(--font-mono), Menlo, Monaco, "Courier New", monospace',
          theme: t,
          cursorBlink: true,
          cursorStyle: 'bar',
          scrollback: 5000,
          allowTransparency: true,
        });
        const fitAddon = new FitAddon();
        const webLinksAddon = new WebLinksAddon();
        term.loadAddon(fitAddon);
        term.loadAddon(webLinksAddon);

        const containerDiv = document.createElement('div');
        containerDiv.style.width = '100%';
        containerDiv.style.height = '100%';
        containerDiv.style.overflow = 'hidden';
        containerDiv.style.display = wasVisible ? 'block' : 'none';
        term.open(containerDiv);

        const unlisten = await listen<TerminalOutput>('terminal://output', (event) => {
          if (event.payload.id === id) {
            term.write(event.payload.data);
          }
        });

        term.onData((data) => {
          invoke('terminal_write', { id, data }).catch(() => {});
        });

        instancesRef.current.set(id, {
          term,
          fitAddon,
          unlisten,
          container: containerDiv,
          spawned: oldInst.spawned,
        });

        if (containerRef.current) {
          containerRef.current.appendChild(containerDiv);
        }

        setTimeout(() => {
          fitAddon.fit();
          invoke('terminal_resize', { id, cols: term.cols, rows: term.rows }).catch(() => {});
        }, 50);
      }

      if (containerRef.current) {
        containerRef.current.style.backgroundColor = (t as any).background || '#0d0d0d';
      }
    })();
  }, [theme]);

  // Resize all terminals when panel height changes
  useEffect(() => {
    setTimeout(() => {
      for (const [id, inst] of instancesRef.current) {
        inst.fitAddon.fit();
        invoke('terminal_resize', {
          id,
          cols: inst.term.cols,
          rows: inst.term.rows,
        }).catch(() => {});
      }
    }, 60);
  }, [height]);

  // Window resize
  useEffect(() => {
    const handleResize = () => {
      for (const [id, inst] of instancesRef.current) {
        inst.fitAddon.fit();
        invoke('terminal_resize', {
          id,
          cols: inst.term.cols,
          rows: inst.term.rows,
        }).catch(() => {});
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Cleanup all on unmount
  useEffect(() => {
    return () => {
      for (const [id, inst] of instancesRef.current) {
        inst.unlisten();
        inst.term.dispose();
      }
      instancesRef.current.clear();
      invoke('terminal_kill_all').catch(() => {});
    };
  }, []);

  const handleAdd = () => {
    addTerminal();
  };

  const handleClose = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    destroyInstance(id);
    removeTerminal(id);
  };

  const HEADER_HEIGHT = 34;
  const termHeight = height - HEADER_HEIGHT;

  return (
    <div
      style={{
        height: `${height}px`,
        display: 'flex',
        flexDirection: 'column',
        borderTop: '2px solid var(--accent-primary)',
        backgroundColor: 'var(--bg-secondary)',
      }}
    >
      {/* Header bar */}
      <div
        style={{
          height: `${HEADER_HEIGHT}px`,
          minHeight: `${HEADER_HEIGHT}px`,
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'var(--bg-tertiary)',
          borderBottom: '1px solid var(--border-primary)',
          paddingLeft: '8px',
          gap: '2px',
          overflow: 'hidden',
        }}
      >
        {/* Terminal tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1px', flex: 1, overflow: 'hidden' }}>
          {terminals.map((t) => {
            const isActive = t.id === activeTerminalId;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTerminal(t.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '4px 10px',
                  fontSize: '11px',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                  backgroundColor: isActive ? 'var(--bg-primary)' : 'transparent',
                  border: 'none',
                  borderRadius: '4px 4px 0 0',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-ui)',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  transition: 'color var(--transition-fast)',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.color = 'var(--text-secondary)';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.color = 'var(--text-muted)';
                }}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="4 17 10 11 4 5" />
                  <line x1="12" y1="19" x2="20" y2="19" />
                </svg>
                <span>{t.name}</span>
                {terminals.length > 1 && (
                  <span
                    onClick={(e) => handleClose(t.id, e)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '14px',
                      height: '14px',
                      borderRadius: '3px',
                      fontSize: '10px',
                      color: 'var(--text-muted)',
                      marginLeft: '2px',
                      transition: 'all var(--transition-fast)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = 'var(--text-muted)';
                    }}
                  >
                    x
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', paddingRight: '4px', flexShrink: 0 }}>
          <button
            onClick={handleAdd}
            title="New Terminal"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              transition: 'color var(--transition-fast)',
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
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Terminal content area */}
      <div
        ref={containerRef}
        style={{
          flex: 1,
          height: `${termHeight}px`,
          overflow: 'hidden',
          backgroundColor: (THEMES[theme] as any)?.background || '#0d0d0d',
        }}
      />
    </div>
  );
}
