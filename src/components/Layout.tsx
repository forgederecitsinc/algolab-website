import { Link, useLocation } from 'react-router-dom';
import { Cpu, ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const isSorting = location.pathname.startsWith('/simulations/sorting');

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100 bg-tech-grid">
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-semibold tracking-tight text-zinc-100 hover:text-cyan-400 transition-colors"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <Cpu className="h-4 w-4" />
            </span>
            <span className="text-base">{SITE_CONFIG.name}</span>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2 text-sm">
            <Link
              to="/"
              className={`rounded-md px-3 py-1.5 transition-colors ${
                location.pathname === '/'
                  ? 'bg-zinc-800/90 text-zinc-100 font-medium'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
              }`}
            >
              Catalog
            </Link>
            <Link
              to="/simulations/sorting"
              className={`flex items-center gap-1 rounded-md px-3 py-1.5 transition-colors ${
                isSorting
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-medium'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
              }`}
            >
              <span>Sorting</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-zinc-800/80 bg-zinc-950/90 py-8 text-xs text-zinc-500">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-medium text-zinc-300">{SITE_CONFIG.name}</span>
            <span>·</span>
            <span>Interactive CS Explorable Explanations</span>
          </div>
          <p className="text-zinc-500">
            Built with React, TypeScript &amp; Tailwind CSS · Hosted free on GitHub Pages
          </p>
        </div>
      </footer>
    </div>
  );
}
