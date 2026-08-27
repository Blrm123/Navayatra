'use client';

import { useState, useEffect } from 'react';
import { useRoute, LocationState } from '@/hooks/useRoute';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Navigation, MapPin, Clock, RotateCcw, Car, Footprints, Bike, Locate, ArrowUpDown } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { cn } from '@/lib/utils';
import RouteInsights from '@/components/map/RouteInsights';

interface SearchPanelProps {
    routeState: ReturnType<typeof useRoute>;
}

export default function SearchPanel({ routeState }: SearchPanelProps) {
    const {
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
    } = routeState;

    const { data: session } = useSession();
    const [activeInput, setActiveInput] = useState<'source' | 'destination' | null>(null);
    const [inputValue, setInputValue] = useState('');
    const [geoLoading, setGeoLoading] = useState(false);

    // Get current user location
    const handleUseCurrentLocation = () => {
        setGeoLoading(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    // Reverse geocode to get address
                    fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
                    )
                        .then((res) => res.json())
                        .then((data) => {
                            const location: LocationState = {
                                label: data.address?.city || data.address?.county || 'Current Location',
                                coordinates: [latitude, longitude],
                            };
                            setSource(location);
                            setSuggestions([]);
                            setActiveInput(null);
                            setInputValue('');
                            setGeoLoading(false);
                        })
                        .catch(() => {
                            // Fallback if reverse geocoding fails
                            const location: LocationState = {
                                label: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
                                coordinates: [latitude, longitude],
                            };
                            setSource(location);
                            setSuggestions([]);
                            setActiveInput(null);
                            setInputValue('');
                            setGeoLoading(false);
                        });
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    alert('Unable to get your current location. Please check permissions.');
                    setGeoLoading(false);
                }
            );
        } else {
            alert('Geolocation is not supported by your browser.');
            setGeoLoading(false);
        }
    };

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (inputValue && activeInput) {
                searchLocation(inputValue);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [inputValue, activeInput, searchLocation]);

    const handleSelect = (place: { address: { freeformAddress: string }; position: { lat: number; lon: number } }) => {
        const location: LocationState = {
            label: place.address.freeformAddress,
            coordinates: [place.position.lat, place.position.lon],
        };

        if (activeInput === 'source') {
            setSource(location);
        } else {
            setDestination(location);
        }

        setSuggestions([]);
        setActiveInput(null);
        setInputValue('');
    };

    const handleSaveRoute = async () => {
        const route = routes[selectedRouteIndex];
        if (!session || !route || !source || !destination) return;

        try {
            const res = await fetch('/api/routes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    source: source.label,
                    destination: destination.label,
                    distance: route.distance,
                    duration: route.duration,
                    geometry: JSON.stringify({ coordinates: route.coordinates }),
                    customName: `${source.label} to ${destination.label} (${mode})`
                }),
            });
            if (res.ok) {
                alert('Route saved!');
            }
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <Card className="absolute top-4 left-4 z-[1000] w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:hidden">
            <CardHeader className="pb-4">
                <CardTitle className="text-lg font-bold flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2"><Navigation className="h-5 w-5" style={{ color: 'var(--primary)' }} /> Plan Journey</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Inputs */}
                <div className="relative space-y-2">
                    <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" style={{ color: 'var(--location-start)' }} />
                        <Input
                            placeholder="Start Location"
                            value={activeInput === 'source' ? inputValue : source?.label || ''}
                            onChange={(e) => {
                                setActiveInput('source');
                                setInputValue(e.target.value);
                            }}
                            onFocus={() => {
                                setActiveInput('source');
                                setInputValue(source?.label || '');
                            }}
                            style={{
                                backgroundColor: 'var(--card)',
                                color: '#ffffff',
                                borderColor: 'var(--location-start)',
                                borderWidth: '2px'
                            }}
                            className="!text-white placeholder:!text-muted-foreground"
                        />
                        <button
                            onClick={handleUseCurrentLocation}
                            disabled={geoLoading}
                            className="p-2 rounded-md hover:bg-slate-100 transition-colors disabled:opacity-50"
                            title="Use current location"
                        >
                            <Locate className="h-4 w-4" style={{ color: geoLoading ? 'var(--muted-foreground)' : 'var(--primary)' }} />
                        </button>
                    </div>

                    <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" style={{ color: 'var(--location-end)' }} />
                        <Input
                            placeholder="Destination"
                            value={activeInput === 'destination' ? inputValue : destination?.label || ''}
                            onChange={(e) => {
                                setActiveInput('destination');
                                setInputValue(e.target.value);
                            }}
                            onFocus={() => {
                                setActiveInput('destination');
                                setInputValue(destination?.label || '');
                            }}
                            style={{
                                backgroundColor: 'var(--card)',
                                color: '#ffffff',
                                borderColor: 'var(--location-end)',
                                borderWidth: '2px'
                            }}
                            className="!text-white placeholder:!text-muted-foreground"
                        />
                    </div>

                    <div className="flex justify-center">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-full"
                            onClick={swapLocations}
                            disabled={!source || !destination}
                            aria-label="Swap start and destination"
                            title="Swap start and destination"
                        >
                            <ArrowUpDown className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Suggestions Dropdown */}
                    {suggestions.length > 0 && activeInput && (
                        <div
                            style={{
                                backgroundColor: 'var(--card)',
                                borderColor: 'var(--border)',
                                msOverflowStyle: 'none',
                                scrollbarWidth: 'none'
                            }}
                            className="w-full border rounded-md shadow-lg mt-2 max-h-60 overflow-y-auto z-50 [&::-webkit-scrollbar]:hidden"
                        >
                            {suggestions.map((place, idx) => (
                                <div
                                    key={idx}
                                    className="p-3 cursor-pointer text-sm transition-colors hover:bg-[var(--secondary)] border-b border-[var(--border)] last:border-b-0"
                                    onClick={() => handleSelect(place)}
                                >
                                    <div className="font-medium">{place.address.freeformAddress}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Mode Selector */}
                <div style={{ backgroundColor: 'var(--secondary)' }} className="flex justify-center gap-2 p-1 rounded-lg">
                    <Button
                        variant={mode === 'car' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setMode('car')}
                        className="flex-1"
                    >
                        <Car className="h-4 w-4 mr-2" /> Drive
                    </Button>
                    <Button
                        variant={mode === 'pedestrian' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setMode('pedestrian')}
                        className="flex-1"
                    >
                        <Footprints className="h-4 w-4 mr-2" /> Walk
                    </Button>
                    <Button
                        variant={mode === 'bicycle' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setMode('bicycle')}
                        className="flex-1"
                    >
                        <Bike className="h-4 w-4 mr-2" /> Bike
                    </Button>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                    <Button
                        className="flex-1"
                        onClick={calculateRoute}
                        disabled={!source || !destination || loading}
                    >
                        {loading ? 'Routing...' : 'Get Directions'}
                    </Button>
                    <Button variant="outline" size="icon" onClick={resetRoute}>
                        <RotateCcw className="h-4 w-4" />
                    </Button>
                </div>

                {error && <p className="text-sm" style={{ color: 'var(--destructive)' }}>{error}</p>}

                {/* Route Results */}
                {routes.length > 0 && (
                    <div className="mt-4 space-y-2">
                        <div className="text-sm font-semibold" style={{ color: 'var(--muted-foreground)' }}>Found {routes.length} route(s)</div>
                        {routes.map((route, idx) => (
                            <div
                                key={idx}
                                onClick={() => setSelectedRouteIndex(idx)}
                                className={cn(
                                    "p-3 rounded-lg border cursor-pointer transition-all",
                                    selectedRouteIndex === idx ? "ring-1" : ""
                                )}
                                style={selectedRouteIndex === idx ? {
                                    borderColor: 'var(--route-selected)',
                                    backgroundColor: 'var(--primary)',
                                    opacity: 0.08,
                                    boxShadow: '0 0 0 1px var(--route-selected)'
                                } : {
                                    borderColor: 'var(--border)',
                                    backgroundColor: 'transparent'
                                }}
                            >
                                <div className="flex justify-between items-center text-sm font-medium">
                                    <span className="flex items-center gap-1">
                                        <Navigation className="h-4 w-4" />
                                        {(route.distance / 1000).toFixed(1)} km
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="h-4 w-4" />
                                        {Math.round(route.duration / 60)} min
                                    </span>
                                </div>
                            </div>
                        ))}

                        <RouteInsights routes={routes} selectedRouteIndex={selectedRouteIndex} />

                        {session && (
                            <Button variant="secondary" className="w-full text-xs mt-2" onClick={handleSaveRoute}>
                                Save Selected Route
                            </Button>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
