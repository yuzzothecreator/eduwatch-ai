'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconGraduationCap,
  IconChart,
  IconCalendar,
  IconBell,
  IconTrendUp,
  IconRobot,
  IconMap,
  IconLogout,
  IconRefresh,
  IconBook,
  IconCheckCircle,
  IconSiren,
  IconAlertTriangle,
  IconUsers,
  IconTarget,
  IconCheck,
  IconSearch,
  IconPin,
  IconZap,
  IconBrain,
  IconHistory,
  IconActivity,
  IconArrowRight,
  IconX,
  BrandLogo
} from '@/components/icons';
import ThemeToggle from '@/components/theme-toggle';
import { useTheme } from '@/components/theme-provider';

function readCssVar(name, fallback) {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

// Chart component rendered with canvas
function MiniChart({ data, type, colors }) {
  const { theme } = useTheme();
  useEffect(() => {
    const canvas = document.getElementById(`chart-${type}`);
    if (!canvas || !data || data.length === 0) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.parentElement.clientWidth;
    const height = canvas.height = 260;
    const padding = { top: 20, right: 20, bottom: 40, left: 45 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    const lineColor = readCssVar('--chart-line', '#1d4ed8');
    const lateColor = readCssVar('--chart-line-alt', '#d97706');
    const fillTop = readCssVar('--chart-fill-top', 'rgba(29,78,216,0.18)');
    const fillBot = readCssVar('--chart-fill-bot', 'rgba(29,78,216,0.01)');
    const barBg = readCssVar('--chart-bar-bg', 'rgba(29,78,216,0.08)');
    const textPrimary = readCssVar('--text-primary', '#0f172a');
    const cardBg = readCssVar('--bg-card', '#ffffff');
    const gridColor = readCssVar('--chart-grid', 'rgba(15,23,42,0.06)');
    const labelColor = readCssVar('--chart-label', 'rgba(15,23,42,0.45)');

    ctx.clearRect(0, 0, width, height);

    if (type === 'line') {
      // Line chart for weekly trend
      const maxVal = Math.max(...data.map(d => d.total || 1), 1);
      const points = data.map((d, i) => ({
        x: padding.left + (i / (data.length - 1 || 1)) * chartWidth,
        y: padding.top + chartHeight - ((d.on_time || 0) / maxVal) * chartHeight,
      }));

      // Grid lines
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = padding.top + (i / 4) * chartHeight;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();
      }

      // Gradient fill
      const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
      gradient.addColorStop(0, fillTop);
      gradient.addColorStop(1, fillBot);

      ctx.beginPath();
      ctx.moveTo(points[0].x, height - padding.bottom);
      points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.lineTo(points[points.length - 1].x, height - padding.bottom);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      // Line
      ctx.beginPath();
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.stroke();

      // Late line
      const latePoints = data.map((d, i) => ({
        x: padding.left + (i / (data.length - 1 || 1)) * chartWidth,
        y: padding.top + chartHeight - ((d.late || 0) / maxVal) * chartHeight,
      }));
      ctx.beginPath();
      ctx.strokeStyle = lateColor;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      latePoints.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.stroke();
      ctx.setLineDash([]);

      // Dots
      points.forEach(p => {
        ctx.beginPath();
        ctx.fillStyle = lineColor;
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = cardBg;
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Labels
      ctx.fillStyle = labelColor;
      ctx.font = '11px Outfit, sans-serif';
      ctx.textAlign = 'center';
      data.forEach((d, i) => {
        const x = padding.left + (i / (data.length - 1 || 1)) * chartWidth;
        ctx.fillText(d.label, x, height - 10);
      });

      // Y axis labels
      ctx.textAlign = 'right';
      for (let i = 0; i <= 4; i++) {
        const y = padding.top + (i / 4) * chartHeight;
        const val = Math.round(maxVal - (i / 4) * maxVal);
        ctx.fillText(val, padding.left - 8, y + 4);
      }

      // Legend
      ctx.textAlign = 'left';
      ctx.fillStyle = lineColor;
      ctx.fillRect(width - 160, 8, 10, 10);
      ctx.fillStyle = labelColor;
      ctx.fillText('On Time', width - 145, 17);
      ctx.fillStyle = lateColor;
      ctx.fillRect(width - 80, 8, 10, 10);
      ctx.fillStyle = labelColor;
      ctx.fillText('Late', width - 65, 17);

    } else if (type === 'bar') {
      // Bar chart for departments
      const maxVal = Math.max(...data.map(d => d.total_sessions || 1), 1);
      const barWidth = Math.min(40, (chartWidth / data.length) * 0.6);
      const gap = (chartWidth - barWidth * data.length) / (data.length + 1);

      // Grid
      ctx.strokeStyle = gridColor;
      for (let i = 0; i <= 4; i++) {
        const y = padding.top + (i / 4) * chartHeight;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();
      }

      data.forEach((d, i) => {
        const x = padding.left + gap + i * (barWidth + gap);
        const h = ((d.total_sessions || 0) / maxVal) * chartHeight;
        const onTimeH = ((d.on_time || 0) / maxVal) * chartHeight;

        // Total bar (background)
        ctx.fillStyle = barBg;
        ctx.beginPath();
        ctx.roundRect(x, padding.top + chartHeight - h, barWidth, h, [4, 4, 0, 0]);
        ctx.fill();

        // On-time bar
        const barGradient = ctx.createLinearGradient(0, padding.top + chartHeight - onTimeH, 0, padding.top + chartHeight);
        barGradient.addColorStop(0, lineColor);
        barGradient.addColorStop(1, readCssVar('--primary-800', '#1e3a8a'));
        ctx.fillStyle = barGradient;
        ctx.beginPath();
        ctx.roundRect(x, padding.top + chartHeight - onTimeH, barWidth, onTimeH, [4, 4, 0, 0]);
        ctx.fill();

        // Label
        ctx.fillStyle = labelColor;
        ctx.font = '10px Outfit, sans-serif';
        ctx.textAlign = 'center';
        const label = (d.department || '').split(' ').slice(0, 2).join(' ');
        ctx.fillText(label, x + barWidth / 2, height - 10);
      });

      // Y axis
      ctx.textAlign = 'right';
      ctx.fillStyle = labelColor;
      ctx.font = '11px Outfit, sans-serif';
      for (let i = 0; i <= 4; i++) {
        const y = padding.top + (i / 4) * chartHeight;
        ctx.fillText(Math.round(maxVal - (i / 4) * maxVal), padding.left - 8, y + 4);
      }

    } else if (type === 'doughnut') {
      // Doughnut chart for alert distribution
      const total = data.reduce((sum, d) => sum + d.count, 0) || 1;
      const centerX = width / 2;
      const centerY = height / 2;
      const radius = Math.min(chartWidth, chartHeight) / 2 - 10;
      const innerRadius = radius * 0.6;
      const doughnutColors = ['#e11d48', '#d97706', '#0369a1', '#0284c7', '#059669'];

      let startAngle = -Math.PI / 2;
      data.forEach((d, i) => {
        const sliceAngle = (d.count / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
        ctx.arc(centerX, centerY, innerRadius, startAngle + sliceAngle, startAngle, true);
        ctx.closePath();
        ctx.fillStyle = doughnutColors[i % doughnutColors.length];
        ctx.fill();
        startAngle += sliceAngle;
      });

      // Center text
      ctx.font = 'bold 28px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = textPrimary;
      ctx.fillText(total, centerX, centerY + 5);
      ctx.font = '11px Outfit, sans-serif';
      ctx.fillStyle = labelColor;
      ctx.fillText('Total Alerts', centerX, centerY + 22);

      // Legend
      ctx.textAlign = 'left';
      const legendY = height - 20;
      let legendX = 20;
      data.forEach((d, i) => {
        ctx.fillStyle = doughnutColors[i % doughnutColors.length];
        ctx.fillRect(legendX, legendY - 8, 8, 8);
        ctx.fillStyle = labelColor;
        ctx.font = '10px Outfit, sans-serif';
        const label = d.type.replace('_', ' ');
        ctx.fillText(`${label} (${d.count})`, legendX + 12, legendY);
        legendX += ctx.measureText(`${label} (${d.count})`).width + 24;
      });
    }
  }, [data, type, theme]);

  return <canvas id={`chart-${type}`} style={{ width: '100%', height: '260px' }} />;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeTab, setActiveTab] = useState('overview');
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [scanInfo, setScanInfo] = useState(null);

  // Time ticker
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Auth check & data fetch
  const fetchData = useCallback(async () => {
    try {
      // Run live missed-session monitor before loading dashboard data
      const scanRes = await fetch('/api/monitor/scan', { method: 'POST' });
      if (scanRes.ok) {
        const scan = await scanRes.json();
        setScanInfo(scan);
      }

      const [meRes, analyticsRes, alertsRes, notesRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/analytics'),
        fetch('/api/alerts?limit=20&resolved=false'),
        fetch('/api/notifications?limit=15'),
      ]);

      if (!meRes.ok) { router.push('/'); return; }

      const meData = await meRes.json();
      if (meData.user.role === 'teacher') { router.push('/teacher'); return; }

      setUser(meData.user);
      setData(await analyticsRes.json());
      const alertData = await alertsRes.json();
      setAlerts(alertData.alerts || []);

      if (notesRes.ok) {
        const notes = await notesRes.json();
        setNotifications(notes.notifications || []);
        setUnreadCount(notes.unread || 0);
      }

      setLoading(false);
    } catch {
      router.push('/');
    }
  }, [router]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Auto-refresh every 30s
  useEffect(() => {
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  const handleResolveAlert = async (alertId) => {
    await fetch(`/api/alerts/${alertId}/resolve`, { method: 'PUT' });
    fetchData();
  };

  const handleOpenNotifications = async () => {
    setShowNotifications((v) => !v);
    if (!showNotifications && unreadCount > 0) {
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ all: true }),
      });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="loading-spinner" style={{ width: 40, height: 40 }}></div>
        <span>Loading EduWatch AI...</span>
      </div>
    );
  }

  const overview = data?.overview || {};
  const agentIcons = { 
    'Detection Agent': <IconSearch size={20} />, 
    'Venue Verification Agent': <IconPin size={20} />, 
    'Risk Analysis Agent': <IconZap size={20} />, 
    'Decision Agent': <IconBrain size={20} /> 
  };
  const agentClasses = { 'Detection Agent': 'detection', 'Venue Verification Agent': 'venue', 'Risk Analysis Agent': 'risk', 'Decision Agent': 'decision' };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <IconGraduationCap size={24} />
          </div>
          <div className="sidebar-brand-text">
            <h1>EduWatch AI</h1>
            <span>Admin Panel</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-title">Main</div>
          <a className={`sidebar-link ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
            <span className="sidebar-link-icon"><IconChart size={18} /></span> Dashboard
          </a>
          <a className={`sidebar-link ${activeTab === 'sessions' ? 'active' : ''}`} onClick={() => setActiveTab('sessions')}>
            <span className="sidebar-link-icon"><IconCalendar size={18} /></span> Live Sessions
          </a>
          <a className={`sidebar-link ${activeTab === 'alerts' ? 'active' : ''}`} onClick={() => setActiveTab('alerts')}>
            <span className="sidebar-link-icon"><IconBell size={18} /></span> Alerts
            {overview.activeAlerts > 0 && <span className="sidebar-link-badge">{overview.activeAlerts}</span>}
          </a>

          <div className="sidebar-section-title">Analytics</div>
          <a className={`sidebar-link ${activeTab === 'charts' ? 'active' : ''}`} onClick={() => setActiveTab('charts')}>
            <span className="sidebar-link-icon"><IconTrendUp size={18} /></span> Analytics
          </a>
          <a className={`sidebar-link ${activeTab === 'agents' ? 'active' : ''}`} onClick={() => setActiveTab('agents')}>
            <span className="sidebar-link-icon"><IconRobot size={18} /></span> AI Agents
          </a>
          <a className={`sidebar-link ${activeTab === 'map' ? 'active' : ''}`} onClick={() => setActiveTab('map')}>
            <span className="sidebar-link-icon"><IconMap size={18} /></span> Campus Map
          </a>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{user?.full_name?.charAt(0)}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.full_name}</div>
              <div className="sidebar-user-role">{user?.role}</div>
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
            <div className="header-title">
              {activeTab === 'overview' && 'Dashboard Overview'}
              {activeTab === 'sessions' && 'Live Sessions'}
              {activeTab === 'alerts' && 'Alert Management'}
              {activeTab === 'charts' && 'Analytics & Reports'}
              {activeTab === 'agents' && 'AI Agent Activity'}
              {activeTab === 'map' && 'Campus Map'}
            </div>
            <div className="header-subtitle">
              University of Dar es Salaam — CoICT
              {user?.role === 'hod' && data?.overview?.scope
                ? ` · ${data.overview.scope}`
                : ''}
              {scanInfo?.markedMissed > 0
                ? ` · Monitor marked ${scanInfo.markedMissed} missed`
                : ''}
            </div>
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
          <button className="header-btn" onClick={fetchData} title="Refresh & scan">
            <IconRefresh size={18} />
          </button>
          <div style={{ position: 'relative' }}>
            <button className="header-btn" onClick={handleOpenNotifications} title="Notifications">
              <IconBell size={18} />
              {unreadCount > 0 && <span className="header-btn-badge">{unreadCount}</span>}
            </button>
            {showNotifications && (
              <div className="notif-panel glass-card">
                <div className="notif-panel-header">
                  <strong>Notifications</strong>
                  <button className="btn btn-ghost btn-sm" onClick={() => setShowNotifications(false)}>
                    <IconX size={14} />
                  </button>
                </div>
                <div className="notif-panel-body">
                  {notifications.length === 0 && (
                    <div className="empty-state" style={{ padding: '24px' }}>
                      <div className="empty-state-text">No notifications yet</div>
                    </div>
                  )}
                  {notifications.map((n) => (
                    <div className={`notif-item ${n.is_read ? '' : 'unread'}`} key={n.id}>
                      <div className="notif-title">{n.title}</div>
                      <div className="notif-message">{n.message}</div>
                      <div className="notif-time">
                        {new Date(n.created_at).toLocaleString('en-US', {
                          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="glass-card stat-card stat-primary">
                <div className="stat-card-header">
                  <span className="stat-card-label">Sessions Today</span>
                  <div className="stat-card-icon"><IconBook size={24} /></div>
                </div>
                <div className="stat-card-value">{overview.totalSessionsToday || 0}</div>
                <div className="stat-card-trend up">
                  <span><IconCalendar size={14} /></span> {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
                </div>
              </div>

              <div className="glass-card stat-card stat-success">
                <div className="stat-card-header">
                  <span className="stat-card-label">On-Time Rate</span>
                  <div className="stat-card-icon"><IconCheckCircle size={24} /></div>
                </div>
                <div className="stat-card-value">{overview.onTimeRate || 0}%</div>
                <div className="stat-card-trend up">
                  <span><IconTrendUp size={14} /></span> Target: 90%
                </div>
              </div>

              <div className="glass-card stat-card stat-danger">
                <div className="stat-card-header">
                  <span className="stat-card-label">Active Alerts</span>
                  <div className="stat-card-icon"><IconSiren size={24} /></div>
                </div>
                <div className="stat-card-value">{overview.activeAlerts || 0}</div>
                <div className="stat-card-trend down">
                  <span><IconAlertTriangle size={14} /></span> Requires attention
                </div>
              </div>

              <div className="glass-card stat-card stat-warning">
                <div className="stat-card-header">
                  <span className="stat-card-label">Teachers Active</span>
                  <div className="stat-card-icon"><IconUsers size={24} /></div>
                </div>
                <div className="stat-card-value">{overview.activeTeachers || 0}</div>
                <div className="stat-card-trend up">
                  <span className="status-dot" style={{ background: 'var(--accent-emerald)', width: '8px', height: '8px', opacity: 1 }}></span> Checked in today
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="dashboard-grid">
              <div className="glass-card">
                <div className="card-header">
                  <span className="card-title"><IconTrendUp size={16} /> Weekly Trend</span>
                  <span className="card-badge">Last 7 days</span>
                </div>
                <div className="card-body">
                  <MiniChart data={data?.weeklyTrend || []} type="line" />
                </div>
              </div>

              <div className="glass-card">
                <div className="card-header">
                  <span className="card-title"><IconBell size={16} /> Alert Distribution</span>
                  <span className="card-badge">All time</span>
                </div>
                <div className="card-body">
                  <MiniChart data={data?.alertDistribution || []} type="doughnut" />
                </div>
              </div>
            </div>

            {/* Live Sessions + Alerts */}
            <div className="dashboard-grid">
              <div className="glass-card">
                <div className="card-header">
                  <span className="card-title"><IconTarget size={18} /> Today&apos;s Sessions</span>
                  <span className="card-badge">{data?.liveSessions?.length || 0} sessions</span>
                </div>
                <div className="card-body" style={{ padding: 0, overflow: 'auto', maxHeight: '400px' }}>
                  <table className="session-table">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Course</th>
                        <th>Teacher</th>
                        <th>Venue</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data?.liveSessions || []).map((s, i) => (
                        <tr key={i}>
                          <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--primary-400)' }}>
                            {s.scheduled_start} - {s.scheduled_end}
                          </td>
                          <td>
                            <div style={{ fontWeight: 600, fontSize: '13px' }}>{s.course_code}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{s.course_name}</div>
                          </td>
                          <td style={{ fontSize: '13px' }}>{s.teacher_name}</td>
                          <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            {s.venue_name}
                            {s.venue_verified ? <IconCheck size={12} color="var(--accent-emerald)" style={{ marginLeft: '4px' }} /> : ''}
                          </td>
                          <td>
                            <span className={`status-badge ${s.log_status || 'missed'}`}>
                              <span className="status-dot"></span>
                              {(s.log_status || 'pending').replace('_', ' ')}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {(!data?.liveSessions || data.liveSessions.length === 0) && (
                        <tr>
                          <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                            No sessions scheduled today
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="glass-card">
                <div className="card-header">
                  <span className="card-title"><IconSiren size={18} /> Active Alerts</span>
                  <span className="card-badge" style={{ background: 'rgba(244,63,94,0.15)', color: '#f43f5e' }}>
                    {alerts.length} unresolved
                  </span>
                </div>
                <div className="alert-feed">
                  {alerts.map((alert, i) => (
                    <div className="alert-item" key={alert.id || i}>
                      <div className={`alert-severity ${alert.severity}`}></div>
                      <div className="alert-content">
                        <div className="alert-message">{alert.message}</div>
                        <div className="alert-meta">
                          <span className={`alert-type-badge ${alert.type}`}>{alert.type.replace('_', ' ')}</span>
                          <span>{alert.teacher_name}</span>
                          <span>•</span>
                          <span>{new Date(alert.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleResolveAlert(alert.id)}
                        title="Resolve alert"
                      >
                        <IconCheck size={16} />
                      </button>
                    </div>
                  ))}
                  {alerts.length === 0 && (
                    <div className="empty-state">
                      <div className="empty-state-icon"><IconCheckCircle size={32} color="var(--accent-emerald)" /></div>
                      <div className="empty-state-text">No active alerts</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Sessions Tab */}
        {activeTab === 'sessions' && (
          <div className="glass-card">
            <div className="card-header">
              <span className="card-title"><IconCalendar size={18} /> All Sessions Today</span>
              <span className="card-badge">{data?.liveSessions?.length || 0}</span>
            </div>
            <div className="card-body" style={{ padding: 0, overflow: 'auto' }}>
              <table className="session-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Course Code</th>
                    <th>Course Name</th>
                    <th>Teacher</th>
                    <th>Department</th>
                    <th>Venue</th>
                    <th>Status</th>
                    <th>Venue Verified</th>
                    <th>Distance</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.liveSessions || []).map((s, i) => (
                    <tr key={i}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--primary-400)', whiteSpace: 'nowrap' }}>
                        {s.scheduled_start} – {s.scheduled_end}
                      </td>
                      <td style={{ fontWeight: 700 }}>{s.course_code}</td>
                      <td>{s.course_name}</td>
                      <td>{s.teacher_name}</td>
                      <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{s.department}</td>
                      <td>{s.venue_name}<br/><span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{s.building}</span></td>
                      <td>
                        <span className={`status-badge ${s.log_status || 'missed'}`}>
                          <span className="status-dot"></span>
                          {(s.log_status || 'pending').replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        {s.venue_verified ? (
                          <span className="status-badge verified"><span className="status-dot"></span>Verified</span>
                        ) : s.log_status ? (
                          <span className="status-badge mismatch"><span className="status-dot"></span>Unverified</span>
                        ) : '-'}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                        {s.distance_from_venue != null ? `${s.distance_from_venue}m` : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && (
          <div className="glass-card">
            <div className="card-header">
              <span className="card-title"><IconBell size={18} /> All Alerts</span>
            </div>
            <div className="alert-feed" style={{ maxHeight: 'none' }}>
              {alerts.map((alert, i) => (
                <div className="alert-item" key={alert.id || i}>
                  <div className={`alert-severity ${alert.severity}`}></div>
                  <div className="alert-content">
                    <div className="alert-message">{alert.message}</div>
                    <div className="alert-meta">
                      <span className={`alert-type-badge ${alert.type}`}>{alert.type.replace('_', ' ')}</span>
                      <span>{alert.teacher_name} • {alert.department}</span>
                      <span>•</span>
                      <span>{alert.course_code}</span>
                      <span>•</span>
                      <span>Confidence: {Math.round((alert.ai_confidence || 0) * 100)}%</span>
                      <span>•</span>
                      <span>{new Date(alert.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                  <button className="btn btn-success btn-sm" onClick={() => handleResolveAlert(alert.id)}>
                    <IconCheck size={14} /> Resolve
                  </button>
                </div>
              ))}
              {alerts.length === 0 && (
                <div className="empty-state">
                  <div className="empty-state-icon"><IconCheckCircle size={32} /></div>
                  <div className="empty-state-text">All alerts have been resolved!</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Charts Tab */}
        {activeTab === 'charts' && (
          <>
            <div className="dashboard-grid">
              <div className="glass-card">
                <div className="card-header">
                  <span className="card-title"><IconTrendUp size={18} /> Weekly Session Trend</span>
                  <span className="card-badge">7 days</span>
                </div>
                <div className="card-body">
                  <MiniChart data={data?.weeklyTrend || []} type="line" />
                </div>
              </div>

              <div className="glass-card">
                <div className="card-header">
                  <span className="card-title"><IconBook size={18} /> Department Performance</span>
                </div>
                <div className="card-body">
                  <MiniChart data={data?.departmentStats || []} type="bar" />
                </div>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="glass-card">
                <div className="card-header">
                  <span className="card-title"><IconBell size={18} /> Alert Types</span>
                </div>
                <div className="card-body">
                  <MiniChart data={data?.alertDistribution || []} type="doughnut" />
                </div>
              </div>

              <div className="glass-card">
                <div className="card-header">
                  <span className="card-title"><IconChart size={18} /> Status Breakdown Today</span>
                </div>
                <div className="card-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '16px' }}>
                    {Object.entries(overview.statusCounts || {}).map(([status, count]) => (
                      <div key={status} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className={`status-badge ${status}`} style={{ minWidth: '100px' }}>
                          <span className="status-dot"></span>{status.replace('_', ' ')}
                        </span>
                        <div style={{ flex: 1, height: '6px', background: 'var(--ring-track)', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{
                            height: '100%',
                            width: `${Math.min(100, (count / Math.max(overview.totalSessionsToday || 1, 1)) * 100)}%`,
                            background: status === 'on_time' ? 'var(--accent-emerald)' : status === 'late' ? 'var(--accent-gold)' : status === 'missed' ? 'var(--accent-rose)' : 'var(--primary-500)',
                            borderRadius: '3px',
                            transition: 'width 0.5s ease',
                          }}></div>
                        </div>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 700, minWidth: '30px' }}>{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* AI Agents Tab */}
        {activeTab === 'agents' && (
          <>
            {/* Agent Architecture Visual */}
            <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
              <div className="card-header">
                <span className="card-title"><IconRobot size={18} /> Multi-Agent AI Architecture</span>
                <span className="card-badge">4 Active Agents</span>
              </div>
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', padding: '20px 0' }}>
                  {[
                    { name: 'Detection Agent', icon: <IconSearch size={24} />, desc: 'Monitors schedules vs real-time', color: '#06b6d4', cls: 'detection' },
                    { name: 'Venue Agent', icon: <IconPin size={24} />, desc: 'GPS location verification', color: '#8b5cf6', cls: 'venue' },
                    { name: 'Risk Agent', icon: <IconZap size={24} />, desc: 'Historical pattern analysis', color: '#f59e0b', cls: 'risk' },
                    { name: 'Decision Agent', icon: <IconBrain size={24} />, desc: 'Automated decision making', color: '#10b981', cls: 'decision' },
                  ].map((agent, i) => (
                    <div key={i} style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                      padding: '20px 24px', borderRadius: 'var(--radius-md)', background: 'var(--bg-glass)',
                      border: `1px solid ${agent.color}33`, minWidth: '180px', position: 'relative',
                    }}>
                      <div className={`agent-log-icon ${agent.cls}`} style={{ width: '48px', height: '48px' }}>
                        {agent.icon}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '13px' }}>{agent.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>{agent.desc}</div>
                      {i < 3 && (
                        <span style={{
                          position: 'absolute', right: '-18px', top: '50%', transform: 'translateY(-50%)',
                          color: 'var(--text-muted)', fontSize: '20px', zIndex: 1,
                        }}><IconArrowRight size={20} /></span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Decisions */}
            <div className="glass-card">
              <div className="card-header">
                <span className="card-title"><IconHistory size={18} /> Recent AI Decisions</span>
                <span className="card-badge">{data?.agentDecisions?.length || 0} decisions</span>
              </div>
              <div className="card-body">
                <div className="agent-log">
                  {(data?.agentDecisions || []).map((d, i) => (
                    <div className="agent-log-item" key={i}>
                      <div className={`agent-log-icon ${agentClasses[d.agent_name] || 'decision'}`}>
                        {agentIcons[d.agent_name] || <IconRobot size={20} />}
                      </div>
                      <div className="agent-log-content">
                        <div className="agent-log-agent">{d.agent_name}</div>
                        <div className="agent-log-action">{d.action_taken}</div>
                        {d.reasoning && (
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
                            <IconActivity size={12} style={{ marginTop: '2px' }} /> {d.reasoning}
                          </div>
                        )}
                        <div className="agent-log-confidence">
                          <span>Confidence:</span>
                          <div className="confidence-bar">
                            <div className="confidence-fill" style={{
                              width: `${(d.confidence || 0) * 100}%`,
                              background: (d.confidence || 0) > 0.8 ? 'var(--accent-emerald)' : (d.confidence || 0) > 0.5 ? 'var(--accent-gold)' : 'var(--accent-rose)',
                            }}></div>
                          </div>
                          <span>{Math.round((d.confidence || 0) * 100)}%</span>
                        </div>
                      </div>
                      <div className="agent-log-time">
                        {new Date(d.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  ))}
                  {(!data?.agentDecisions || data.agentDecisions.length === 0) && (
                    <div className="empty-state">
                      <div className="empty-state-icon"><IconRobot size={32} /></div>
                      <div className="empty-state-text">No recent AI agent decisions</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Map Tab */}
        {activeTab === 'map' && (
          <div className="glass-card">
            <div className="card-header">
              <span className="card-title"><IconMap size={18} /> Campus Venue Map — UDSM CoICT</span>
              <span className="card-badge">OpenStreetMap</span>
            </div>
            <div className="card-body">
              <MapView />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// Simple Map View using an iframe (Leaflet requires client-only dynamic import)
function MapView() {
  const [venues, setVenues] = useState([]);

  useEffect(() => {
    fetch('/api/venues').then(r => r.json()).then(d => setVenues(d.venues || []));
  }, []);

  // Use OpenStreetMap embed centered on UDSM
  const lat = -6.7724;
  const lon = 39.2400;
  
  return (
    <div style={{ position: 'relative' }}>
      <iframe
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.005}%2C${lat - 0.003}%2C${lon + 0.005}%2C${lat + 0.003}&layer=mapnik&marker=${lat}%2C${lon}`}
        style={{ width: '100%', height: '400px', borderRadius: 'var(--radius-md)', border: 'none' }}
        title="Campus Map"
      />
      {/* Venue Legend */}
      <div style={{
        marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '8px',
      }}>
        {venues.map((v, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px',
            background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)',
            fontSize: '12px',
          }}>
            <IconPin size={16} color="var(--primary-400)" />
            <div>
              <div style={{ fontWeight: 600 }}>{v.name}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{v.building} • Floor {v.floor} • Cap: {v.capacity}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
