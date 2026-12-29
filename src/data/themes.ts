import type { ThemeId } from '../types/music';

export interface ThemeDefinition {
  id: ThemeId;
  label: string;
  isDark: boolean;
  previewBg: string;
  previewSurface: string;
  previewAccent: string;
  vars: Record<string, string>;
}

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  obsidian: {
    id: 'obsidian',
    label: 'Spotify Glass',
    isDark: true,
    previewBg: '#090c0a',
    previewSurface: 'rgba(255,255,255,0.08)',
    previewAccent: '#1ed760',
    vars: {
      '--bg-canvas': '#090c0a',
      '--bg-sidebar': 'rgba(16, 20, 18, 0.72)',
      '--bg-surface': 'rgba(255, 255, 255, 0.06)',
      '--bg-elevated': 'rgba(255, 255, 255, 0.11)',
      '--bg-hover': 'rgba(255, 255, 255, 0.14)',
      '--border-subtle': 'rgba(255, 255, 255, 0.09)',
      '--border-strong': 'rgba(255, 255, 255, 0.18)',
      '--glass-highlight': 'rgba(255, 255, 255, 0.2)',
      '--mesh-a': 'rgba(30, 215, 96, 0.2)',
      '--mesh-b': 'rgba(16, 110, 82, 0.22)',
      '--mesh-c': 'rgba(38, 56, 72, 0.26)',
      '--text-primary': '#f6f8f6',
      '--text-secondary': 'rgba(220, 228, 222, 0.78)',
      '--text-muted': 'rgba(176, 188, 180, 0.62)',
      '--accent': '#1ed760',
      '--accent-contrast': '#06140b',
      '--player-bg': 'rgba(14, 18, 16, 0.84)',
    },
  },
  midnight: {
    id: 'midnight',
    label: 'Ocean Glass',
    isDark: true,
    previewBg: '#070b14',
    previewSurface: 'rgba(255,255,255,0.09)',
    previewAccent: '#7ce8ff',
    vars: {
      '--bg-canvas': '#070b14',
      '--bg-sidebar': 'rgba(18, 25, 42, 0.54)',
      '--bg-surface': 'rgba(255, 255, 255, 0.065)',
      '--bg-elevated': 'rgba(255, 255, 255, 0.11)',
      '--bg-hover': 'rgba(255, 255, 255, 0.15)',
      '--border-subtle': 'rgba(255, 255, 255, 0.13)',
      '--border-strong': 'rgba(255, 255, 255, 0.24)',
      '--glass-highlight': 'rgba(255, 255, 255, 0.24)',
      '--mesh-a': 'rgba(68, 165, 255, 0.34)',
      '--mesh-b': 'rgba(124, 92, 255, 0.26)',
      '--mesh-c': 'rgba(56, 224, 198, 0.22)',
      '--text-primary': '#f7faff',
      '--text-secondary': 'rgba(226, 236, 255, 0.8)',
      '--text-muted': 'rgba(190, 206, 235, 0.6)',
      '--accent': '#7ce8ff',
      '--accent-contrast': '#061421',
      '--player-bg': 'rgba(14, 20, 34, 0.78)',
    },
  },
  crimson: {
    id: 'crimson',
    label: 'Rose Quartz',
    isDark: true,
    previewBg: '#12080d',
    previewSurface: 'rgba(255,255,255,0.08)',
    previewAccent: '#ff8da1',
    vars: {
      '--bg-canvas': '#12080d',
      '--bg-sidebar': 'rgba(34, 16, 26, 0.58)',
      '--bg-surface': 'rgba(255, 255, 255, 0.065)',
      '--bg-elevated': 'rgba(255, 255, 255, 0.11)',
      '--bg-hover': 'rgba(255, 255, 255, 0.15)',
      '--border-subtle': 'rgba(255, 220, 232, 0.12)',
      '--border-strong': 'rgba(255, 220, 232, 0.24)',
      '--glass-highlight': 'rgba(255, 225, 235, 0.24)',
      '--mesh-a': 'rgba(255, 92, 138, 0.3)',
      '--mesh-b': 'rgba(157, 78, 221, 0.24)',
      '--mesh-c': 'rgba(255, 166, 158, 0.18)',
      '--text-primary': '#fff4f7',
      '--text-secondary': 'rgba(245, 215, 226, 0.8)',
      '--text-muted': 'rgba(218, 178, 194, 0.6)',
      '--accent': '#ff8da1',
      '--accent-contrast': '#21060e',
      '--player-bg': 'rgba(28, 13, 21, 0.78)',
    },
  },
  amber: {
    id: 'amber',
    label: 'Amber Glass',
    isDark: true,
    previewBg: '#120d07',
    previewSurface: 'rgba(255,255,255,0.08)',
    previewAccent: '#f8c563',
    vars: {
      '--bg-canvas': '#120d07',
      '--bg-sidebar': 'rgba(32, 23, 14, 0.58)',
      '--bg-surface': 'rgba(255, 255, 255, 0.065)',
      '--bg-elevated': 'rgba(255, 255, 255, 0.11)',
      '--bg-hover': 'rgba(255, 255, 255, 0.15)',
      '--border-subtle': 'rgba(255, 238, 204, 0.12)',
      '--border-strong': 'rgba(255, 238, 204, 0.24)',
      '--glass-highlight': 'rgba(255, 240, 210, 0.22)',
      '--mesh-a': 'rgba(245, 158, 11, 0.26)',
      '--mesh-b': 'rgba(234, 88, 12, 0.2)',
      '--mesh-c': 'rgba(216, 248, 74, 0.16)',
      '--text-primary': '#fcf7ee',
      '--text-secondary': 'rgba(238, 224, 200, 0.8)',
      '--text-muted': 'rgba(204, 186, 158, 0.6)',
      '--accent': '#f8c563',
      '--accent-contrast': '#1d1203',
      '--player-bg': 'rgba(26, 18, 10, 0.78)',
    },
  },
  slate: {
    id: 'slate',
    label: 'Obsidian Lime',
    isDark: true,
    previewBg: '#0c0d0e',
    previewSurface: 'rgba(255,255,255,0.08)',
    previewAccent: '#d8f84a',
    vars: {
      '--bg-canvas': '#0c0d0e',
      '--bg-sidebar': 'rgba(22, 23, 25, 0.62)',
      '--bg-surface': 'rgba(255, 255, 255, 0.055)',
      '--bg-elevated': 'rgba(255, 255, 255, 0.1)',
      '--bg-hover': 'rgba(255, 255, 255, 0.14)',
      '--border-subtle': 'rgba(255, 255, 255, 0.12)',
      '--border-strong': 'rgba(255, 255, 255, 0.22)',
      '--glass-highlight': 'rgba(255, 255, 255, 0.2)',
      '--mesh-a': 'rgba(216, 248, 74, 0.16)',
      '--mesh-b': 'rgba(110, 125, 145, 0.22)',
      '--mesh-c': 'rgba(148, 163, 184, 0.14)',
      '--text-primary': '#f5f6f7',
      '--text-secondary': 'rgba(214, 218, 224, 0.78)',
      '--text-muted': 'rgba(166, 173, 184, 0.58)',
      '--accent': '#d8f84a',
      '--accent-contrast': '#11120c',
      '--player-bg': 'rgba(18, 19, 21, 0.8)',
    },
  },
  daylight: {
    id: 'daylight',
    label: 'Daylight Glass',
    isDark: false,
    previewBg: '#eaf1fa',
    previewSurface: 'rgba(255,255,255,0.68)',
    previewAccent: '#16a34a',
    vars: {
      '--bg-canvas': '#ebf2f7',
      '--bg-sidebar': 'rgba(255, 255, 255, 0.65)',
      '--bg-surface': 'rgba(255, 255, 255, 0.62)',
      '--bg-elevated': 'rgba(255, 255, 255, 0.8)',
      '--bg-hover': 'rgba(255, 255, 255, 0.92)',
      '--border-subtle': 'rgba(15, 23, 42, 0.09)',
      '--border-strong': 'rgba(15, 23, 42, 0.18)',
      '--glass-highlight': 'rgba(255, 255, 255, 0.94)',
      '--mesh-a': 'rgba(34, 197, 94, 0.18)',
      '--mesh-b': 'rgba(56, 189, 248, 0.22)',
      '--mesh-c': 'rgba(167, 139, 250, 0.16)',
      '--text-primary': '#0f172a',
      '--text-secondary': 'rgba(30, 41, 59, 0.8)',
      '--text-muted': 'rgba(71, 85, 105, 0.68)',
      '--accent': '#16a34a',
      '--accent-contrast': '#ffffff',
      '--player-bg': 'rgba(255, 255, 255, 0.82)',
    },
  },
};

