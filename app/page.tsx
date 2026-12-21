'use client';

import { useSyncExternalStore } from 'react';
import Script from 'next/script';

import Header from './header';
import { Icon } from './ui-icon';
import { useLocale } from './locale';

function Hero({ hidden }: { hidden: boolean }) {
  const { locale, t } = useLocale();
  const countryNames = new Intl.DisplayNames(locale, { type: 'region' });
  return (
    <section className="hero" id="hero" hidden={hidden}>
      <div className="wrap hero-inner">
        <canvas id="globe-art" aria-hidden="true" />
        <div className="hero-copy">
          <h1>{t.headline}</h1>
          <p>{t.description}</p>
          <form id="search-form" role="search">
            <i data-icon="search"><Icon name="search" /></i>
            <input type="search" id="search" aria-label={t.placeholder} placeholder={t.placeholder} />
            <button type="submit">{t.search}</button>
          </form>
          <div className="quick">
            <span>{t.popular}</span>
            <button data-quick="US">{countryNames.of('US')}</button>
            <button data-quick="GB">{countryNames.of('GB')}</button>
            <button data-quick="IN">{countryNames.of('IN')}</button>
          </div>
        </div>
      </div>
    </section>
  );
}

function ExploreMap({ hidden }: { hidden: boolean }) {
  const { t } = useLocale();
  return (
    <section className="wrap home-map" id="home-map" hidden={hidden} aria-labelledby="home-map-title">
      <div className="home-section-title">
        <div><h2 id="home-map-title">{t.map}</h2><p className="description">{t.mapDescription}</p></div>
        <a className="secondary" href="#comparison">{t.comparison}<Icon name="arrow" /></a>
      </div>
      <div id="home-map-content" className="panel home-map-content"></div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div className="wrap footer-inner">
        <a className="brand" href="#explore"><span className="brand-icon"><Icon name="globe" /></span>Tax<span>Hub</span></a>
        <p>Tax guides for learning and research. Check current local rules before filing.</p>
        <a href="#advisors">Find a tax professional <span aria-hidden="true">↗</span></a>
      </div>
    </footer>
  );
}

function Chat() {
  return (
    <aside id="chat" aria-label="TaxHub chat">
      <button id="chat-toggle" aria-controls="chat-panel" aria-expanded={false} aria-label="Ask TaxHub">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M21 11.5A9 9 0 0 1 8 19.6L3 21l1.4-5A9 9 0 1 1 21 11.5Z"/><path strokeLinecap="round" d="M8 12h.1m3.9 0h.1m3.9 0h.1"/></svg>
        <span>Ask TaxHub</span>
      </button>
      <section id="chat-panel" hidden aria-label="Ask TaxHub">
        <div className="chat-head"><i data-icon="globe"><Icon name="globe" /></i><strong>Ask TaxHub</strong>
          <button id="chat-reset">Start over</button>
          <button id="chat-close" aria-label="Minimize chat"><i data-icon="close"><Icon name="close" /></i></button>
        </div>
        <div id="chat-log" role="log" aria-label="Conversation" aria-relevant="additions"></div>
        <form id="chat-form">
          <input aria-label="Ask a question" placeholder="Ask a tax question…" maxLength={400} autoComplete="off" required />
          <button aria-label="Send question"><i data-icon="arrow"><Icon name="arrow" /></i></button>
        </form>
        <small>General guidance only. Keep personal details private.</small>
      </section>
    </aside>
  );
}

type View = { route: string; navigation: string; favorites: number };

declare global {
  interface Window {
    taxHubView?: View;
  }
}

const initialView: View = { route: 'explore', navigation: 'explore', favorites: 0 };
const getServerView = () => initialView;
const getView = () => window.taxHubView ?? initialView;
function subscribeToView(callback: () => void) {
  window.addEventListener('taxhub:view', callback);
  return () => window.removeEventListener('taxhub:view', callback);
}

export default function Home() {
  const view = useSyncExternalStore(subscribeToView, getView, getServerView);
  return (
    <>
      <Header navigationRoute={view.navigation} favorites={view.favorites} />
      <Hero hidden={view.route !== 'explore'} />
      <ExploreMap hidden={view.route !== 'explore'} />
      <main className="wrap" id="main"></main>
      <Footer />
      <dialog id="quote"><div id="quote-content"></div></dialog>
      <Chat />
      <Script src="/taxhub-runtime.js" strategy="afterInteractive" />
    </>
  );
}
