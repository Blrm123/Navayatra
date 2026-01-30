import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { SavedRoute } from '@/models/Route';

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
