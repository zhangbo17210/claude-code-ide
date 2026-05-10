import React, { useState, useCallback, useRef } from 'react';
import { ActivityBar } from './ActivityBar';
import { Sidebar } from './Sidebar';
import { StatusBar } from './StatusBar';
import { FileExplorer } from '@/components/explorer/FileExplorer';
import { SearchPanel } from '@/components/search/SearchPanel';
import { EditorTabs } from '@/components/editor/EditorTabs';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { GitPanel } from '@/components/git/GitPanel';
import { TerminalPanel } from '@/components/terminal/TerminalPanel';
import { useTerminalStore } from '@/stores/terminalStore';

export function IDELayout() {
  const [sidebarWidth, setSidebarWidth] = useState(250);
  const [chatWidth, setChatWidth] = useState(400);
  const [terminalHeight, setTerminalHeight] = useState(200);
  const [activePanel, setActivePanel] = useState<'explorer' | 'search' | 'git' | null>('explorer');
  const [chatVisible, setChatVisible] = useState(true);
  const terminalVisible = useTerminalStore((s) => s.terminalVisible);
  const isDraggingRef = useRef<'sidebar' | 'chat' | 'terminal' | null>(null);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const startWidthRef = useRef(0);
  const startHeightRef = useRef(0);

  const handleTogglePanel = useCallback((panel: 'explorer' | 'search' | 'git') => {
    setActivePanel((prev) => (prev === panel ? null : panel));
  }, []);

  const handleToggleChat = useCallback(() => {
    setChatVisible((prev) => !prev);
  }, []);

  const sidebarVisible = activePanel !== null;

  const handleMouseDown = useCallback(
    (panel: 'sidebar' | 'chat' | 'terminal') => (e: React.MouseEvent) => {
      isDraggingRef.current = panel;
      startXRef.current = e.clientX;
      startYRef.current = e.clientY;
      startWidthRef.current = panel === 'sidebar' ? sidebarWidth : chatWidth;
      startHeightRef.current = terminalHeight;

      const handleMouseMove = (e: MouseEvent) => {
        if (!isDraggingRef.current) return;

        if (isDraggingRef.current === 'sidebar') {
          const delta = e.clientX - startXRef.current;
          const newWidth = Math.max(150, Math.min(500, startWidthRef.current + delta));
          setSidebarWidth(newWidth);
        } else if (isDraggingRef.current === 'chat') {
          const delta = startXRef.current - e.clientX;
          const newWidth = Math.max(250, Math.min(800, startWidthRef.current + delta));
          setChatWidth(newWidth);
        } else if (isDraggingRef.current === 'terminal') {
          const delta = startYRef.current - e.clientY;
          const newHeight = Math.max(100, Math.min(500, startHeightRef.current + delta));
          setTerminalHeight(newHeight);
        }
      };

      const handleMouseUp = () => {
        isDraggingRef.current = null;
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = panel === 'terminal' ? 'row-resize' : 'col-resize';
      document.body.style.userSelect = 'none';
    },
    [sidebarWidth, chatWidth, terminalHeight]
  );

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
      }}
    >
      {/* Main content area */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Activity Bar */}
        <ActivityBar
          activePanel={activePanel}
          chatVisible={chatVisible}
          onTogglePanel={handleTogglePanel}
          onToggleChat={handleToggleChat}
        />

        {/* Sidebar */}
        {sidebarVisible && (
          <>
            <Sidebar width={sidebarWidth}>
              {activePanel === 'explorer' && <FileExplorer />}
              {activePanel === 'search' && <SearchPanel />}
              {activePanel === 'git' && <GitPanel />}
            </Sidebar>
            {/* Sidebar resize handle */}
            <div
              onMouseDown={handleMouseDown('sidebar')}
              style={{
                width: '2px',
                cursor: 'col-resize',
                backgroundColor: 'var(--border-primary)',
                flexShrink: 0,
                transition: 'background-color var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--border-primary)';
              }}
            />
          </>
        )}

        {/* Editor area */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            minWidth: 0,
          }}
        >
          <EditorTabs />
          <div style={{ flex: 1, overflow: 'hidden', minHeight: 0 }}>
            <CodeEditor />
          </div>
          {/* Terminal panel */}
          {terminalVisible && (
            <>
              <div
                onMouseDown={handleMouseDown('terminal')}
                style={{
                  height: '2px',
                  cursor: 'row-resize',
                  backgroundColor: 'var(--border-primary)',
                  flexShrink: 0,
                  transition: 'background-color var(--transition-fast)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--border-primary)';
                }}
              />
              <TerminalPanel height={terminalHeight} />
            </>
          )}
        </div>

        {/* Chat resize handle */}
        {chatVisible && (
          <div
            onMouseDown={handleMouseDown('chat')}
            style={{
              width: '2px',
              cursor: 'col-resize',
              backgroundColor: 'var(--border-primary)',
              flexShrink: 0,
              transition: 'background-color var(--transition-fast)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--accent-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--border-primary)';
            }}
          />
        )}

        {/* Chat Panel */}
        {chatVisible && <ChatPanel width={chatWidth} />}
      </div>

      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}
