import { invoke } from '@tauri-apps/api/core';
import { ClaudeStatus } from '@/types/claude';

export async function claudeSendMessage(
  message: string,
  workspacePath: string,
  sessionId?: string
): Promise<string> {
  return invoke<string>('claude_send_message', {
    message,
    workspacePath,
    sessionId: sessionId || null,
  });
}

export async function claudeSendMessageStream(
  message: string,
  workspacePath: string,
  sessionId?: string
): Promise<string> {
  return invoke<string>('claude_send_message_stream', {
    message,
    workspacePath,
    sessionId: sessionId || null,
  });
}

export async function claudeAbort(): Promise<void> {
  return invoke('claude_abort');
}

export async function claudeGetStatus(): Promise<ClaudeStatus> {
  return invoke<ClaudeStatus>('claude_get_status');
}
