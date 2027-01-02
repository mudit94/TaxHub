'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from './ui-icon';
import { languageOptions, setLocale, useLocale, type Locale } from './locale';

type Theme = 'light' | 'dark';
const links: { route: 'explore' | 'dashboard' | 'calculator' | 'savings' | 'comparison' | 'salary-comparator' | 'planning' | 'glossary' | 'saved' | 'advisors'; icon?: IconName }[] = [
  { route: 'dashboard', icon: 'bookmark' },
  { route: 'explore', icon: 'globe' },
  { route: 'calculator', icon: 'calculator' },
  { route: 'savings' },
  { route: 'comparison' },
  { route: 'salary-comparator' },
  { route: 'planning' },
  { route: 'glossary' },
  { route: 'saved', icon: 'bookmark' },
  { route: 'advisors', icon: 'briefcase' },
];

export default function Header({ navigationRoute, favorites }: { navigationRoute: string; favorites: number }) {
  const [theme, setTheme] = useState<Theme | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigation = useRef<HTMLElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const { locale, t } = useLocale();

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
    <header className="site-header refreshed-header" onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        closeMenu();
        menuToggle.current?.focus();
      }
    }}>
      <div className="wrap header-inner">
        <a className="brand" href="#explore"><span className="brand-icon"><Icon name="globe" /></span>Tax<span>Hub</span></a>
        <nav id="main-navigation" ref={navigation} aria-label="Main navigation">
          {links.map(({ route, icon }) => (
            <a key={route} href={`#${route}`} data-nav={route} aria-current={navigationRoute === route ? 'page' : undefined} className={route === 'advisors' ? 'nav-cta' : undefined}
              onClick={() => { if (menuOpen) closeMenu(); }}>
              {icon && <i data-icon={icon}><Icon name={icon} /></i>}
              <span>{t[route]}</span>
              {route === 'saved' && <b id="saved-count" hidden={!favorites}>{favorites}</b>}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <a className="icon-btn" href="#account" aria-label="TaxHub account" title="TaxHub account"><Icon name="briefcase" /></a>
          <button className="icon-btn" type="button" id="global-search-open" aria-label="Search TaxHub" title="Search TaxHub"><Icon name="search" /></button>
          <label className="locale-control" title={t.languageScope}>
            <span className="sr-only">{t.language}</span>
            <select value={locale} aria-label={t.language} onChange={event => setLocale(event.target.value as Locale)}>
              {Object.entries(languageOptions).map(([code, label]) => <option value={code} key={code}>{label}</option>)}
            </select>
          </label>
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
      {locale !== 'en' && <p className="language-scope-note" lang={locale}>{t.languageScope}</p>}
      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        {(['explore', 'calculator', 'savings', 'dashboard'] as const).map((route, index) => (
          <a key={route} href={`#${route}`} aria-current={navigationRoute === route ? 'page' : undefined}>
            <Icon name={(['globe', 'calculator', 'briefcase', 'bookmark'] as const)[index]} /><span>{t[route]}</span>
          </a>
        ))}
        <button type="button" aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => {
          setMenuOpen(!menuOpen);
          if (!menuOpen) menuToggle.current?.focus();
        }}><Icon name="menu" /><span>{t.more}</span></button>
      </nav>
    </header>
  );
}
