import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { HOMEOWNERSHIP_FAQ_KEY, parseHomeownershipFaq } from '@/lib/homeownershipFaq';
import { db } from '@/lib/db';
import { verifyJWT } from '@/lib/jwt';

async function checkAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get('edifice_session')?.value;
  return token ? verifyJWT(token) : null;
}

// GET: Retrieve all settings (public)
export async function GET() {
  try {
    const settings = await db.setting.findMany();
    // Convert array to key-value object
    const settingsObj = settings.reduce((acc: any, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});

    return NextResponse.json({ success: true, data: settingsObj });
  } catch (error) {
    console.error('Fetch settings error:', error);
    return NextResponse.json(
      { detail: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST: Update settings in bulk (admin)
export async function POST(request: Request) {
  try {
    const admin = await checkAuth();
    if (!admin) {
      return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json(); // key-value pairs
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ detail: 'Invalid settings payload' }, { status: 400 });
    }
    if (Object.hasOwn(body, HOMEOWNERSHIP_FAQ_KEY)) {
      if (!['super_admin', 'admin', 'ceo', 'manager', 'marketing'].includes(admin.role)) {
        return NextResponse.json({ detail: 'You do not have permission to edit the FAQ' }, { status: 403 });
      }
      const faq = parseHomeownershipFaq(body[HOMEOWNERSHIP_FAQ_KEY]);
      if (!faq) {
        return NextResponse.json({ detail: 'Complete all FAQ fields before saving' }, { status: 400 });
      }
      body[HOMEOWNERSHIP_FAQ_KEY] = JSON.stringify(faq);
    }

    const updates = Object.entries(body).map(([key, value]) => {
      return db.setting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      });
    });

    await db.$transaction(updates);

    return NextResponse.json({ success: true, message: 'Settings updated successfully' });
  } catch (error) {
    console.error('Settings update error:', error);
    return NextResponse.json(
      { detail: 'Internal server error' },
      { status: 500 }
    );
  }
}
