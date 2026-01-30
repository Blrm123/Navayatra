import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { SavedRoute } from '@/models/Route';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
    }

    try {
        await dbConnect();

        const userCount = await User.countDocuments();
        const routeCount = await SavedRoute.countDocuments();

        return NextResponse.json({
            users: userCount,
            totalSavedRoutes: routeCount,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
