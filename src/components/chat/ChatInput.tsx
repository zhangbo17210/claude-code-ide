import { useState, useRef, useEffect } from 'react';
import { useChatStore } from '@/stores/chatStore';
import { useWorkspaceStore } from '@/stores/workspaceStore';
import { useClaude } from '@/hooks/useClaude';
import { Spinner } from '@/components/shared/Spinner';

export function ChatInput() {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const workspace = useWorkspaceStore((s) => s.workspace);
  const { sendMessage, abort } = useClaude();

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [input]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || !workspace || isStreaming) return;

    sendMessage(trimmed);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      style={{
        padding: '10px 12px 12px',
        borderTop: '1px solid var(--border-primary)',
        backgroundColor: 'var(--bg-secondary)',
      }}
    >
      {/* Input box */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border-secondary)',
          borderRadius: '8px',
          padding: '4px',
          transition: 'border-color var(--transition-fast)',
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = 'var(--accent-primary)';
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-secondary)';
        }}
      >
        {/* Attach icon (placeholder) */}
        <button
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            padding: '6px',
            borderRadius: '4px',
            flexShrink: 0,
            transition: 'color var(--transition-fast)',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
          title="Attach file (coming soon)"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
          </svg>
        </button>

        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            !workspace
              ? 'Open a workspace to start...'
              : isStreaming
              ? 'Claude is thinking...'
              : 'Ask Claude anything...'
          }
          disabled={!workspace || isStreaming}
          style={{
            flex: 1,
            minHeight: '28px',
            maxHeight: '150px',
            padding: '6px 4px',
            backgroundColor: 'transparent',
            color: 'var(--text-primary)',
            border: 'none',
            fontSize: '13px',
            fontFamily: 'var(--font-ui)',
            lineHeight: '1.5',
            resize: 'none',
            outline: 'none',
          }}
        />

        {/* Send / Stop button */}
        {isStreaming ? (
          <button
            onClick={abort}
            style={{
              background: 'var(--accent-red)',
              border: 'none',
              cursor: 'pointer',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 10px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 500,
              flexShrink: 0,
              transition: 'opacity var(--transition-fast)',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
          >
            <Spinner size={10} />
            Stop
          </button>
        ) : (
          <button
            onClick={handleSend}
            disabled={!input.trim() || !workspace}
            style={{
              background: input.trim() && workspace ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
              border: 'none',
              cursor: input.trim() && workspace ? 'pointer' : 'default',
              color: input.trim() && workspace ? '#fff' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              padding: '6px 8px',
              borderRadius: '6px',
              flexShrink: 0,
              transition: 'all var(--transition-fast)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        )}
      </div>

      {/* Hint */}
      <div
        style={{
          fontSize: '10px',
          color: 'var(--text-muted)',
          marginTop: '6px',
          textAlign: 'center',
          opacity: 0.7,
        }}
      >
        Enter to send · Shift+Enter for new line
      </div>
    </div>
  );
}
