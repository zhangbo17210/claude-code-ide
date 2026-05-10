import { create } from 'zustand';
import { invoke } from '@tauri-apps/api/core';

export type Theme = 'dark' | 'light' | 'high-contrast';

const THEME_BG: Record<Theme, [number, number, number]> = {
  dark: [10, 10, 10],
  light: [255, 255, 255],
  'high-contrast': [0, 0, 0],
};

function loadTheme(): Theme {
  try {
    const t = localStorage.getItem('claude-theme');
    if (t === 'dark' || t === 'light' || t === 'high-contrast') return t;
  } catch {}
  return 'dark';
}

interface ThemeStore {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  theme: loadTheme(),

  setTheme: (theme) => {
    try { localStorage.setItem('claude-theme', theme); } catch {}
    document.documentElement.setAttribute('data-theme', theme);
    const [r, g, b] = THEME_BG[theme];
    invoke('set_window_bg', { r, g, b }).catch(() => {});
    set({ theme });
  },
}));

// Apply saved theme on load
const initial = loadTheme();
document.documentElement.setAttribute('data-theme', initial);
const [ir, ig, ib] = THEME_BG[initial];
invoke('set_window_bg', { r: ir, g: ig, b: ib }).catch(() => {});
