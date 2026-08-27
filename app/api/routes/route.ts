import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { SavedRoute } from '@/models/Route';
import mongoose from 'mongoose';

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { source, destination, distance, duration, geometry, customName } = body;

        await dbConnect();
        const newRoute = await SavedRoute.create({
            userId: session.user.id,
            source,
            destination,
            customName: customName || `${source} to ${destination}`,
            geometry,
        });

        return NextResponse.json(newRoute, { status: 201 });
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const routes = await SavedRoute.find({ userId: session.user.id }).sort({ createdAt: -1 });
        return NextResponse.json(routes);
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const routeId = new URL(req.url).searchParams.get('id');
    if (!routeId || !mongoose.isValidObjectId(routeId)) {
        return NextResponse.json({ message: 'Invalid route id' }, { status: 400 });
    }

    try {
        await dbConnect();
        const deletedRoute = await SavedRoute.findOneAndDelete({
            _id: routeId,
            userId: session.user.id,
        });

        if (!deletedRoute) {
            return NextResponse.json({ message: 'Route not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Route deleted' });
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
