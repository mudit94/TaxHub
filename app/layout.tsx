import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../styles.css';
import '../filing.css';
import '../deadlines.css';
import '../scenarios.css';
import '../moving.css';
import '../quotes.css';
import '../chat.css';

export const metadata: Metadata = {
  title: 'TaxHub — Explore taxes by country',
  description: 'Explore how taxes work around the world, estimate income tax and find a local tax professional.',
};

export const viewport: Viewport = { themeColor: '#ffffff' };

const initialTheme = `(() => {
  let theme;
  try { theme = localStorage.getItem('taxhub-theme'); } catch {}
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'dark' ? '#121d31' : '#ffffff';
})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initialTheme }} /></head>
      <body>{children}</body>
    </html>
  );
}
