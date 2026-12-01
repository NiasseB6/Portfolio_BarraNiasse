'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';

type Theme = 'dark' | 'light';

const ThemeContext = createContext<{
  theme: Theme;
  toggle: () => void;
}>({ theme: 'dark', toggle: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    const stored = window.localStorage.getItem('theme');
    if (stored === 'light') setTheme('light');
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('theme', theme);
    } catch {
      /* stockage indisponible : le thème reste actif pour la session */
    }
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{ theme, toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function ThemeSwitch() {
  const { theme, toggle } = useContext(ThemeContext);
  const t = useTranslations('theme');
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={!isDark}
      aria-label={isDark ? t('enableLightMode') : t('enableDarkMode')}
      onClick={toggle}
      className="relative inline-flex h-9 w-[4.25rem] items-center rounded-full border border-edge bg-surface/80 px-1 transition-colors duration-300"
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full bg-ember-500 text-[hsl(var(--night))] shadow transition-transform duration-300 ${
          isDark ? 'translate-x-0' : 'translate-x-[2.1rem]'
        }`}
      >
        {isDark ? (
          <Moon className="h-3.5 w-3.5" aria-hidden />
        ) : (
          <Sun className="h-3.5 w-3.5" aria-hidden />
        )}
      </span>
      <Sun
        className={`absolute left-2 h-3.5 w-3.5 text-[hsl(var(--muted-foreground))] transition-opacity duration-300 ${
          isDark ? 'opacity-60' : 'opacity-0'
        }`}
        aria-hidden
      />
      <Moon
        className={`absolute right-2 h-3.5 w-3.5 text-[hsl(var(--muted-foreground))] transition-opacity duration-300 ${
          isDark ? 'opacity-0' : 'opacity-60'
        }`}
        aria-hidden
      />
    </button>
  );
}
