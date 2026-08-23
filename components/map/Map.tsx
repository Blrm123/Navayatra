'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix icons without webpack config
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    tooltipAnchor: [16, -28],
    shadowSize: [41, 41]
});

interface RouteData {
    coordinates: [number, number][]; // [lat, lng]
    distance: number;
    duration: number;
}

interface MapProps {
    source?: [number, number];
    destination?: [number, number];
    routes?: RouteData[]; // Array of routes
    selectedRouteIndex?: number;
}

export default function Map({ source, destination, routes = [], selectedRouteIndex = 0 }: MapProps) {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<L.Map | null>(null);
    const routeLayerRef = useRef<L.LayerGroup | null>(null); // Use LayerGroup for multiple lines
    const markersRef = useRef<L.Marker[]>([]);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        // Initialize map
        if (!mapContainerRef.current) return;
        if (mapRef.current) return;

        const map = L.map(mapContainerRef.current).setView([51.505, -0.09], 13);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);

        mapRef.current = map;
        routeLayerRef.current = L.layerGroup().addTo(map);

        // Locate user
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const { latitude, longitude } = pos.coords;
                    // Only pan if no request is active
                    if (!source && !destination && routes.length === 0 && mapRef.current) {
                        mapRef.current.setView([latitude, longitude], 13);
                    }
                    // Add user marker
                    if (mapRef.current) {
                        L.circleMarker([latitude, longitude], {
                            radius: 8,
                            fillColor: "var(--location-current)",
                            color: "#fff",
                            weight: 1,
                            opacity: 1,
                            fillOpacity: 0.8
                        }).addTo(mapRef.current).bindPopup("You are here");
                    }
                },
                (err) => console.error(err)
            );
        }

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    // Handle prop updates
    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;

        // Clear old layers
        if (routeLayerRef.current) {
            routeLayerRef.current.clearLayers();
        }
        markersRef.current.forEach(m => m.remove());
        markersRef.current = [];

        // Add markers
        if (source) {
            const marker = L.marker(source, { icon: DefaultIcon }).addTo(map).bindPopup('Start Location');
            markersRef.current.push(marker);
        }

        if (destination) {
            const marker = L.marker(destination, { icon: DefaultIcon }).addTo(map).bindPopup('Destination');
            markersRef.current.push(marker);
        }

        // Add routes
        if (routes && routes.length > 0 && routeLayerRef.current) {
            // 1. Render Alternative Routes (Using semantic color)
            routes.forEach((route, idx) => {
                if (idx !== selectedRouteIndex) {
                    L.polyline(route.coordinates, {
                        color: 'var(--route-alternative)',
                        weight: 5,
                        opacity: 0.5,
                        dashArray: '10, 10' // Dashed for alternatives
                    }).addTo(routeLayerRef.current!);
                }
            });

            // 2. Render Selected Route (Primary blue) on top
            const selectedRoute = routes[selectedRouteIndex];
            if (selectedRoute) {
                const polyline = L.polyline(selectedRoute.coordinates, {
                    color: 'var(--route-selected)',
                    weight: 6,
                    opacity: 0.9
                }).addTo(routeLayerRef.current);

                map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
            }

        } else if (source && destination) {
            const bounds = L.latLngBounds([source, destination]);
            map.fitBounds(bounds, { padding: [50, 50] });
        } else if (source) {
            map.setView(source, 13);
        }

    }, [source, destination, routes, selectedRouteIndex]);

    return <div ref={mapContainerRef} className="h-full w-full z-0" style={{ height: '100%', width: '100%' }} />;
}
