'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';

const THEME_KEY = 'netlify_portal_theme';
const THEME_EVENT = 'netlify-theme-change';

function getThemeSnapshot(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  try {
    return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function subscribeToTheme(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(THEME_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(THEME_EVENT, handler);
  };
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    () => 'light'
  );
  const isDark = theme === 'dark';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  function handleToggle() {
    const next = isDark ? 'light' : 'dark';
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
    document.documentElement.classList.toggle('dark', next === 'dark');
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D9D3C7] bg-[#FFFFFF] text-[#0F0F0F] transition-[transform,border-color,background-color,color] duration-75 ease-out hover:border-[#0F0F0F] hover:bg-[#FAF8F4] active:scale-[0.94] dark:border-[#343330] dark:bg-[#22211F] dark:text-[#F2EFE9] dark:hover:border-[#C5A059] dark:hover:bg-[#2A2926] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0F] dark:focus-visible:ring-[#C5A059] cursor-pointer"
    >
      {isDark ? (
        <Sun className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
      )}
    </button>
  );
}
