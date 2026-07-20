import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

// On-demand ISR refresh: pages cache for 24h (see revalidate exports in
// src/app/[locale]), this route busts the cache after content edits in the
// Keystone admin. Usage:
//   curl -X POST "https://<site>/api/revalidate?secret=<REVALIDATE_SECRET>"          # whole site
//   curl -X POST "https://<site>/api/revalidate?secret=...&path=/en/l/seed-0001"     # one page

export async function POST(request: NextRequest) {
    const secret =
        request.nextUrl.searchParams.get('secret') ??
        request.headers.get('authorization')?.replace('Bearer ', '');

    if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
        return NextResponse.json({ revalidated: false, error: 'Invalid secret' }, { status: 401 });
    }

    const path = request.nextUrl.searchParams.get('path');

    if (path) {
        revalidatePath(path);
    } else {
        revalidatePath('/', 'layout');
    }

    return NextResponse.json({ revalidated: true, path: path ?? '/(all)' });
}
