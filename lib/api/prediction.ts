/**
 * Mock Service for ML Travel Time Prediction.
 * In a real scenario, this would call a Python/FastAPI microservice.
 */

export interface PredictionInput {
    distance: number;
    timeOfDay: string;
    dayOfWeek: string;
    weather?: string;
}

export const predictTravelTime = async (input: PredictionInput): Promise<number> => {
    // Simulate API call latency
    await new Promise(resolve => setTimeout(resolve, 500));

    // Mock Logic: Add random variance to base duration based on implicit traffic
    // This is where you'd call fetch('https://ml-service.internal/predict', ...)

    const baseSpeedPerKm = 1.5; // mins per km
    const estimated = input.distance * baseSpeedPerKm;

    // Random traffic factor between 1.0 and 1.3
    const trafficFactor = 1 + Math.random() * 0.3;

    return Math.round(estimated * trafficFactor);
};
