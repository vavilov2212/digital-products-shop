import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { syncProductsWithSupplier } from '@/app/actions';

// Admin-triggered supplier catalog sync (moved off the render path — see
// POST_MORTEM tech-debt #9). With a valid SUPPLIER_SECRET_KEY this replaces
// the local catalog with the supplier's (including deleting absent products).
// Usage:
//   curl -X POST -H "Authorization: Bearer <REVALIDATE_SECRET>" https://<site>/api/sync-supplier

export const maxDuration = 60; // Vercel Hobby ceiling

export async function POST(request: NextRequest) {
    const secret =
        request.nextUrl.searchParams.get('secret') ??
        request.headers.get('authorization')?.replace('Bearer ', '');

    if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
        return NextResponse.json({ synced: false, error: 'Invalid secret' }, { status: 401 });
    }

    try {
        await syncProductsWithSupplier();
        revalidatePath('/', 'layout');
        return NextResponse.json({ synced: true });
    } catch (error) {
        console.error('Supplier sync failed:', (error as Error).message);
        return NextResponse.json({ synced: false, error: (error as Error).message }, { status: 502 });
    }
}
