import mongoose, { Schema, Model } from 'mongoose';

export interface IRouteHistory {
    userId: mongoose.Types.ObjectId;
    source: string;
    destination: string;
    distance: number;
    duration: number;
    predictedTime?: number;
    geometry: string; // Store polyline string
    createdAt: Date;
}

const RouteHistorySchema = new Schema<IRouteHistory>({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    source: { type: String, required: true },
    destination: { type: String, required: true },
    distance: { type: Number, required: true },
    duration: { type: Number, required: true },
    predictedTime: { type: Number },
    geometry: { type: String },
    createdAt: { type: Date, default: Date.now },
});

export const RouteHistory: Model<IRouteHistory> = mongoose.models.RouteHistory || mongoose.model<IRouteHistory>('RouteHistory', RouteHistorySchema);

export interface ISavedRoute {
    userId: mongoose.Types.ObjectId;
    routeId?: mongoose.Types.ObjectId; // Optional link to history
    source: string;
    destination: string;
    customName: string;
    geometry: string;
    createdAt: Date;
}

const SavedRouteSchema = new Schema<ISavedRoute>({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    routeId: { type: Schema.Types.ObjectId, ref: 'RouteHistory' },
    source: { type: String, required: true },
    destination: { type: String, required: true },
    geometry: { type: String },
    customName: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});

export const SavedRoute: Model<ISavedRoute> = mongoose.models.SavedRoute || mongoose.model<ISavedRoute>('SavedRoute', SavedRouteSchema);
