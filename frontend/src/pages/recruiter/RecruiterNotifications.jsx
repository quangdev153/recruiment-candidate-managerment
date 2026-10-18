import React, { useState, useEffect } from 'react';
import { notificationService } from '../../services/notificationService';
import { Bell, Check, Circle, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RecruiterNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNots();
  }, []);

  const fetchNots = async () => {
    setLoading(true);
    try {
      const res = await notificationService.getNotifications();
      setNotifications(res.notifications || []);
      setUnreadCount(res.unreadCount || 0);
    } catch (e) {
      console.error('Failed to load notifications:', e);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (e) {
      console.error('Failed to mark notification as read:', e);
    }
  };

  const handleMarkAll = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (e) {
      console.error('Failed to mark all notifications as read:', e);
    }
  };

  if (loading) {
    return <div style={{ padding: '24px', color: 'var(--color-text-muted)' }}>Loading notifications...</div>;
  }

  return (
    <div className="recruiter-workspace">
      <div style={{ maxWidth: '800px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Link to="/recruiter/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Recruiter Space</Link>
              <ChevronRight size={12} /> 
              Notifications
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>Notifications</h1>
              <p style={{ margin: 0, fontSize: '15px', color: 'var(--color-text-muted)' }}>
                You have {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}.
              </p>
            </div>
            {unreadCount > 0 && (
              <button onClick={handleMarkAll} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Check size={16} /> Mark all as read
              </button>
            )}
          </div>
        </div>

        {notifications.length === 0 ? (
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '64px 32px', borderRadius: 'var(--radius-lg)', textAlign: 'center', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bell size={32} />
            </div>
            <p style={{ color: 'var(--color-text-secondary)', margin: 0, fontSize: '15px' }}>You're all caught up! No notifications.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {notifications.map((n) => (
              <div 
                key={n.id} 
                className={n.isRead ? '' : 'card-hover'} 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  padding: '24px', 
                  backgroundColor: n.isRead ? 'transparent' : 'var(--color-card-bg)', 
                  borderRadius: 'var(--radius-lg)', 
                  border: '1px solid', 
                  borderColor: n.isRead ? 'var(--color-border)' : 'var(--color-primary)',
                  boxShadow: n.isRead ? 'none' : 'var(--shadow-md)',
                  opacity: n.isRead ? 0.7 : 1,
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <div style={{ marginTop: '4px', color: n.isRead ? 'var(--color-text-muted)' : 'var(--color-primary)' }}>
                    {n.isRead ? <Check size={20} /> : <Circle size={20} fill="currentColor" />}
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 6px 0', color: 'var(--color-text)', fontSize: '16px', fontWeight: n.isRead ? 500 : 600 }}>{n.title}</h4>
                    <p style={{ margin: '0 0 8px 0', color: 'var(--color-text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>{n.message}</p>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500 }}>{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                {!n.isRead && (
                  <button onClick={() => handleMarkAsRead(n.id)} className="btn btn-ghost" style={{ fontSize: '13px', color: 'var(--color-primary)' }}>
                    Mark as read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}