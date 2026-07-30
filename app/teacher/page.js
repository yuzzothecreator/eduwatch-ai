'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconGraduationCap,
  IconCalendar,
  IconHistory,
  IconBell,
  IconChart,
  IconLogout,
  IconBook,
  IconTarget,
  IconCheckCircle,
  IconCheck,
  IconPin,
  IconAlertTriangle,
  IconTrendUp,
  IconActivity,
  IconX,
  IconStar,
  IconClock,
  IconSiren
} from '@/components/icons';
import ThemeToggle from '@/components/theme-toggle';

export default function TeacherDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [checkingIn, setCheckingIn] = useState(null);
  const [checkinResult, setCheckinResult] = useState(null);
  const [activeTab, setActiveTab] = useState('schedule');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = useCallback(async () => {
    try {
      // Keep monitor running even from teacher portal
      fetch('/api/monitor/scan', { method: 'POST' }).catch(() => {});

      const [meRes, teacherRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/teacher'),
      ]);

      if (!meRes.ok) { router.push('/'); return; }
      const meData = await meRes.json();
      if (meData.user.role !== 'teacher') { router.push('/dashboard'); return; }

      setUser(meData.user);
      setData(await teacherRes.json());
      setLoading(false);
    } catch {
      router.push('/');
    }
  }, [router]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  const handleCheckin = async (sessionId) => {
    setCheckingIn(sessionId);
    setCheckinResult(null);

    try {
      if (!navigator.geolocation) {
        setCheckinResult({
          sessionId,
          error: 'GPS is not supported on this device. Check-in requires a real location.',
        });
        return;
      }

      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        });
      });

      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      const res = await fetch(`/api/sessions/${sessionId}/checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude, longitude }),
      });

      const result = await res.json();
      if (!res.ok) {
        setCheckinResult({ sessionId, error: result.error || 'Check-in failed' });
        return;
      }
      setCheckinResult({ sessionId, ...result });
      fetchData();
    } catch (err) {
      const geoDenied =
        err?.code === 1 ||
        /denied|permission/i.test(err?.message || '');
      setCheckinResult({
        sessionId,
        error: geoDenied
          ? 'Location permission denied. Allow GPS access to check in.'
          : err.message || 'Could not get GPS location',
      });
    } finally {
      setCheckingIn(null);
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="loading-spinner" style={{ width: 40, height: 40 }}></div>
        <span>Loading your dashboard...</span>
      </div>
    );
  }

  const perf = data?.performance || {};
  const score = perf.punctualityScore || 0;
  const circumference = 2 * Math.PI * 65;
  const offset = circumference - (score / 100) * circumference;
  const scoreColor = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#f43f5e';

  // Determine current/next session
  const now = currentTime;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon"><IconGraduationCap size={24} /></div>
          <div className="sidebar-brand-text">
            <h1>EduWatch AI</h1>
            <span>Teacher Portal</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-title">Menu</div>
          <a className={`sidebar-link ${activeTab === 'schedule' ? 'active' : ''}`} onClick={() => setActiveTab('schedule')}>
            <span className="sidebar-link-icon"><IconCalendar size={18} /></span> Today&apos;s Schedule
          </a>
          <a className={`sidebar-link ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
            <span className="sidebar-link-icon"><IconHistory size={18} /></span> Session History
          </a>
          <a className={`sidebar-link ${activeTab === 'alerts' ? 'active' : ''}`} onClick={() => setActiveTab('alerts')}>
            <span className="sidebar-link-icon"><IconBell size={18} /></span> My Alerts
            {(data?.myAlerts || []).filter(a => !a.is_resolved).length > 0 && (
              <span className="sidebar-link-badge">
                {(data?.myAlerts || []).filter(a => !a.is_resolved).length}
              </span>
            )}
          </a>
          <a className={`sidebar-link ${activeTab === 'performance' ? 'active' : ''}`} onClick={() => setActiveTab('performance')}>
            <span className="sidebar-link-icon"><IconChart size={18} /></span> Performance
          </a>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{user?.full_name?.charAt(0)}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.full_name}</div>
              <div className="sidebar-user-role">{user?.department}</div>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm btn-full" onClick={handleLogout} style={{ marginTop: '8px' }}>
            <IconLogout size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div>
            <div className="header-title">Welcome, {user?.full_name?.split(' ').slice(-1)[0]}</div>
            <div className="header-subtitle">{user?.department} — UDSM CoICT</div>
          </div>
        </div>
        <div className="header-right">
          <div className="header-live-indicator">
            <span className="header-live-dot"></span>
            LIVE
          </div>
          <div className="header-time">
            {currentTime.toLocaleTimeString('en-US', { hour12: false })}
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* Schedule Tab */}
        {activeTab === 'schedule' && (
          <>
            {/* Quick Stats */}
            <div className="stats-grid">
              <div className="glass-card stat-card stat-primary">
                <div className="stat-card-header">
                  <span className="stat-card-label">Sessions Today</span>
                  <div className="stat-card-icon"><IconBook size={24} /></div>
                </div>
                <div className="stat-card-value">{data?.todaySessions?.length || 0}</div>
                <div className="stat-card-trend up">
                  <IconCalendar size={14} style={{ marginRight: '4px' }} />
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                </div>
              </div>

              <div className="glass-card stat-card stat-success">
                <div className="stat-card-header">
                  <span className="stat-card-label">Punctuality Score</span>
                  <div className="stat-card-icon"><IconTarget size={24} /></div>
                </div>
                <div className="stat-card-value" style={{ color: scoreColor }}>{score}%</div>
                <div className="stat-card-trend up">Last 30 days</div>
              </div>

              <div className="glass-card stat-card stat-warning">
                <div className="stat-card-header">
                  <span className="stat-card-label">Total Sessions</span>
                  <div className="stat-card-icon"><IconChart size={24} /></div>
                </div>
                <div className="stat-card-value">{perf.total || 0}</div>
                <div className="stat-card-trend">
                  <IconCheck size={12} color="var(--accent-emerald)" /> {perf.on_time || 0} on time • <IconAlertTriangle size={12} color="var(--accent-gold)" /> {perf.late || 0} late
                </div>
              </div>

              <div className="glass-card stat-card stat-danger">
                <div className="stat-card-header">
                  <span className="stat-card-label">Alerts</span>
                  <div className="stat-card-icon"><IconBell size={24} /></div>
                </div>
                <div className="stat-card-value">{(data?.myAlerts || []).filter(a => !a.is_resolved).length}</div>
                <div className="stat-card-trend">Unresolved</div>
              </div>
            </div>

            {/* Today's Schedule */}
            <div className="dashboard-grid">
              <div className="glass-card" style={{ gridColumn: '1 / -1' }}>
                <div className="card-header">
                  <span className="card-title"><IconCalendar size={18} /> Today&apos;s Sessions</span>
                  <span className="card-badge">
                    {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
                  </span>
                </div>
                <div className="card-body">
                  <div className="schedule-timeline">
                    {(data?.todaySessions || []).map((session, i) => {
                      const [sh, sm] = session.scheduled_start.split(':').map(Number);
                      const [eh, em] = session.scheduled_end.split(':').map(Number);
                      const startMin = sh * 60 + sm;
                      const endMin = eh * 60 + em;
                      const isCurrent = currentMinutes >= startMin && currentMinutes < endMin;
                      const isPast = currentMinutes >= endMin;
                      const isCheckedIn = session.log_status && session.log_status !== 'missed';

                      return (
                        <div className={`schedule-item ${isCurrent ? 'current' : ''}`} key={i}>
                          <div className="schedule-time">
                            {session.scheduled_start} - {session.scheduled_end}
                          </div>
                          <div className="schedule-details" style={{ flex: 1 }}>
                            <div className="schedule-course">{session.course_code} — {session.course_name}</div>
                            <div className="schedule-venue">
                              <IconPin size={12} /> {session.venue_name} • {session.building}
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {isCheckedIn ? (
                              <span className={`status-badge ${session.log_status}`}>
                                <span className="status-dot"></span>
                                {session.log_status.replace('_', ' ')}
                              </span>
                            ) : isPast ? (
                              <span className="status-badge missed">
                                <span className="status-dot"></span>
                                missed
                              </span>
                            ) : (
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => handleCheckin(session.id)}
                                disabled={checkingIn === session.id}
                              >
                                {checkingIn === session.id ? (
                                  <><span className="loading-spinner" style={{ width: 14, height: 14 }}></span> Checking in...</>
                                ) : (
                                  <><IconPin size={14} /> Check In</>
                                )}
                              </button>
                            )}

                            {session.venue_verified ? (
                              <IconCheckCircle size={18} color="var(--accent-emerald)" title="Venue Verified" />
                            ) : session.log_status && session.log_status !== 'missed' ? (
                              <IconAlertTriangle size={18} color="var(--accent-gold)" title="Venue Not Verified" />
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                    {(!data?.todaySessions || data.todaySessions.length === 0) && (
                      <div className="empty-state">
                        <div className="empty-state-icon"><IconCheckCircle size={32} /></div>
                        <div className="empty-state-text">No sessions scheduled today. Enjoy your day!</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Check-in Result Toast */}
            {checkinResult && (
              <div className="toast-container">
                <div className="toast" style={{
                  borderColor: checkinResult.error ? 'var(--accent-rose)' : 'var(--accent-emerald)',
                }}>
                  {checkinResult.error ? (
                    <><IconX size={16} /> Check-in failed: {checkinResult.error}</>
                  ) : (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <IconCheckCircle size={20} color="var(--accent-emerald)" />
                      <div>
                        <div style={{ fontWeight: 600 }}>
                          Checked in successfully — {checkinResult.checkin?.status?.replace('_', ' ')}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                          Venue: {checkinResult.checkin?.venueVerified ? 'Verified' : 'Not verified'}
                          {checkinResult.checkin?.distance != null && ` (${checkinResult.checkin.distance}m)`}
                          {checkinResult.checkin?.delayMinutes > 0 && ` • ${checkinResult.checkin.delayMinutes}min delay`}
                        </div>
                      </div>
                    </div>
                  )}
                  <button
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                    onClick={() => setCheckinResult(null)}
                  ><IconX size={14} /></button>
                </div>
              </div>
            )}
          </>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="glass-card">
            <div className="card-header">
              <span className="card-title"><IconHistory size={18} /> Session History (Last 7 Days)</span>
            </div>
            <div className="card-body" style={{ padding: 0, overflow: 'auto' }}>
              <table className="session-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Course</th>
                    <th>Venue</th>
                    <th>Actual Start</th>
                    <th>Status</th>
                    <th>Venue Verified</th>
                    <th>Distance</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.history || []).map((log, i) => (
                    <tr key={i}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                        {new Date(log.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{log.course_code}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{log.course_name}</div>
                      </td>
                      <td style={{ fontSize: '12px' }}>{log.venue_name}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                        {log.actual_start ? new Date(log.actual_start).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '-'}
                      </td>
                      <td>
                        <span className={`status-badge ${log.status}`}>
                          <span className="status-dot"></span>
                          {log.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{log.venue_verified ? <IconCheck size={14} color="var(--accent-emerald)" /> : <IconX size={14} color="var(--accent-rose)" />}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                        {log.distance_from_venue != null ? `${log.distance_from_venue}m` : '-'}
                      </td>
                    </tr>
                  ))}
                  {(!data?.history || data.history.length === 0) && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                        No session history found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && (
          <div className="glass-card">
            <div className="card-header">
              <span className="card-title"><IconBell size={18} /> My Alerts</span>
            </div>
            <div className="alert-feed" style={{ maxHeight: 'none' }}>
              {(data?.myAlerts || []).map((alert, i) => (
                <div className="alert-item" key={alert.id || i}>
                  <div className={`alert-severity ${alert.severity}`}></div>
                  <div className="alert-content">
                    <div className="alert-message">{alert.message}</div>
                    <div className="alert-meta">
                      <span className={`alert-type-badge ${alert.type}`}>{alert.type.replace('_', ' ')}</span>
                      <span>{alert.course_code}</span>
                      <span>•</span>
                      <span>{new Date(alert.created_at).toLocaleString()}</span>
                      {alert.is_resolved ? (
                        <span style={{ color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '4px' }}><IconCheckCircle size={12} /> Resolved</span>
                      ) : (
                        <span style={{ color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '4px' }}><IconClock size={12} /> Pending</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {(!data?.myAlerts || data.myAlerts.length === 0) && (
                <div className="empty-state">
                  <div className="empty-state-icon"><IconCheckCircle size={32} /></div>
                  <div className="empty-state-text">No alerts. Keep up the great work!</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Performance Tab */}
        {activeTab === 'performance' && (
          <>
            <div className="dashboard-grid">
              {/* Score Ring */}
              <div className="glass-card">
                <div className="card-header">
                  <span className="card-title"><IconTarget size={18} /> Punctuality Score</span>
                  <span className="card-badge">30 days</span>
                </div>
                <div className="card-body">
                  <div className="score-ring-container">
                    <div className="score-ring">
                      <svg viewBox="0 0 150 150">
                        <circle className="score-ring-bg" cx="75" cy="75" r="65" />
                        <circle
                          className="score-ring-fill"
                          cx="75" cy="75" r="65"
                          stroke={scoreColor}
                          strokeDasharray={circumference}
                          strokeDashoffset={offset}
                        />
                      </svg>
                      <div className="score-ring-text">
                        <div className="score-ring-value" style={{ color: scoreColor }}>{score}</div>
                        <div className="score-ring-label">out of 100</div>
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '14px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    {score >= 90 ? <><IconStar size={16} color="var(--accent-gold)" /> Excellent! Keep it up!</> :
                     score >= 70 ? <>Good performance. Room for improvement.</> :
                     score >= 50 ? <><IconAlertTriangle size={16} color="var(--accent-gold)" /> Below average. Consider improving punctuality.</> :
                     <><IconSiren size={16} color="var(--accent-rose)" /> Needs immediate attention.</>}
                  </div>
                </div>
              </div>

              {/* Stats Breakdown */}
              <div className="glass-card">
                <div className="card-header">
                  <span className="card-title"><IconChart size={18} /> Performance Breakdown</span>
                </div>
                <div className="card-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {[
                      { label: 'On Time', value: perf.on_time || 0, total: perf.total || 1, color: 'var(--accent-emerald)', icon: <IconCheck size={14} /> },
                      { label: 'Late', value: perf.late || 0, total: perf.total || 1, color: 'var(--accent-gold)', icon: <IconClock size={14} /> },
                      { label: 'Missed', value: perf.missed || 0, total: perf.total || 1, color: 'var(--accent-rose)', icon: <IconX size={14} /> },
                      { label: 'Venue Verified', value: perf.venue_verified || 0, total: perf.total || 1, color: 'var(--accent-violet)', icon: <IconPin size={14} /> },
                    ].map((item, i) => (
                      <div key={i}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
                          <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>{item.icon} {item.label}</span>
                          <span style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                            {item.value}/{item.total} ({Math.round((item.value / item.total) * 100)}%)
                          </span>
                        </div>
                        <div style={{ height: '8px', background: 'var(--ring-track)', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{
                            height: '100%', width: `${(item.value / item.total) * 100}%`,
                            background: item.color, borderRadius: '4px',
                            transition: 'width 1s ease-out',
                          }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Weekly Activity */}
            <div className="glass-card">
              <div className="card-header">
                <span className="card-title"><IconTrendUp size={18} /> Weekly Activity</span>
              </div>
              <div className="card-body">
                <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', height: '200px', padding: '20px' }}>
                  {(data?.weeklyTrend || []).map((day, i) => {
                    const total = day.total || 0;
                    const maxH = 160;
                    const h = total > 0 ? Math.max(20, (total / Math.max(...(data?.weeklyTrend || []).map(d => d.total || 1))) * maxH) : 8;
                    const onTimeH = total > 0 ? (day.on_time / total) * h : 0;
                    
                    return (
                      <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                          {total}
                        </span>
                        <div style={{ width: '100%', maxWidth: '40px', position: 'relative' }}>
                          <div style={{
                            height: `${h}px`, background: 'var(--ring-track)',
                            borderRadius: '6px 6px 0 0', position: 'relative', overflow: 'hidden',
                          }}>
                            <div style={{
                              position: 'absolute', bottom: 0, width: '100%', height: `${onTimeH}px`,
                              background: 'linear-gradient(180deg, var(--primary-400), var(--primary-500))',
                              borderRadius: '6px 6px 0 0',
                            }}></div>
                          </div>
                        </div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{day.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
