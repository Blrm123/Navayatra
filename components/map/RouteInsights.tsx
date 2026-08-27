'use client';

import { Clock3, Gauge, Route, Timer } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface RouteData {
    distance: number;
    duration: number;
}

interface RouteInsightsProps {
    routes: RouteData[];
    selectedRouteIndex: number;
}

function formatDuration(seconds: number) {
    const minutes = Math.max(1, Math.round(seconds / 60));
    if (minutes < 60) return `${minutes} min`;

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
}

export default function RouteInsights({ routes, selectedRouteIndex }: RouteInsightsProps) {
    const selectedRoute = routes[selectedRouteIndex];
    const [departureTime] = useState(() => new Date());

    if (!selectedRoute) return null;

    const quickestDuration = Math.min(...routes.map((route) => route.duration));
    const timeDifference = Math.max(0, selectedRoute.duration - quickestDuration);
    const arrival = new Date(departureTime.getTime() + selectedRoute.duration * 1000);

    return (
        <section className="border-t border-[var(--border)] pt-4" aria-label="Route insights">
            <div className="mb-3 flex items-center justify-between">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
                        Route insights
                    </p>
                    <p className="mt-1 text-sm font-semibold">Your selected route</p>
                </div>
                <Route className="h-5 w-5 text-[var(--route-selected)]" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="rounded-md bg-[var(--secondary)] p-3">
                    <div className="flex items-center gap-2 text-[var(--muted-foreground)]">
                        <Gauge className="h-4 w-4" aria-hidden="true" />
                        <span className="text-xs">Distance</span>
                    </div>
                    <p className="mt-1 text-lg font-bold">{(selectedRoute.distance / 1000).toFixed(1)} km</p>
                </div>
                <div className="rounded-md bg-[var(--secondary)] p-3">
                    <div className="flex items-center gap-2 text-[var(--muted-foreground)]">
                        <Clock3 className="h-4 w-4" aria-hidden="true" />
                        <span className="text-xs">Travel time</span>
                    </div>
                    <p className="mt-1 text-lg font-bold">{formatDuration(selectedRoute.duration)}</p>
                </div>
            </div>

            <div className="mt-2 flex items-center justify-between rounded-md border border-[var(--border)] px-3 py-2 text-xs">
                <span className="flex items-center gap-2 text-[var(--muted-foreground)]">
                    <Timer className="h-4 w-4" aria-hidden="true" />
                    Estimated arrival
                </span>
                <span className="font-semibold">
                    {arrival.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                </span>
            </div>

            {routes.length > 1 && (
                <p className={cn('mt-2 text-xs', timeDifference ? 'text-[var(--warning)]' : 'text-[var(--success)]')}>
                    {timeDifference
                        ? `${formatDuration(timeDifference)} slower than the quickest option`
                        : 'This is the quickest available option'}
                </p>
            )}
        </section>
    );
}