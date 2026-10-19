import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationService } from '../../services/notificationService';
import { Bell, Check, CheckCircle2 } from 'lucide-react';

export default function CandidateNotifications() {
  const navigate = useNavigate();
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

  return (
    <div style={{ width: '100%', maxWidth: '800px', margin: '0 auto', padding: '24px 32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-text)', margin: 0 }}>Notifications</h1>
          <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', margin: '4px 0 0 0' }}>Stay updated on your applications and interviews.</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAll} className="btn btn-secondary">
            <Check size={16} /> Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ height: '80px', backgroundColor: 'var(--color-border)', borderRadius: 'var(--radius-md)', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '48px 24px', borderRadius: 'var(--radius-lg)', textAlign: 'center', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
          <Bell size={48} color="var(--color-border-hover)" style={{ marginBottom: '16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>You're all caught up!</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', margin: 0 }}>You don't have any notifications.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {notifications.map((n) => {
            const hasLink = Boolean(n.referenceType);
            const handleClick = () => {
              if (!n.isRead) {
                handleMarkAsRead(n.id);
              }
              if (n.referenceType === 'INTERVIEW') {
                navigate('/candidate/interviews');
              } else if (n.referenceType === 'APPLICATION') {
                navigate(n.referenceId ? `/candidate/applications/${n.referenceId}` : '/candidate/applications');
              } else if (n.referenceType === 'CONVERSATION') {
                navigate('/candidate/messages');
              }
            };

            return (
              <div 
                key={n.id} 
                className="row-hover" 
                onClick={handleClick}
                style={{ 
                  cursor: hasLink ? 'pointer' : 'default',
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  padding: '20px', 
                  backgroundColor: n.isRead ? 'var(--color-card-bg)' : 'var(--color-primary-soft)', 
                  borderRadius: 'var(--radius-lg)', 
                  border: '1px solid var(--color-border)', 
                  boxShadow: 'var(--shadow-sm)' 
                }}
              >
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: n.isRead ? 'var(--color-primary-soft)' : 'var(--color-accent-teal)', color: n.isRead ? 'var(--color-text-secondary)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Bell size={20} />
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 6px 0', color: 'var(--color-text)', fontSize: '15px', fontWeight: n.isRead ? 500 : 600 }}>{n.title}</h4>
                    <p style={{ margin: '0 0 8px 0', color: 'var(--color-text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>{n.message}</p>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                {!n.isRead && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkAsRead(n.id);
                    }} 
                    className="btn btn-ghost btn-icon" 
                    style={{ color: 'var(--color-accent-teal)', alignSelf: 'flex-start' }} 
                    title="Mark as read"
                  >
                    <CheckCircle2 size={20} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
