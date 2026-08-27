'use client';

import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { MapPin, Calendar, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type SavedRoute = {
    _id: string;
    customName: string;
    source: string;
    destination: string;
    createdAt: string;
};

export default function DashboardPage() {
    const [routes, setRoutes] = useState<SavedRoute[]>([]);
    const [loading, setLoading] = useState(true);
    const [deletingRouteId, setDeletingRouteId] = useState<string | null>(null);

    const handleDeleteRoute = async (route: SavedRoute) => {
        if (!window.confirm(`Delete "${route.customName}"?`)) return;

        setDeletingRouteId(route._id);
        try {
            const response = await fetch(`/api/routes?id=${encodeURIComponent(route._id)}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to delete route');
            }

            setRoutes((currentRoutes) => currentRoutes.filter((currentRoute) => currentRoute._id !== route._id));
        } catch (error) {
            console.error(error);
            window.alert('Unable to delete this route. Please try again.');
        } finally {
            setDeletingRouteId(null);
        }
    };

    useEffect(() => {
        fetch('/api/routes')
            .then((res) => res.json())
            .then((data) => {
                setRoutes(data);
                setLoading(false);
            });
    }, []);

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6 text-foreground">Your Saved Routes</h2>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <Card key={i} className="animate-pulse h-40 bg-muted" />
                    ))}
                </div>
            ) : routes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {routes.map((route) => (
                        <Card key={route._id} className="border-2 hover:border-primary/50 transition-colors">
                            <CardHeader>
                                <CardTitle className="truncate text-foreground">{route.customName}</CardTitle>
                                <CardDescription className="flex flex-col gap-2 mt-2">
                                    <span className="flex items-center gap-2 text-sm">
                                        <MapPin className="h-4 w-4" style={{ color: 'var(--location-start)' }} /> {route.source}
                                    </span>
                                    <span className="flex items-center gap-2 text-sm">
                                        <MapPin className="h-4 w-4" style={{ color: 'var(--location-end)' }} /> {route.destination}
                                    </span>
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex justify-between items-center text-sm text-muted-foreground mt-2">
                                    <div className="flex items-center gap-2 font-medium">
                                        <Calendar className="h-4 w-4" />
                                        {new Date(route.createdAt).toLocaleDateString()}
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                        onClick={() => handleDeleteRoute(route)}
                                        disabled={deletingRouteId === route._id}
                                        aria-label={`Delete ${route.customName}`}
                                        title="Delete saved route"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <p className="text-muted-foreground text-lg">No saved routes yet.</p>
            )}
        </div>
    );
}
