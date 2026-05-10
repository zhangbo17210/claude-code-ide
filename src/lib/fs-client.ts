import { invoke } from '@tauri-apps/api/core';
import { FileEntry, SearchResult, WorkspaceInfo } from '@/types/workspace';

export async function readFile(path: string): Promise<string> {
  return invoke<string>('read_file', { path });
}

export async function writeFile(path: string, contents: string): Promise<void> {
  return invoke('write_file', { path, contents });
}

export async function listDirectory(path: string): Promise<FileEntry[]> {
  return invoke<FileEntry[]>('list_directory', { path });
}

export async function watchDirectory(path: string): Promise<void> {
  return invoke('watch_directory', { path });
}

export async function openWorkspace(path: string): Promise<WorkspaceInfo> {
  return invoke<WorkspaceInfo>('open_workspace', { path });
}

export async function getWorkspaceInfo(path: string): Promise<WorkspaceInfo> {
  return invoke<WorkspaceInfo>('get_workspace_info', { path });
}

export async function searchFiles(
  workspacePath: string,
  query: string,
  maxResults?: number
): Promise<FileEntry[]> {
  return invoke<FileEntry[]>('search_files', {
    workspacePath,
    query,
    maxResults: maxResults || null,
  });
}

export async function searchContent(
  workspacePath: string,
  query: string,
  maxResults?: number
): Promise<SearchResult[]> {
  return invoke<SearchResult[]>('search_content', {
    workspacePath,
    query,
    maxResults: maxResults || null,
  });
}
