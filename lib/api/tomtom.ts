const API_KEY = process.env.NEXT_PUBLIC_TOMTOM_API_KEY || 'YzDIWW2QbGX0rWAYWw9coMnmhk79MFCP';
const BASE_URL_SEARCH = 'https://api.tomtom.com/search/2';
const BASE_URL_ROUTING = 'https://api.tomtom.com/routing/1';

export interface TomTomRouteResponse {
    routes: {
        summary: {
            lengthInMeters: number;
            travelTimeInSeconds: number;
            arrivalTime: string;
        };
        legs: {
            points: {
                latitude: number;
                longitude: number;
            }[];
        }[];
        sections: {
            startPointIndex: number;
            endPointIndex: number;
            sectionType: string;
            travelMode: string;
        }[];
    }[];
}

export interface TomTomGeocodeResponse {
    results: {
        position: {
            lat: number;
            lon: number;
        };
        address: {
            freeformAddress: string;
            countryCode: string;
        };
        score: number;
    }[];
}

export const searchPlace = async (query: string): Promise<TomTomGeocodeResponse> => {
    const res = await fetch(`${BASE_URL_SEARCH}/search/${encodeURIComponent(query)}.json?key=${API_KEY}&limit=5`);
    if (!res.ok) throw new Error('Failed to fetch places');
    return res.json();
};

export const getDirections = async (
    start: [number, number],
    end: [number, number],
    mode: 'car' | 'pedestrian' | 'bicycle' = 'car'
): Promise<TomTomRouteResponse> => {
    // TomTom format: lat,lon:lat,lon
    const locations = `${start[0]},${start[1]}:${end[0]},${end[1]}`;
    const res = await fetch(
        `${BASE_URL_ROUTING}/calculateRoute/${locations}/json?key=${API_KEY}&maxAlternatives=2&travelMode=${mode}&traffic=true`
    );
    if (!res.ok) throw new Error('Failed to fetch directions');
    return res.json();
};
