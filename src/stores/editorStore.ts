import { create } from 'zustand';
import { EditorTab } from '@/types/editor';

interface EditorStore {
  tabs: EditorTab[];
  activeTabPath: string | null;

  openFile: (path: string, name: string, content: string, language: string) => void;
  closeTab: (path: string) => void;
  setActiveTab: (path: string) => void;
  updateContent: (path: string, content: string) => void;
  markDirty: (path: string, dirty: boolean) => void;
  applyFromChat: (path: string, content: string) => void;
}

function detectLanguage(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const langMap: Record<string, string> = {
    js: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    py: 'python',
    rb: 'ruby',
    rs: 'rust',
    go: 'go',
    java: 'java',
    c: 'c',
    cpp: 'cpp',
    h: 'c',
    hpp: 'cpp',
    css: 'css',
    scss: 'scss',
    html: 'html',
    json: 'json',
    yaml: 'yaml',
    yml: 'yaml',
    md: 'markdown',
    sql: 'sql',
    sh: 'shell',
    bash: 'shell',
    toml: 'toml',
    xml: 'xml',
    php: 'php',
    swift: 'swift',
    kt: 'kotlin',
    dart: 'dart',
    lua: 'lua',
    r: 'r',
    vue: 'vue',
    svelte: 'svelte',
  };
  return langMap[ext] || 'plaintext';
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  tabs: [],
  activeTabPath: null,

  openFile: (path, name, content, language) => {
    const { tabs } = get();
    const existing = tabs.find((t) => t.path === path);
    if (existing) {
      set({ activeTabPath: path });
      return;
    }
    const tab: EditorTab = { path, name, content, language, dirty: false };
    set({ tabs: [...tabs, tab], activeTabPath: path });
  },

  closeTab: (path) => {
    const { tabs, activeTabPath } = get();
    const newTabs = tabs.filter((t) => t.path !== path);
    let newActive = activeTabPath;
    if (activeTabPath === path) {
      const idx = tabs.findIndex((t) => t.path === path);
      newActive = newTabs.length > 0
        ? newTabs[Math.min(idx, newTabs.length - 1)].path
        : null;
    }
    set({ tabs: newTabs, activeTabPath: newActive });
  },

  setActiveTab: (path) => set({ activeTabPath: path }),

  updateContent: (path, content) =>
    set((state) => ({
      tabs: state.tabs.map((t) =>
        t.path === path ? { ...t, content, dirty: true } : t
      ),
    })),

  markDirty: (path, dirty) =>
    set((state) => ({
      tabs: state.tabs.map((t) =>
        t.path === path ? { ...t, dirty } : t
      ),
    })),

  applyFromChat: (path, content) => {
    const { tabs } = get();
    const existing = tabs.find((t) => t.path === path);
    if (existing) {
      set((state) => ({
        tabs: state.tabs.map((t) =>
          t.path === path ? { ...t, content, dirty: true } : t
        ),
        activeTabPath: path,
      }));
    } else {
      const name = path.split('/').pop() || 'untitled';
      const language = detectLanguage(name);
      const tab: EditorTab = { path, name, content, language, dirty: true };
      set((state) => ({
        tabs: [...state.tabs, tab],
        activeTabPath: path,
      }));
    }
  },
}));

export { detectLanguage };
