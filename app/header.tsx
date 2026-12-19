'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from './ui-icon';

type Theme = 'light' | 'dark';
const links: { route: string; label: string; icon?: IconName }[] = [
  { route: 'explore', label: 'Explore countries', icon: 'globe' },
  { route: 'calculator', label: 'Calculator', icon: 'calculator' },
  { route: 'savings', label: 'Tax savings' },
  { route: 'planning', label: 'Planning' },
  { route: 'glossary', label: 'Glossary' },
  { route: 'saved', label: 'Favorites', icon: 'bookmark' },
  { route: 'advisors', label: 'Find a CA', icon: 'briefcase' },
];

export default function Header({ navigationRoute, favorites }: { navigationRoute: string; favorites: number }) {
  const [theme, setTheme] = useState<Theme | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigation = useRef<HTMLElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    if (navigation.current?.contains(document.activeElement) && menuToggle.current?.getClientRects().length) {
      menuToggle.current.focus();
    }
    setMenuOpen(false);
  }

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    window.addEventListener('hashchange', closeMenu);
    return () => window.removeEventListener('hashchange', closeMenu);
  }, []);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = next === 'dark' ? '#121d31' : '#ffffff';
    try { localStorage.setItem('taxhub-theme', next); } catch {}
    setTheme(next);
  }

  return (
    <header className="site-header" onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        closeMenu();
        menuToggle.current?.focus();
      }
    }}>
      <div className="wrap header-inner">
        <a className="brand" href="#explore"><span className="brand-icon"><Icon name="globe" /></span>Tax<span>Hub</span></a>
        <nav id="main-navigation" ref={navigation} aria-label="Main navigation">
          {links.map(({ route, label, icon }) => (
            <a key={route} href={`#${route}`} data-nav={route} aria-current={navigationRoute === route ? 'page' : undefined} className={route === 'advisors' ? 'nav-cta' : undefined}
              onClick={() => { if (menuOpen) closeMenu(); }}>
              {icon && <i data-icon={icon}><Icon name={icon} /></i>}
              <span>{label}</span>
              {route === 'saved' && <b id="saved-count" hidden={!favorites}>{favorites}</b>}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button className="icon-btn theme-toggle" type="button" id="theme-toggle" aria-label="Dark theme" aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} hidden={theme === null} onClick={toggleTheme}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <button className="icon-btn menu-toggle" type="button" id="menu-toggle" ref={menuToggle} aria-label="Main menu" aria-controls="main-navigation"
            aria-expanded={menuOpen} hidden={theme === null} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <Icon name="close" /> : <i><Icon name="menu" /></i>}
          </button>
        </div>
      </div>
    </header>
  );
}
