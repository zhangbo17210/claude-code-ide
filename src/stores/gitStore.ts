import { create } from 'zustand';
import { GitFileStatus, GitCommit, GitBranch } from '@/types/git';
import * as git from '@/lib/git-client';
import { claudeSendMessage } from '@/lib/claude-client';
import { useProviderStore } from '@/stores/providerStore';
import {
  COMMIT_TEMPLATES,
  getCommitPrompt,
  cleanCommitMessage,
  loadSelectedTemplate,
  saveSelectedTemplate,
} from '@/lib/commit-templates';

interface GitStore {
  files: GitFileStatus[];
  branches: GitBranch[];
  commits: GitCommit[];
  loading: boolean;
  error: string | null;
  generatingMessage: boolean;
  selectedTemplate: string;

  refresh: (workspacePath: string) => Promise<void>;
  refreshBranches: (workspacePath: string) => Promise<void>;
  refreshLog: (workspacePath: string) => Promise<void>;
  stage: (workspacePath: string, paths: string[]) => Promise<void>;
  unstage: (workspacePath: string, paths: string[]) => Promise<void>;
  discard: (workspacePath: string, paths: string[]) => Promise<void>;
  commit: (workspacePath: string, message: string, amend?: boolean) => Promise<string>;
  push: (workspacePath: string) => Promise<string>;
  pull: (workspacePath: string) => Promise<string>;
  checkout: (workspacePath: string, branch: string) => Promise<void>;
  createBranch: (workspacePath: string, name: string) => Promise<void>;
  getDiff: (workspacePath: string, filePath: string, staged: boolean) => Promise<string>;
  setTemplate: (templateId: string) => void;
  generateCommitMessage: (workspacePath: string) => Promise<string>;
}

export const useGitStore = create<GitStore>((set, get) => ({
  files: [],
  branches: [],
  commits: [],
  loading: false,
  error: null,
  generatingMessage: false,
  selectedTemplate: loadSelectedTemplate(),

  refresh: async (workspacePath: string) => {
    set({ loading: true, error: null });
    try {
      const files = await git.gitStatus(workspacePath);
      set({ files, loading: false });
    } catch (e: any) {
      set({ error: String(e), loading: false });
    }
  },

  refreshBranches: async (workspacePath: string) => {
    try {
      const branches = await git.gitBranches(workspacePath);
      set({ branches });
    } catch (e: any) {
      set({ error: String(e) });
    }
  },

  refreshLog: async (workspacePath: string) => {
    try {
      const commits = await git.gitLog(workspacePath, 20);
      set({ commits });
    } catch (e: any) {
      set({ error: String(e) });
    }
  },

  stage: async (workspacePath: string, paths: string[]) => {
    await git.gitStage(workspacePath, paths);
    await get().refresh(workspacePath);
  },

  unstage: async (workspacePath: string, paths: string[]) => {
    await git.gitUnstage(workspacePath, paths);
    await get().refresh(workspacePath);
  },

  discard: async (workspacePath: string, paths: string[]) => {
    await git.gitDiscard(workspacePath, paths);
    await get().refresh(workspacePath);
  },

  commit: async (workspacePath: string, message: string, amend?: boolean) => {
    const result = await git.gitCommit(workspacePath, message, amend);
    await get().refresh(workspacePath);
    await get().refreshLog(workspacePath);
    return result;
  },

  push: async (workspacePath: string) => {
    return await git.gitPush(workspacePath);
  },

  pull: async (workspacePath: string) => {
    const result = await git.gitPull(workspacePath);
    await get().refresh(workspacePath);
    await get().refreshLog(workspacePath);
    return result;
  },

  checkout: async (workspacePath: string, branch: string) => {
    await git.gitCheckout(workspacePath, branch);
    await get().refresh(workspacePath);
    await get().refreshBranches(workspacePath);
    await get().refreshLog(workspacePath);
  },

  createBranch: async (workspacePath: string, name: string) => {
    await git.gitCreateBranch(workspacePath, name);
    await get().refresh(workspacePath);
    await get().refreshBranches(workspacePath);
    await get().refreshLog(workspacePath);
  },

  getDiff: async (workspacePath: string, filePath: string, staged: boolean) => {
    return await git.gitDiff(workspacePath, filePath, staged);
  },

  setTemplate: (templateId: string) => {
    saveSelectedTemplate(templateId);
    set({ selectedTemplate: templateId });
  },

  generateCommitMessage: async (workspacePath: string) => {
    set({ generatingMessage: true, error: null });
    try {
      const diff = await git.gitDiff(workspacePath, undefined, true);
      if (!diff.trim()) {
        throw new Error('No staged changes to generate a commit message from');
      }
      const templateId = get().selectedTemplate;
      const template = COMMIT_TEMPLATES.find((t) => t.id === templateId) || COMMIT_TEMPLATES[0];
      const prompt = getCommitPrompt(diff, template);

      const { getActiveModelString, getActiveEnvVars } = useProviderStore.getState();
      const model = getActiveModelString();
      const envVars = getActiveEnvVars();

      const response = await claudeSendMessage(
        prompt,
        workspacePath,
        undefined,
        model || undefined,
        envVars && Object.keys(envVars).length > 0 ? envVars : undefined,
      );

      // Parse JSON response from claude CLI
      let message: string;
      try {
        const parsed = JSON.parse(response);
        message = parsed.result || parsed.content || parsed.text || response;
      } catch {
        message = response;
      }

      message = cleanCommitMessage(message);
      set({ generatingMessage: false });
      return message;
    } catch (e: any) {
      set({ error: String(e), generatingMessage: false });
      throw e;
    }
  },
}));
