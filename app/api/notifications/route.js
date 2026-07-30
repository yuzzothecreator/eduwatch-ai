import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import {
  getUnreadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/lib/notifications';
import { query } from '@/lib/database';

export async function GET(request) {
  const auth = requireAuth(request);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const unreadOnly = searchParams.get('unread') === 'true';
  const limit = parseInt(searchParams.get('limit') || '30', 10);

  let notifications = query(
    'notifications',
    (n) => n.user_id === auth.user.id
  ).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  if (unreadOnly) {
    notifications = notifications.filter((n) => !n.is_read);
  }

  const unread = getUnreadNotifications(auth.user.id, 100).filter(
    (n) => !n.is_read
  ).length;

  return NextResponse.json({
    notifications: notifications.slice(0, limit),
    unread,
  });
}

export async function PUT(request) {
  const auth = requireAuth(request);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();

    if (body.all) {
      const count = markAllNotificationsRead(auth.user.id);
      return NextResponse.json({ success: true, marked: count });
    }

    if (body.id) {
      const updated = markNotificationRead(body.id, auth.user.id);
      if (!updated) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, notification: updated });
    }

    return NextResponse.json({ error: 'id or all required' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
