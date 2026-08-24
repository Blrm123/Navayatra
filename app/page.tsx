'use client';

import dynamic from 'next/dynamic';
import SearchPanel from '@/components/map/SearchPanel';
import { useRoute } from '@/hooks/useRoute';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { User, LogOut, LayoutDashboard } from 'lucide-react';

// Dynamic import for Map to disable SSR
const Map = dynamic(() => import('@/components/map/Map'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-100 animate-pulse flex items-center justify-center">Loading Maps...</div>
});

export default function Home() {
  const routeState = useRoute();
  const { data: session } = useSession();

  return (
    <main className="relative w-full h-screen overflow-hidden flex flex-col">
      <header className="absolute top-3 right-3 z-[1000] flex max-w-[calc(100%-1.5rem)] flex-wrap justify-end gap-2 rounded-lg bg-white/85 p-2 shadow-lg backdrop-blur-sm dark:bg-slate-900/85 sm:top-4 sm:right-4">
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
