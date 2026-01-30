const ORS_API_KEY = process.env.NEXT_PUBLIC_ORS_API_KEY || '5b3ce3597851110001cf62481680010d2d4a40b58f70e5ad9560a6b4'; // Fallback for demo
const BASE_URL = 'https://api.openrouteservice.org';

export interface RouteResponse {
    features: {
        geometry: {
            coordinates: [number, number][];
        };
        properties: {
            summary: {
                distance: number;
                duration: number;
            };
            segments: {
                steps: {
                    instruction: string;
                    distance: number;
                    duration: number;
                }[];
            }[];
        };
    }[];
}

export interface GeocodeResponse {
    features: {
        geometry: {
            coordinates: [number, number];
        };
        properties: {
            label: string;
            name: string;
        };
    }[];
}

export const searchPlace = async (query: string): Promise<GeocodeResponse> => {
    const res = await fetch(`${BASE_URL}/geocode/search?api_key=${ORS_API_KEY}&text=${encodeURIComponent(query)}&size=5`);
    if (!res.ok) throw new Error('Failed to fetch places');
    return res.json();
};

export const getDirections = async (
    start: [number, number],
    end: [number, number],
    profile: 'driving-car' | 'cycling-regular' | 'foot-walking' = 'driving-car'
): Promise<RouteResponse> => {
    const res = await fetch(`${BASE_URL}/v2/directions/${profile}?api_key=${ORS_API_KEY}&start=${start[1]},${start[0]}&end=${end[1]},${end[0]}`);
    if (!res.ok) throw new Error('Failed to fetch directions');
    return res.json();
};
