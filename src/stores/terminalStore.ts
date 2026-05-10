import { create } from 'zustand';
import { invoke } from '@tauri-apps/api/core';

export interface TerminalEntry {
  id: string;
  name: string;
}

let terminalCounter = 0;

function newTerminalId(): string {
  return `term-${Date.now()}-${++terminalCounter}`;
}

interface TerminalStore {
  terminalVisible: boolean;
  terminals: TerminalEntry[];
  activeTerminalId: string | null;

  toggleTerminal: () => void;
  setTerminalVisible: (visible: boolean) => void;
  addTerminal: () => string;
  removeTerminal: (id: string) => void;
  setActiveTerminal: (id: string) => void;
}

export const useTerminalStore = create<TerminalStore>((set, get) => ({
  terminalVisible: true,
  terminals: [],
  activeTerminalId: null,

  toggleTerminal: () =>
    set((state) => ({ terminalVisible: !state.terminalVisible })),

  setTerminalVisible: (visible) => set({ terminalVisible: visible }),

  addTerminal: () => {
    const id = newTerminalId();
    const { terminals } = get();
    const num = terminals.length + 1;
    const entry: TerminalEntry = { id, name: `Terminal ${num}` };
    set((state) => ({
      terminals: [...state.terminals, entry],
      activeTerminalId: id,
      terminalVisible: true,
    }));
    return id;
  },

  removeTerminal: (id: string) => {
    const { terminals, activeTerminalId } = get();
    const newTerminals = terminals.filter((t) => t.id !== id);
    let newActiveId = activeTerminalId;
    if (activeTerminalId === id) {
      const idx = terminals.findIndex((t) => t.id === id);
      newActiveId = newTerminals.length > 0
        ? newTerminals[Math.min(idx, newTerminals.length - 1)].id
        : null;
    }
    set({
      terminals: newTerminals,
      activeTerminalId: newActiveId,
    });
    // Kill the terminal process on the Rust side
    invoke('terminal_kill', { id }).catch(() => {});
  },

  setActiveTerminal: (id: string) => {
    set({ activeTerminalId: id });
  },
}));
