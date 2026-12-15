import { Link, useLocation } from 'react-router-dom';
import { Cpu } from 'lucide-react';
import { CATEGORIES, SITE_CONFIG } from '../config/site';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const isSorting = location.pathname.startsWith('/simulations/sorting');
  const isBlackHoles = location.pathname.startsWith('/simulations/black-holes');

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100 bg-tech-grid">
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
        <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-semibold tracking-tight text-zinc-100 hover:text-cyan-400 transition-colors shrink-0"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <Cpu className="h-4 w-4" />
            </span>
            <span className="text-base">{SITE_CONFIG.name}</span>
          </Link>

          <nav
            aria-label="Primary categories"
            className="flex items-center gap-1 overflow-x-auto text-xs sm:text-sm"
          >
            <Link
              to="/"
              className={`shrink-0 rounded-md px-2.5 py-1.5 transition-colors ${
                location.pathname === '/'
                  ? 'bg-zinc-800/90 text-zinc-100 font-medium'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
              }`}
            >
              All
            </Link>

            {CATEGORIES.map((cat) => {
              const isActive =
                location.pathname === cat.route ||
                (cat.id === 'computer-science' && isSorting) ||
                (cat.id === 'space' && isBlackHoles);

              return (
                <Link
                  key={cat.id}
                  to={cat.route}
                  className={`shrink-0 flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-medium'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 border border-transparent'
                  }`}
                >
                  <span>{cat.label}</span>
                  {cat.status === 'loading' && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-zinc-600"
                      title="Loading"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-zinc-800/80 bg-zinc-950/90 py-8 text-xs text-zinc-500">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-medium text-zinc-300">{SITE_CONFIG.name}</span>
            <span>·</span>
            <span>Interactive Explorable Explanations</span>
          </div>
          <p className="text-zinc-500">
            Built with React, TypeScript &amp; Tailwind CSS · Hosted free on GitHub Pages
          </p>
        </div>
      </footer>
    </div>
  );
}
