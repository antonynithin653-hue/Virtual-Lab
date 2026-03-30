import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export const THEMES = [
  {
    name: 'Ocean',
    value: 'ocean',
    colors: ['#3b82f6', '#06b6d4', '#6366f1'],
    primary: '59 130 246',
    secondary: '6 182 212',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    name: 'Sunset',
    value: 'sunset',
    colors: ['#f97316', '#ef4444', '#f59e0b'],
    primary: '249 115 22',
    secondary: '239 68 68',
    gradient: 'from-orange-500 to-red-500',
  },
  {
    name: 'Forest',
    value: 'forest',
    colors: ['#22c55e', '#10b981', '#84cc16'],
    primary: '34 197 94',
    secondary: '16 185 129',
    gradient: 'from-green-500 to-emerald-500',
  },
  {
    name: 'Galaxy',
    value: 'galaxy',
    colors: ['#8b5cf6', '#a855f7', '#ec4899'],
    primary: '139 92 246',
    secondary: '168 85 247',
    gradient: 'from-violet-500 to-purple-500',
  },
  {
    name: 'Rose',
    value: 'rose',
    colors: ['#f43f5e', '#ec4899', '#fb7185'],
    primary: '244 63 94',
    secondary: '236 72 153',
    gradient: 'from-rose-500 to-pink-500',
  },
  {
    name: 'Midnight',
    value: 'midnight',
    colors: ['#0ea5e9', '#6366f1', '#8b5cf6'],
    primary: '14 165 233',
    secondary: '99 102 241',
    gradient: 'from-sky-500 to-indigo-500',
  },
];

export function applyTheme(themeValue) {
  const theme = THEMES.find((t) => t.value === themeValue) || THEMES[0];
  document.documentElement.style.setProperty('--accent', theme.primary);
  document.documentElement.style.setProperty('--accent-dark', theme.secondary);
  document.documentElement.style.setProperty('--accent2', theme.secondary);

  // Inject dynamic style overrides so ALL pages respond to theme
  let style = document.getElementById('vlab-theme-override');
  if (!style) { style = document.createElement('style'); style.id = 'vlab-theme-override'; document.head.appendChild(style); }
  const a = `rgb(${theme.primary})`;
  const a2 = `rgb(${theme.secondary})`;
  const aHover = `rgb(${theme.primary} / 0.85)`;
  style.textContent = `
    .bg-blue-600, .bg-blue-500 { background-color: ${a} !important; }
    .hover\\:bg-blue-700:hover, .hover\\:bg-blue-600:hover { background-color: ${aHover} !important; }
    .text-blue-600, .text-blue-500 { color: ${a} !important; }
    .text-blue-400, .text-blue-300 { color: ${a2} !important; }
    .border-blue-600, .border-blue-500, .border-blue-400 { border-color: ${a} !important; }
    .border-blue-300 { border-color: ${a2} !important; }
    .bg-blue-100 { background-color: rgb(${theme.primary} / 0.15) !important; }
    .text-blue-700 { color: ${a} !important; }
    .bg-violet-600, .bg-violet-500 { background-color: ${a2} !important; }
    .hover\\:bg-violet-700:hover, .hover\\:bg-violet-600:hover { background-color: rgb(${theme.secondary} / 0.85) !important; }
    .text-violet-600, .text-violet-500, .text-violet-400 { color: ${a2} !important; }
    .border-violet-600, .border-violet-400 { border-color: ${a2} !important; }
    .bg-violet-100 { background-color: rgb(${theme.secondary} / 0.15) !important; }
    .text-violet-700 { color: ${a2} !important; }
    .from-blue-600 { --tw-gradient-from: ${a} !important; }
    .to-violet-600 { --tw-gradient-to: ${a2} !important; }
    .from-blue-500 { --tw-gradient-from: ${a} !important; }
    .to-cyan-500 { --tw-gradient-to: ${a2} !important; }
    .bg-blue-50 { background-color: rgb(${theme.primary} / 0.08) !important; }
    .bg-violet-50 { background-color: rgb(${theme.secondary} / 0.08) !important; }
    .hover\\:text-blue-600:hover, .hover\\:text-blue-400:hover { color: ${a} !important; }
    .group:hover .group-hover\\:text-blue-500 { color: ${a} !important; }
    .group:hover .group-hover\\:text-blue-400 { color: ${a2} !important; }
  `;
}

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('vlab_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('vlab_color_theme') || 'ocean';
  });

  useEffect(() => {
    dark ? document.documentElement.classList.add('dark') : document.documentElement.classList.remove('dark');
    localStorage.setItem('vlab_theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem('vlab_color_theme', theme);
  }, [theme]);

  const setTheme = (val) => {
    setThemeState(val);
    localStorage.setItem('vlab_color_theme', val);
  };

  return (
    <ThemeContext.Provider value={{ dark, toggle: () => setDark((d) => !d), theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
