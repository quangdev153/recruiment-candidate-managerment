import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, Bell, LogOut, Building } from 'lucide-react';
import '../index.css';

export default function RecruiterLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/recruiter/dashboard' },
    { name: 'Pipeline', path: '/recruiter/pipeline' },
    { name: 'Jobs', path: '/recruiter/jobs' },
    { name: 'Candidates', path: '/recruiter/candidates' },
    { name: 'Applications', path: '/recruiter/applications' },
    { name: 'Interviews', path: '/recruiter/interviews' },
    { name: 'Messages', path: '/recruiter/messages' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: '100%', minHeight: '100vh', backgroundColor: 'var(--color-page-bg)' }}>
      
      {/* Top Header */}
      <header style={{
        position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 50,
        backgroundColor: 'var(--color-card-bg)',
        borderBottom: '1px solid var(--color-border)', 
        display: 'flex', alignItems: 'center',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{
          height: '60px', width: '100%', padding: '0 20px', minWidth: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}>
          
          {/* Logo & Search */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', minWidth: 0, flexShrink: 1 }}>
            <Link to="/recruiter/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', flexShrink: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '18px', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Building size={20} color="var(--color-info)" /> TalentPulse <span style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>Recruiter</span>
              </div>
            </Link>
            
            <div style={{ position: 'relative', flex: '0 1 280px', minWidth: '150px', display: 'flex', alignItems: 'center' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--color-text-muted)' }} />
              <input 
                type="text" 
                className="input-soft"
                placeholder="Search candidates or jobs..." 
                style={{ paddingLeft: '36px' }}
              />
            </div>
          </div>

          {/* Nav Links */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1, minWidth: 0, overflowX: 'auto', padding: '0 16px' }}>
            {navItems.map((item) => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  style={{
                    padding: '8px 14px', borderRadius: 'var(--radius-sm)', textDecoration: 'none', fontSize: '13px', fontWeight: 500,
                    color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
                    backgroundColor: isActive ? 'var(--color-primary-soft)' : 'transparent',
                    whiteSpace: 'nowrap'
                  }}
                  className="row-hover"
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
            <Link to="/recruiter/notifications" className="btn btn-ghost btn-icon" style={{ position: 'relative' }}>
              <Bell size={18} />
              <span style={{ position: 'absolute', top: '8px', right: '8px', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-info)' }} />
            </Link>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                padding: '4px 10px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)',
                display: 'none', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase'
              }} className="md-flex">
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'var(--color-info)' }} />
                Recruiter
              </div>
              
              <Link to="/recruiter/settings" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', padding: '4px 12px', borderRadius: 'var(--radius-pill)' }} className="row-hover" title="Account Settings">
                <div style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: 'var(--color-info)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: '#ffffff', fontWeight: 600 }}>
                  {user?.profile?.firstName?.charAt(0) || 'R'}
                </div>
                <div style={{ display: 'none', flexDirection: 'column' }} className="md-flex">
                  <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)', lineHeight: '14px' }}>{user?.profile?.firstName || 'Recruiter'} {user?.profile?.lastName || ''}</span>
                </div>
              </Link>
              
              <button onClick={handleLogout} className="btn btn-ghost btn-icon">
                <LogOut size={16} />
              </button>
            </div>
          </div>
          
        </div>
      </header>

      {/* Main Content Area */}
      <main className="page-entrance" style={{ paddingTop: '60px', flex: 1, display: 'flex', flexDirection: 'column', boxSizing: 'border-box', width: '100%', minWidth: 0, maxWidth: '100%' }}>
        <Outlet />
      </main>
      
      {/* Footer */}
      <footer style={{ backgroundColor: 'var(--color-page-bg)', padding: '24px 32px', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontWeight: 600, color: 'var(--color-text-secondary)', fontSize: '14px' }}>TalentPulse Workspace</span>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>© 2026 TalentPulse Inc. Precision Hiring.</span>
        </div>
      </footer>

      <style>{`
        @media (min-width: 768px) {
          .md-flex { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
