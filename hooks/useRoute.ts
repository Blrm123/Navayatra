import { useState } from 'react';
import { getDirections, searchPlace, TomTomGeocodeResponse } from '@/lib/api/tomtom';

export interface LocationState {
    label: string;
    coordinates: [number, number]; // [lat, lon]
}

export interface RouteData {
    coordinates: [number, number][]; // [lat, lng] for Leaflet
    distance: number;
    duration: number;
    type: string; // 'fastest' | 'shortest' etc (TomTom just gives alternatives)
}

export function useRoute() {
    const [source, setSource] = useState<LocationState | null>(null);
    const [destination, setDestination] = useState<LocationState | null>(null);
    const [routes, setRoutes] = useState<RouteData[]>([]);
    const [selectedRouteIndex, setSelectedRouteIndex] = useState(0);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [suggestions, setSuggestions] = useState<TomTomGeocodeResponse['results']>([]);
    const [mode, setMode] = useState<'car' | 'pedestrian' | 'bicycle'>('car');

    const searchLocation = async (query: string) => {
        if (query.length < 3) return;
        try {
            const res = await searchPlace(query);
            setSuggestions(res.results);
        } catch (err) {
            console.error(err);
        }
    };

    const calculateRoute = async () => {
        if (!source || !destination) return;
        setLoading(true);
        setError('');
        setRoutes([]);

        try {
            const res = await getDirections(source.coordinates, destination.coordinates, mode);

            const parsedRoutes: RouteData[] = res.routes.map((r) => ({
                coordinates: r.legs.flatMap(leg => leg.points.map(p => [p.latitude, p.longitude] as [number, number])),
                distance: r.summary.lengthInMeters,
                duration: r.summary.travelTimeInSeconds,
                type: 'Route', // TomTom doesn't explicitly label "fastest" vs "eco" in standard response easily without specific flags
            }));

            setRoutes(parsedRoutes);
            setSelectedRouteIndex(0); // Select first by default

            if (parsedRoutes.length === 0) {
                setError('No route found');
            }
        } catch (err) {
            console.error(err);
            setError('Failed to calculate route');
        } finally {
            setLoading(false);
        }
    };

    const resetRoute = () => {
        setRoutes([]);
        setSource(null);
        setDestination(null);
    };

    const swapLocations = () => {
        setSource(destination);
        setDestination(source);
        setRoutes([]);
        setSelectedRouteIndex(0);
        setError('');
    };

    return {
        source,
        setSource,
        destination,
        setDestination,
        routes,
        selectedRouteIndex,
        setSelectedRouteIndex,
        loading,
        error,
        suggestions,
        searchLocation,
        setSuggestions,
        calculateRoute,
        resetRoute,
        swapLocations,
        mode,
        setMode
    };
}
