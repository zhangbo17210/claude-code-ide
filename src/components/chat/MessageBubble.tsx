import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChatMessage } from '@/types/claude';
import { CodeBlock } from './CodeBlock';
import { ToolUseBlock } from './ToolUseBlock';
import { ThinkingBlock } from './ThinkingBlock';

interface MessageBubbleProps {
  message: ChatMessage;
  isStreaming?: boolean;
  streamingText?: string;
  streamingThinking?: string;
}

export function MessageBubble({
  message,
  isStreaming,
  streamingText,
  streamingThinking,
}: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        padding: '14px 16px',
        animation: 'fadeIn 0.2s ease',
      }}
    >
      {/* Role header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '8px',
        }}
      >
        {isUser ? (
          <div
            style={{
              width: '22px',
              height: '22px',
              borderRadius: '4px',
              backgroundColor: 'var(--bg-tertiary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
        ) : (
          <div
            style={{
              width: '22px',
              height: '22px',
              borderRadius: '4px',
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-blue))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
        )}
        <span
          style={{
            fontSize: '12px',
            fontWeight: 600,
            color: isUser ? 'var(--text-secondary)' : 'var(--text-primary)',
          }}
        >
          {isUser ? 'You' : 'Claude'}
        </span>
      </div>

      {/* Thinking block */}
      {message.thinking && <ThinkingBlock thinking={message.thinking} />}

      {/* Streaming thinking */}
      {isStreaming && streamingThinking && (
        <ThinkingBlock thinking={streamingThinking} />
      )}

      {/* Tool uses */}
      {message.toolUses?.map((toolUse) => (
        <ToolUseBlock key={toolUse.id} toolUse={toolUse} />
      ))}

      {/* Content */}
      <div
        style={{
          fontSize: '13px',
          lineHeight: '1.65',
          color: 'var(--text-primary)',
          paddingLeft: '30px',
        }}
      >
        {isUser ? (
          <div
            style={{
              whiteSpace: 'pre-wrap',
              backgroundColor: 'var(--chat-user-bg)',
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid var(--border-primary)',
            }}
          >
            {message.content}
          </div>
        ) : (
          <MarkdownContent content={message.content} />
        )}

        {/* Streaming text */}
        {isStreaming && streamingText && (
          <MarkdownContent content={streamingText} />
        )}

        {/* Streaming indicator */}
        {isStreaming && !streamingText && !streamingThinking && (
          <span
            style={{
              display: 'inline-block',
              width: '6px',
              height: '14px',
              backgroundColor: 'var(--accent-primary)',
              animation: 'blink 1s step-end infinite',
              marginLeft: '2px',
              borderRadius: '1px',
            }}
          />
        )}
      </div>
    </div>
  );
}

function MarkdownContent({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        code({ className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '');
          const isInline = !match && !String(children).includes('\n');

          if (isInline) {
            return (
              <code
                style={{
                  backgroundColor: 'var(--chat-code-bg)',
                  padding: '2px 5px',
                  borderRadius: '3px',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono)',
                  border: '1px solid var(--border-primary)',
                }}
                {...props}
              >
                {children}
              </code>
            );
          }

          const codeString = String(children).replace(/\n$/, '');
          return <CodeBlock code={codeString} language={match?.[1]} />;
        },
        p({ children }) {
          return <p style={{ margin: '6px 0' }}>{children}</p>;
        },
        ul({ children }) {
          return <ul style={{ paddingLeft: '20px', margin: '6px 0' }}>{children}</ul>;
        },
        ol({ children }) {
          return <ol style={{ paddingLeft: '20px', margin: '6px 0' }}>{children}</ol>;
        },
        li({ children }) {
          return <li style={{ margin: '3px 0' }}>{children}</li>;
        },
        h1({ children }) {
          return <h1 style={{ fontSize: '18px', margin: '14px 0 6px', fontWeight: 600 }}>{children}</h1>;
        },
        h2({ children }) {
          return <h2 style={{ fontSize: '16px', margin: '12px 0 4px', fontWeight: 600 }}>{children}</h2>;
        },
        h3({ children }) {
          return <h3 style={{ fontSize: '14px', margin: '10px 0 4px', fontWeight: 600 }}>{children}</h3>;
        },
        blockquote({ children }) {
          return (
            <blockquote
              style={{
                borderLeft: '3px solid var(--accent-primary)',
                paddingLeft: '12px',
                margin: '8px 0',
                color: 'var(--text-secondary)',
              }}
            >
              {children}
            </blockquote>
          );
        },
        a({ href, children }) {
          return (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--accent-primary)', textDecoration: 'none' }}
            >
              {children}
            </a>
          );
        },
        hr() {
          return <hr style={{ border: 'none', borderTop: '1px solid var(--border-primary)', margin: '12px 0' }} />;
        },
        table({ children }) {
          return (
            <table style={{ borderCollapse: 'collapse', margin: '8px 0', width: '100%', fontSize: '12px' }}>
              {children}
            </table>
          );
        },
        th({ children }) {
          return (
            <th style={{ border: '1px solid var(--border-primary)', padding: '6px 10px', textAlign: 'left', backgroundColor: 'var(--bg-tertiary)', fontWeight: 600 }}>
              {children}
            </th>
          );
        },
        td({ children }) {
          return (
            <td style={{ border: '1px solid var(--border-primary)', padding: '6px 10px' }}>
              {children}
            </td>
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
