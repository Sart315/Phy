import { NextResponse } from 'next/server';
import { getStore } from '@netlify/blobs';

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

interface StoredSubmission {
  id: string;
  contactInfo: string;
  comments: string;
  draft: Record<string, unknown> | null;
  createdAt: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const store = getStore('submissions');

    const record: StoredSubmission = {
      id: crypto.randomUUID(),
      contactInfo: String(body.contactInfo ?? ''),
      comments: String(body.comments ?? ''),
      draft: body.draft ?? null,
      createdAt: new Date().toISOString(),
    };

    await store.setJSON(record.id, record);
    return NextResponse.json({ ok: true, id: record.id });
  } catch (error) {
    console.error('Failed to save submission:', error);
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const providedPassword = request.headers.get('x-admin-password');

  if (!providedPassword || providedPassword !== adminPassword) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  }

  try {
    const store = getStore('submissions');
    const { blobs } = await store.list();
    const cutoff = Date.now() - THIRTY_DAYS_MS;

    const items = await Promise.all(
      blobs.map((b) => store.get(b.key, { type: 'json' }) as Promise<StoredSubmission | null>)
    );

    const recent = items
      .filter((item): item is StoredSubmission => {
        if (!item?.createdAt) return false;
        return new Date(item.createdAt).getTime() >= cutoff;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ submissions: recent });
  } catch (error) {
    console.error('Failed to load submissions:', error);
    return NextResponse.json({ error: 'Failed to load' }, { status: 500 });
  }
}
