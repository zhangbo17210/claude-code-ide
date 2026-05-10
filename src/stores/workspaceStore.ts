import { create } from 'zustand';
import { FileTreeNode, WorkspaceInfo } from '@/types/workspace';

interface WorkspaceStore {
  workspace: WorkspaceInfo | null;
  fileTree: FileTreeNode[];
  refreshKey: number;

  setWorkspace: (workspace: WorkspaceInfo) => void;
  setFileTree: (tree: FileTreeNode[]) => void;
  toggleFolder: (path: string) => void;
  setNodeChildren: (path: string, children: FileTreeNode[]) => void;
  refreshTree: () => void;
  clearWorkspace: () => void;
}

export const useWorkspaceStore = create<WorkspaceStore>((set) => ({
  workspace: null,
  fileTree: [],
  refreshKey: 0,

  setWorkspace: (workspace) => set({ workspace }),

  setFileTree: (tree) => set({ fileTree: tree }),

  toggleFolder: (path) =>
    set((state) => ({
      fileTree: toggleNode(state.fileTree, path),
    })),

  setNodeChildren: (path, children) =>
    set((state) => ({
      fileTree: setChildren(state.fileTree, path, children),
    })),

  refreshTree: () =>
    set((state) => ({ refreshKey: state.refreshKey + 1 })),

  clearWorkspace: () =>
    set({ workspace: null, fileTree: [], refreshKey: 0 }),
}));

function toggleNode(nodes: FileTreeNode[], path: string): FileTreeNode[] {
  return nodes.map((node) => {
    if (node.path === path) {
      return { ...node, expanded: !node.expanded };
    }
    if (node.children) {
      return { ...node, children: toggleNode(node.children, path) };
    }
    return node;
  });
}

function setChildren(nodes: FileTreeNode[], path: string, children: FileTreeNode[]): FileTreeNode[] {
  return nodes.map((node) => {
    if (node.path === path) {
      return { ...node, children, expanded: true };
    }
    if (node.children) {
      return { ...node, children: setChildren(node.children, path, children) };
    }
    return node;
  });
}
