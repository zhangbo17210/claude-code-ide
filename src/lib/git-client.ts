import { invoke } from '@tauri-apps/api/core';
import { GitFileStatus, GitCommit, GitBranch } from '@/types/git';

export async function gitStatus(workspacePath: string): Promise<GitFileStatus[]> {
  return invoke<GitFileStatus[]>('git_status', { workspacePath });
}

export async function gitDiff(
  workspacePath: string,
  filePath?: string,
  staged?: boolean
): Promise<string> {
  return invoke<string>('git_diff', {
    workspacePath,
    filePath: filePath || null,
    staged: staged || null,
  });
}

export async function gitLog(
  workspacePath: string,
  maxCount?: number
): Promise<GitCommit[]> {
  return invoke<GitCommit[]>('git_log', {
    workspacePath,
    maxCount: maxCount || null,
  });
}

export async function gitCommit(
  workspacePath: string,
  message: string,
  amend?: boolean
): Promise<string> {
  return invoke<string>('git_commit', {
    workspacePath,
    message,
    amend: amend || null,
  });
}

export async function gitStage(
  workspacePath: string,
  paths: string[]
): Promise<void> {
  return invoke<void>('git_stage', { workspacePath, paths });
}

export async function gitUnstage(
  workspacePath: string,
  paths: string[]
): Promise<void> {
  return invoke<void>('git_unstage', { workspacePath, paths });
}

export async function gitDiscard(
  workspacePath: string,
  paths: string[]
): Promise<void> {
  return invoke<void>('git_discard', { workspacePath, paths });
}

export async function gitPush(
  workspacePath: string,
  remote?: string,
  branch?: string
): Promise<string> {
  return invoke<string>('git_push', {
    workspacePath,
    remote: remote || null,
    branch: branch || null,
  });
}

export async function gitPull(
  workspacePath: string,
  remote?: string,
  branch?: string
): Promise<string> {
  return invoke<string>('git_pull', {
    workspacePath,
    remote: remote || null,
    branch: branch || null,
  });
}

export async function gitBranches(workspacePath: string): Promise<GitBranch[]> {
  return invoke<GitBranch[]>('git_branches', { workspacePath });
}

export async function gitCheckout(
  workspacePath: string,
  branch: string
): Promise<string> {
  return invoke<string>('git_checkout', { workspacePath, branch });
}

export async function gitCreateBranch(
  workspacePath: string,
  name: string
): Promise<string> {
  return invoke<string>('git_create_branch', { workspacePath, name });
}
