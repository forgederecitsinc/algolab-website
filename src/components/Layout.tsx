import { useEffect, useSyncExternalStore } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Cpu, Volume2, VolumeX } from 'lucide-react';
import { CATEGORIES, SIMULATIONS, SITE_CONFIG } from '../config/site';
import { soundEngine } from '../audio/soundEngine';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const isMuted = useSyncExternalStore(
    (cb) => soundEngine.subscribe(cb),
    () => soundEngine.isMuted(),
  );
  const isSorting = location.pathname.startsWith('/simulations/sorting');
  const isBlackHoles = location.pathname.startsWith('/simulations/black-holes');
  const isWifi =
    location.pathname.startsWith('/simulations/wifi') ||
    location.pathname.startsWith('/simulations/playstation') ||
    location.pathname.startsWith('/simulations/headphones');

  useEffect(() => {
    const matchedSim = SIMULATIONS.find((s) => s.route === location.pathname);
    const matchedCat = CATEGORIES.find((c) => c.route === location.pathname);

    const title = matchedSim
      ? `${matchedSim.title} — ${SITE_CONFIG.name}`
      : matchedCat
        ? `${matchedCat.label} — ${SITE_CONFIG.name}`
        : `${SITE_CONFIG.name} — Interactive Science, Tech & Algorithm Simulations`;

    const description = matchedSim
      ? matchedSim.subtitle
      : matchedCat
        ? matchedCat.description
        : SITE_CONFIG.description;

    document.title = title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);
  }, [location.pathname]);

  function handleGlobalClick(e: React.MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('[data-sound-toggle]')) return;
    if (target.closest('a, button')) {
      soundEngine.playClick();
    }
  }

  return (
    <div
      onClick={handleGlobalClick}
      className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100"
    >
      <header className="sticky top-0 z-40 border-b border-zinc-800/60 bg-zinc-950/90 backdrop-blur-md">
        <div className="mx-auto flex min-h-14 max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-semibold tracking-tight text-zinc-100 hover:text-white transition-colors shrink-0"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-200">
              <Cpu className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm sm:text-base">{SITE_CONFIG.name}</span>
          </Link>

          <nav
            aria-label="Primary categories"
            className="flex items-center gap-1 overflow-x-auto text-xs sm:text-sm"
          >
            <Link
              to="/"
              className={`shrink-0 rounded-md px-2.5 py-1.5 transition-colors ${
                location.pathname === '/'
                  ? 'bg-zinc-900 text-zinc-100 font-medium'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              All
            </Link>

            {CATEGORIES.map((cat) => {
              const isActive =
                location.pathname === cat.route ||
                (cat.id === 'computer-science' && isSorting) ||
                (cat.id === 'space' && isBlackHoles) ||
                (cat.id === 'tech' && isWifi);

              return (
                <Link
                  key={cat.id}
                  to={cat.route}
                  className={`shrink-0 rounded-md px-2.5 py-1.5 transition-colors ${
                    isActive
                      ? 'bg-zinc-900 text-zinc-100 font-medium'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}

            <button
              type="button"
              data-sound-toggle
              onClick={() => soundEngine.toggleMute()}
              title={isMuted ? 'Unmute sound' : 'Mute sound'}
              aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
              className="ml-1 shrink-0 rounded-md p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 transition-colors"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-zinc-800/60 bg-zinc-950 py-8 text-xs text-zinc-500">
        <div className="mx-auto flex max-w-5xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-medium text-zinc-300">{SITE_CONFIG.name}</span>
            <span>·</span>
            <span>Interactive Explorable Explanations</span>
          </div>
          <p className="text-zinc-500">Hosted on GitHub Pages</p>
        </div>
      </footer>
    </div>
  );
}
