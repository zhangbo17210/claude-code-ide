import { create } from 'zustand';
import { ChatMessage, ToolUseInfo } from '@/types/claude';

interface ChatStore {
  messages: ChatMessage[];
  sessionId: string | null;
  isStreaming: boolean;
  streamingText: string;
  streamingThinking: string;
  currentToolUses: ToolUseInfo[];

  addMessage: (message: ChatMessage) => void;
  appendStreamText: (text: string) => void;
  appendStreamThinking: (thinking: string) => void;
  addToolUse: (toolUse: ToolUseInfo) => void;
  updateToolUseResult: (id: string, result: string, isError?: boolean) => void;
  setStreaming: (streaming: boolean) => void;
  setSessionId: (sessionId: string) => void;
  finalizeStreamMessage: () => void;
  clearChat: () => void;
}

let messageCounter = 0;

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  sessionId: null,
  isStreaming: false,
  streamingText: '',
  streamingThinking: '',
  currentToolUses: [],

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  appendStreamText: (text) =>
    set((state) => ({ streamingText: state.streamingText + text })),

  appendStreamThinking: (thinking) =>
    set((state) => ({ streamingThinking: state.streamingThinking + thinking })),

  addToolUse: (toolUse) =>
    set((state) => ({
      currentToolUses: [...state.currentToolUses, toolUse],
    })),

  updateToolUseResult: (id, result, isError) =>
    set((state) => ({
      currentToolUses: state.currentToolUses.map((tu) =>
        tu.id === id ? { ...tu, result, isError } : tu
      ),
    })),

  setStreaming: (streaming) => set({ isStreaming: streaming }),

  setSessionId: (sessionId) => set({ sessionId }),

  finalizeStreamMessage: () => {
    const { streamingText, streamingThinking, currentToolUses } = get();
    if (streamingText || currentToolUses.length > 0) {
      const message: ChatMessage = {
        id: `msg-${++messageCounter}`,
        role: 'assistant',
        content: streamingText,
        thinking: streamingThinking || undefined,
        toolUses: currentToolUses.length > 0 ? currentToolUses : undefined,
        timestamp: Date.now(),
      };
      set((state) => ({
        messages: [...state.messages, message],
        streamingText: '',
        streamingThinking: '',
        currentToolUses: [],
      }));
    }
  },

  clearChat: () =>
    set({
      messages: [],
      sessionId: null,
      isStreaming: false,
      streamingText: '',
      streamingThinking: '',
      currentToolUses: [],
    }),
}));