export const THEME_LIST = Object.values(THEMES);

export const ACCENT_SWATCHES = [
  '#1ed760',
  '#7ce8ff',
  '#d8f84a',
  '#ff8da1',
  '#f8c563',
  '#a78bfa',
  '#58b4ff',
  '#e2e8f0',
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function contrastForHex(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? '#06140b' : '#ffffff';
}

export function applyThemeToDocument(
  themeId: ThemeId,
  customAccent: string | null,
  uiScale: number
): void {
  const def = THEMES[themeId] ?? THEMES.obsidian;
  const root = document.documentElement;
  if (def.isDark) {
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }
  Object.entries(def.vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });

  const activeAccent = customAccent || def.vars['--accent'];
  const [r, g, b] = hexToRgb(activeAccent);
  root.style.setProperty('--accent', activeAccent);
  root.style.setProperty(
    '--accent-contrast',
    customAccent ? contrastForHex(customAccent) : def.vars['--accent-contrast']
  );
  root.style.setProperty('--accent-soft', `rgba(${r}, ${g}, ${b}, 0.16)`);
  root.style.setProperty('--accent-ring', `rgba(${r}, ${g}, ${b}, 0.48)`);
  root.style.setProperty('--ui-scale', String(Math.min(1.25, Math.max(0.85, uiScale))));
}
