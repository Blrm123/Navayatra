'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { LayoutDashboard, Map, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { signOut } from 'next-auth/react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    if (status === 'loading') {
        return <div className="flex items-center justify-center h-screen">Loading...</div>;
    }

    return (
        <div className="flex h-screen bg-background">
            <aside className="w-64 bg-card shadow-lg flex flex-col border-r-2 border-border">
                <div className="p-6 border-b border-border">
                    <h1 className="text-2xl font-bold text-primary">NavGo</h1>
                </div>
                <nav className="flex-1 px-4 py-4 space-y-2">
                    <Link href="/dashboard" className="flex items-center gap-3 p-3 text-foreground hover:bg-accent hover:text-accent-foreground rounded-md font-medium transition-colors">
                        <LayoutDashboard className="h-5 w-5" /> Dashboard
                    </Link>
                    <Link href="/" className="flex items-center gap-3 p-3 text-foreground hover:bg-accent hover:text-accent-foreground rounded-md font-medium transition-colors">
                        <Map className="h-5 w-5" /> Map View
                    </Link>
                    <Link href="/dashboard/settings" className="flex items-center gap-3 p-3 text-foreground hover:bg-accent hover:text-accent-foreground rounded-md font-medium transition-colors">
                        <Settings className="h-5 w-5" /> Settings
                    </Link>
                </nav>
                <div className="p-4 border-t-2 border-border">
                    <div className="flex items-center gap-3 mb-4 p-2">
                        {session?.user?.image && <img src={session.user.image} alt="User" className="w-10 h-10 rounded-full border-2 border-primary" />}
                        <div>
                            <p className="text-sm font-semibold text-foreground">{session?.user?.name}</p>
                            <p className="text-xs text-muted-foreground">{session?.user?.email}</p>
                        </div>
                    </div>
                    <Button variant="outline" className="w-full justify-start" onClick={() => signOut()}>
                        <LogOut className="mr-2 h-4 w-4" /> Logout
                    </Button>
                </div>
            </aside>
            <main className="flex-1 p-8 overflow-y-auto bg-background">
                {children}
            </main>
        </div>
    );
}
