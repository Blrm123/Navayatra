'use client';

import dynamic from 'next/dynamic';
import SearchPanel from '@/components/map/SearchPanel';
import { useRoute } from '@/hooks/useRoute';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { User, LogOut, LayoutDashboard, Moon, Sun, Navigation } from 'lucide-react';

// Dynamic import for Map to disable SSR
const Map = dynamic(() => import('@/components/map/Map'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-100 animate-pulse flex items-center justify-center">Loading Maps...</div>
});

export default function Home() {
  const routeState = useRoute();
  const { data: session } = useSession();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('navgo-theme');
    const nextIsDark = savedTheme
      ? savedTheme === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;

    const frame = window.requestAnimationFrame(() => {
      setIsDark(nextIsDark);
      document.documentElement.classList.toggle('dark', nextIsDark);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const toggleTheme = () => {
    const nextIsDark = !isDark;
    setIsDark(nextIsDark);
    document.documentElement.classList.toggle('dark', nextIsDark);
    window.localStorage.setItem('navgo-theme', nextIsDark ? 'dark' : 'light');
  };

  return (
    <main className="relative w-full h-screen overflow-hidden flex flex-col">
      <header className="absolute top-3 right-3 z-[1000] flex max-w-[calc(100%-1.5rem)] flex-wrap justify-end gap-2 rounded-lg bg-white/85 p-2 shadow-lg backdrop-blur-sm dark:bg-slate-900/85 sm:top-4 sm:right-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        {session ? (
          <>
            <Link href="/dashboard">
              <Button variant="secondary" size="sm" className="shadow-md">
                <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
              </Button>
            </Link>
            <Button variant="destructive" size="sm" className="shadow-md" onClick={() => signOut()}>
              <LogOut className="mr-2 h-4 w-4" /> Logout
            </Button>
          </>
        ) : (
          <>
            <Link href="/login">
              <Button className="shadow-md">
                <User className="mr-2 h-4 w-4" /> Login
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" className="shadow-md">
                Create Account
              </Button>
            </Link>
          </>
        )}
      </header>

      <div className="absolute bottom-4 left-4 z-[900] w-[min(22rem,calc(100%-2rem))] rounded-2xl border border-white/20 bg-slate-950/55 p-4 text-white shadow-2xl backdrop-blur-md sm:bottom-auto sm:left-6 sm:top-24">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-sky-300">Route Planner</p>
        <h1 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">Plan smarter trips in seconds</h1>
        <p className="mt-2 text-sm text-slate-200">
          Compare drive, walk, and bike routes with quick location search and live map guidance.
        </p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1.5 text-xs font-medium text-sky-100">
          <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
          Live route search
        </div>
        {!session && (
          <div className="mt-4 flex gap-2">
            <Link href="/login" className="flex-1">
              <Button className="w-full">Get Started</Button>
            </Link>
            <Link href="/register" className="flex-1">
              <Button variant="outline" className="w-full border-white/30 bg-white/5 text-white hover:bg-white/10">
                Join Now
              </Button>
            </Link>
          </div>
        )}
      </div>

      <div className="absolute inset-0 z-0">
        <Map
          source={routeState.source?.coordinates}
          destination={routeState.destination?.coordinates}
          routes={routeState.routes}
          selectedRouteIndex={routeState.selectedRouteIndex}
        />
      </div>

      <SearchPanel
        routeState={routeState}
      />
    </main>
  );
}
