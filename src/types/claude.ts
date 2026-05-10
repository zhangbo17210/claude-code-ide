export interface ClaudeStreamEvent {
  type: 'system' | 'assistant' | 'user' | 'result' | 'stream_event' | 'raw';
  subtype?: string;
  session_id?: string;
  message?: AssistantMessage | UserMessage;
  event?: StreamEvent;
  result?: string;
  content?: string;
  [key: string]: unknown;
}

export interface AssistantMessage {
  role: 'assistant';
  content: ContentBlock[];
}

export interface UserMessage {
  role: 'user';
  content: ContentBlock[] | string;
}

export type ContentBlock =
  | TextBlock
  | ToolUseBlock
  | ToolResultBlock
  | ThinkingBlock;

export interface TextBlock {
  type: 'text';
  text: string;
}

export interface ThinkingBlock {
  type: 'thinking';
  thinking: string;
}

export interface ToolUseBlock {
  type: 'tool_use';
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export interface ToolResultBlock {
  type: 'tool_result';
  tool_use_id: string;
  content: string;
  is_error?: boolean;
}

export interface StreamEvent {
  type:
    | 'content_block_start'
    | 'content_block_delta'
    | 'content_block_stop'
    | 'message_delta'
    | 'message_stop';
  index?: number;
  content_block?: ContentBlock;
  delta?: StreamDelta;
}

export interface StreamDelta {
  type: 'text_delta' | 'thinking_delta' | 'input_json_delta';
  text?: string;
  thinking?: string;
  partial_json?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  thinking?: string;
  toolUses?: ToolUseInfo[];
  timestamp: number;
}

export interface ToolUseInfo {
  id: string;
  name: string;
  input: Record<string, unknown>;
  result?: string;
  isError?: boolean;
}

export interface ClaudeStatus {
  is_running: boolean;
  session_id: string | null;
  workspace_path: string | null;
}
