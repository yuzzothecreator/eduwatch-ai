import { NextResponse } from 'next/server';
import { findOne, query, insert, update } from '@/lib/database';
import { requireAuth } from '@/lib/auth';
import { runPipeline } from '@/lib/agents/agent-pipeline';

export async function POST(request, { params }) {
  const auth = requireAuth(request, ['teacher', 'hod']);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const { id } = await params;
    const body = await request.json();
    const now = new Date();
    const todayDate = now.toISOString().split('T')[0];

    if (body.latitude == null || body.longitude == null) {
      return NextResponse.json(
        {
          error:
            'GPS location is required for check-in. Enable location access and try again.',
        },
        { status: 400 }
      );
    }

    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return NextResponse.json({ error: 'Invalid GPS coordinates' }, { status: 400 });
    }

    // Get the session
    const session = findOne('sessions', { id: parseInt(id) });
    if (!session || session.teacher_id !== auth.user.id) {
      return NextResponse.json({ error: 'Session not found or not authorized' }, { status: 404 });
    }

    const venue = session.venue_id ? findOne('venues', { id: session.venue_id }) : null;

    // Parse scheduled start time  
    const [schH, schM] = session.scheduled_start.split(':').map(Number);
    const scheduledMinutes = schH * 60 + schM;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const delayMinutes = currentMinutes - scheduledMinutes;

    let status = 'on_time';
    if (delayMinutes > 15) status = 'missed';
    else if (delayMinutes > 5) status = 'late';

    const teacherLocation = {
      latitude,
      longitude,
      wifiSSID: body.wifiSSID || null,
    };

    // Calculate distance from venue
    let distance = null;
    let venueVerified = false;
    if (venue) {
      distance = haversineDistance(
        teacherLocation.latitude, teacherLocation.longitude,
        venue.latitude, venue.longitude
      );
      venueVerified = distance <= (venue.radius_meters || 50);
    }

    // Check for existing log today
    let sessionLog = query('session_logs', l => l.session_id === parseInt(id) && l.date === todayDate)[0];

    if (sessionLog) {
      update('session_logs', sessionLog.id, {
        actual_start: now.toISOString(),
        status,
        teacher_latitude: teacherLocation.latitude,
        teacher_longitude: teacherLocation.longitude,
        venue_verified: venueVerified,
        distance_from_venue: distance ? Math.round(distance) : null,
      });
      sessionLog.actual_start = now.toISOString();
      sessionLog.status = status;
    } else {
      sessionLog = insert('session_logs', {
        session_id: parseInt(id),
        date: todayDate,
        actual_start: now.toISOString(),
        actual_end: null,
        status,
        teacher_latitude: teacherLocation.latitude,
        teacher_longitude: teacherLocation.longitude,
        venue_verified: venueVerified,
        distance_from_venue: distance ? Math.round(distance) : null,
        notes: null,
      });
    }

    // Run AI agent pipeline
    const fullSession = { ...session, teacher_id: auth.user.id };
    const pipelineResult = await runPipeline(fullSession, sessionLog, teacherLocation);

    return NextResponse.json({
      success: true,
      checkin: {
        status,
        time: now.toISOString(),
        venueVerified,
        distance: distance ? Math.round(distance) : null,
        delayMinutes: Math.max(0, delayMinutes),
      },
      agentResult: {
        decision: pipelineResult.finalDecision,
        alertsCreated: pipelineResult.alertsCreated.length,
      },
    });
  } catch (error) {
    console.error('Checkin error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
