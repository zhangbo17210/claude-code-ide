import { useEffect, useCallback, useRef } from 'react';
import { listen } from '@tauri-apps/api/event';
import { useChatStore } from '@/stores/chatStore';
import { useWorkspaceStore } from '@/stores/workspaceStore';
import { useProviderStore } from '@/stores/providerStore';
import { claudeSendMessageStream, claudeAbort } from '@/lib/claude-client';
import { ChatMessage, ClaudeStreamEvent, ToolUseInfo } from '@/types/claude';

export function useClaude() {
  const {
    messages,
    sessionId,
    isStreaming,
    streamingText,
    addMessage,
    appendStreamText,
    appendStreamThinking,
    addToolUse,
    updateToolUseResult,
    setStreaming,
    setSessionId,
    finalizeStreamMessage,
  } = useChatStore();

  const getActiveEnvVars = useProviderStore((s) => s.getActiveEnvVars);
  const getActiveModelString = useProviderStore((s) => s.getActiveModelString);

  const workspace = useWorkspaceStore((s) => s.workspace);
  const listenerRef = useRef<(() => void) | null>(null);
  const currentToolUseIdRef = useRef<string | null>(null);

  useEffect(() => {
    const setupListener = async () => {
      const unlisten = await listen<ClaudeStreamEvent>(
        'claude://stream-event',
        (event) => {
          handleStreamEvent(event.payload);
        }
      );
      listenerRef.current = unlisten;
    };

    setupListener();

    return () => {
      if (listenerRef.current) {
        listenerRef.current();
      }
    };
  }, []);

  const handleStreamEvent = useCallback(
    (event: ClaudeStreamEvent) => {
      switch (event.type) {
        case 'system': {
          if (event.subtype === 'init' && event.session_id) {
            setSessionId(event.session_id);
          }
          break;
        }

        case 'stream_event': {
          const streamEvent = event.event as {
            type: string;
            delta?: { type: string; text?: string; thinking?: string; partial_json?: string };
            content_block?: { type: string; id?: string; name?: string };
            index?: number;
          };

          if (!streamEvent) break;

          switch (streamEvent.type) {
            case 'content_block_start': {
              if (streamEvent.content_block?.type === 'tool_use') {
                const toolUse: ToolUseInfo = {
                  id: streamEvent.content_block.id || `tool-${Date.now()}`,
                  name: streamEvent.content_block.name || 'unknown',
                  input: {},
                };
                addToolUse(toolUse);
                currentToolUseIdRef.current = toolUse.id;
              }
              break;
            }

            case 'content_block_delta': {
              if (streamEvent.delta?.type === 'text_delta' && streamEvent.delta.text) {
                appendStreamText(streamEvent.delta.text);
              } else if (streamEvent.delta?.type === 'thinking_delta' && streamEvent.delta.thinking) {
                appendStreamThinking(streamEvent.delta.thinking);
              }
              break;
            }

            case 'content_block_stop': {
              currentToolUseIdRef.current = null;
              break;
            }
          }
          break;
        }

        case 'assistant': {
          break;
        }

        case 'user': {
          const msg = event.message as { content?: Array<{ type: string; tool_use_id?: string; content?: string; is_error?: boolean }> };
          if (msg?.content && Array.isArray(msg.content)) {
            for (const block of msg.content) {
              if (block.type === 'tool_result' && block.tool_use_id) {
                updateToolUseResult(
                  block.tool_use_id,
                  block.content || '',
                  block.is_error
                );
              }
            }
          }
          break;
        }

        case 'result': {
          if (event.result) {
            appendStreamText(event.result);
          }
          finalizeStreamMessage();
          setStreaming(false);
          if (event.session_id) {
            setSessionId(event.session_id);
          }
          break;
        }
      }
    },
    [
      setSessionId,
      appendStreamText,
      appendStreamThinking,
      addToolUse,
      updateToolUseResult,
      finalizeStreamMessage,
      setStreaming,
    ]
  );

  const sendMessage = useCallback(
    async (text: string) => {
      if (!workspace || isStreaming) return;

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: Date.now(),
      };
      addMessage(userMessage);
      setStreaming(true);

      try {
        const modelString = getActiveModelString();
        const envVars = getActiveEnvVars();
        await claudeSendMessageStream(text, workspace.path, sessionId || undefined, modelString, envVars);
      } catch (err) {
        console.error('Failed to send message:', err);
        const errorMessage: ChatMessage = {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: `Error: ${err}`,
          timestamp: Date.now(),
        };
        addMessage(errorMessage);
        setStreaming(false);
      }
    },
    [workspace, isStreaming, sessionId, addMessage, setStreaming, getActiveEnvVars, getActiveModelString]
  );

  const abort = useCallback(async () => {
    try {
      await claudeAbort();
      finalizeStreamMessage();
      setStreaming(false);
    } catch (err) {
      console.error('Failed to abort:', err);
    }
  }, [finalizeStreamMessage, setStreaming]);

  return {
    messages,
    sessionId,
    isStreaming,
    streamingText,
    sendMessage,
    abort,
  };
}
