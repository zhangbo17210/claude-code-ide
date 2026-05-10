import { useEffect } from 'react';
import { listen } from '@tauri-apps/api/event';
import { useWorkspaceStore } from '@/stores/workspaceStore';

export function useWorkspace() {
  const { workspace, refreshTree } = useWorkspaceStore();

  // Listen for filesystem changes
  useEffect(() => {
    if (!workspace) return;

    const setupListener = async () => {
      const unlisten = await listen<{ kind: string; paths: string[] }>(
        'fs://change',
        () => {
          refreshTree();
        }
      );
      return unlisten;
    };

    let unlistenFn: (() => void) | null = null;
    setupListener().then((fn) => {
      unlistenFn = fn;
    });

    return () => {
      if (unlistenFn) unlistenFn();
    };
  }, [workspace, refreshTree]);

  return { workspace };
}
