import { DOCUMENT } from '@angular/common';
import { effect, inject, Service, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';
export type ThemePalette = 'teal' | 'indigo' | 'forest' | 'amber';

const storageKey = 'sams-ui-theme';

export const PALETTE_OPTIONS: { id: ThemePalette; label: string; hint: string }[] = [
  { id: 'teal', label: 'Teal', hint: 'Calm and focused — good for long marking sessions' },
  { id: 'indigo', label: 'Indigo', hint: 'Modern SaaS dashboard feel' },
  { id: 'forest', label: 'Forest', hint: 'School-friendly, soft and grounded' },
  { id: 'amber', label: 'Amber', hint: 'Warm and distinctive — stands out in a portfolio' },
];

@Service()
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  readonly mode = signal<ThemeMode>(readInitialMode());
  readonly palette = signal<ThemePalette>(readInitialPalette());

  constructor() {
    effect(() => {
      const root = this.document.documentElement;
      const mode = this.mode();
      const palette = this.palette();
      root.dataset['theme'] = mode;
      root.dataset['palette'] = palette;
      root.style.colorScheme = mode;

      const themeColor =
        mode === 'dark'
          ? metaColorForPalette(palette, true)
          : metaColorForPalette(palette, false);
      this.document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor);

      try {
        localStorage.setItem(storageKey, JSON.stringify({ mode, palette }));
      } catch {
        // Private browsing may block storage.
      }
    });
  }

  toggleMode(): void {
    this.mode.update((m) => (m === 'dark' ? 'light' : 'dark'));
  }

  setPalette(palette: ThemePalette): void {
    this.palette.set(palette);
  }
}

function readInitialMode(): ThemeMode {
  const stored = readStored();
  if (stored?.mode === 'light' || stored?.mode === 'dark') {
    return stored.mode;
  }
  const prefersDark = globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  return prefersDark ? 'dark' : 'light';
}

function readInitialPalette(): ThemePalette {
  const stored = readStored();
  if (stored?.palette && isPalette(stored.palette)) {
    return stored.palette;
  }
  return 'teal';
}

function readStored(): { mode?: string; palette?: string } | null {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as { mode?: string; palette?: string }) : null;
  } catch {
    return null;
  }
}

function isPalette(value: string): value is ThemePalette {
  return value === 'teal' || value === 'indigo' || value === 'forest' || value === 'amber';
}

function metaColorForPalette(palette: ThemePalette, dark: boolean): string {
  const map: Record<ThemePalette, { light: string; dark: string }> = {
    teal: { light: '#e6f7f5', dark: '#0f1218' },
    indigo: { light: '#eef0ff', dark: '#10121f' },
    forest: { light: '#edf5f0', dark: '#0e1210' },
    amber: { light: '#fff8ed', dark: '#14110e' },
  };
  return dark ? map[palette].dark : map[palette].light;
}