import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { Users, Briefcase, FileText, CheckCircle, ArrowRight, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    adminService.getDashboard()
      .then((statsData) => {
        setStats(statsData);
        setUsers(Array.isArray(statsData?.recentUsers) ? statsData.recentUsers : []);
        setJobs(Array.isArray(statsData?.recentJobs) ? statsData.recentJobs : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load dashboard:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{ padding: '24px', color: 'var(--color-text-muted)' }}>Loading dashboard...</div>;

  const totalUsers = stats?.totalUsers || 0;
  const totalCandidates = stats?.totalCandidates || 0;
  const totalRecruiters = stats?.totalRecruiters || 0;
  const activeJobs = stats?.activeJobs || 0;
  const totalApplications = stats?.totalApplications || 0;
  const hiredCount = stats?.hiredCount !== undefined ? stats.hiredCount : (stats?.hired || 0);

  return (
    <div className="admin-workspace">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>Dashboard Overview</h1>
        <p style={{ fontSize: '15px', color: 'var(--color-text-muted)', margin: 0 }}>System-wide metrics and activity.</p>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
        
        <div className="card-hover" style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={24}/>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text-muted)' }}>Total Users</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '4px' }}>
              <span style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1 }}>{totalUsers}</span>
            </div>
            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>{totalCandidates} C | {totalRecruiters} R</span>
          </div>
        </div>
        
        <div className="card-hover" style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-indigo-bg)', color: 'var(--color-indigo)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Briefcase size={24}/>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text-muted)' }}>Active Jobs</span>
            <span style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1, marginTop: '4px' }}>{activeJobs}</span>
          </div>
        </div>

        <div className="card-hover" style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FileText size={24}/>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text-muted)' }}>Total Applications</span>
            <span style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1, marginTop: '4px' }}>{totalApplications}</span>
          </div>
        </div>

        <div className="card-hover" style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle size={24}/>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text-muted)' }}>Hired Candidates</span>
            <span style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1, marginTop: '4px' }}>{hiredCount}</span>
          </div>
        </div>
      </div>

      {/* 2-column layout */}
      <div className="dashboard-grid" style={{ marginTop: '32px' }}>
        
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Recent Users */}
          <div style={{ backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>Recent Registrations</h2>
              <Link to="/admin/users" style={{ fontSize: '13px', color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 500 }}>View all</Link>
            </div>
            <div style={{ padding: '0 24px' }}>
              {users.slice(0, 4).map((u, i) => (
                <div key={u.id || u._id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: i !== Math.min(users.length - 1, 3) ? '1px solid var(--color-border)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 600 }}>
                      <User size={16} />
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text)' }}>{u.email}</div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>{u.role}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="badge" style={{ backgroundColor: u.isActive ? 'var(--color-success-bg)' : 'var(--color-error-bg)', color: u.isActive ? 'var(--color-success)' : 'var(--color-error)', fontSize: '11px', padding: '4px 8px' }}>
                      {u.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                    </div>
                  </div>
                </div>
              ))}
              {users.length === 0 && (
                <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '14px' }}>No registrations yet.</div>
              )}
            </div>
          </div>

          {/* Recent Jobs */}
          <div style={{ backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>Recent Job Postings</h2>
              <Link to="/admin/jobs" style={{ fontSize: '13px', color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 500 }}>View all</Link>
            </div>
            <div style={{ padding: '0 24px' }}>
              {jobs.slice(0, 4).map((j, i) => (
                <div key={j.id || j._id || i} onClick={() => navigate('/admin/jobs')} className="row-hover" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: i !== Math.min(jobs.length - 1, 3) ? '1px solid var(--color-border)' : 'none', cursor: 'pointer' }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text)' }}>{j.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                      {j.company || 'Not provided'} • {j.employmentType || j.type || 'Full-time'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="badge" style={{ backgroundColor: j.status === 'PUBLISHED' ? 'var(--color-info-bg)' : 'var(--color-primary-soft)', color: j.status === 'PUBLISHED' ? 'var(--color-info)' : 'var(--color-text-secondary)', fontSize: '11px', padding: '4px 8px' }}>
                      {j.status}
                    </span>
                  </div>
                </div>
              ))}
              {jobs.length === 0 && (
                <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '14px' }}>No jobs posted yet.</div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* User Overview */}
          <div style={{ backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>User Overview</h2>
            </div>
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>Candidates</span>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>{totalCandidates}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>Recruiters</span>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>{totalRecruiters}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>Admins</span>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>{Math.max(0, totalUsers - totalCandidates - totalRecruiters)}</span>
              </div>
            </div>
          </div>

          {/* System Activity */}
          <div style={{ backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>Applications Summary</h2>
            </div>
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>Total Submitted</span>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>{totalApplications}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>Offers Extended</span>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>{stats?.offers || stats?.applicationSummary?.OFFER || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>Hired</span>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>{hiredCount}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>Quick Actions</h2>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Link to="/admin/users" className="btn btn-secondary row-hover" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', textDecoration: 'none', border: 'none', backgroundColor: 'transparent' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text)' }}><Users size={16} /> Manage Users</span>
                <ArrowRight size={16} color="var(--color-text-muted)" />
              </Link>
              <Link to="/admin/jobs" className="btn btn-secondary row-hover" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', textDecoration: 'none', border: 'none', backgroundColor: 'transparent' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text)' }}><Briefcase size={16} /> Manage Jobs</span>
                <ArrowRight size={16} color="var(--color-text-muted)" />
              </Link>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        .admin-workspace {
          width: 100%;
          max-width: 100%;
          margin: 0 auto;
          padding: 32px 40px;
          box-sizing: border-box;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }

        @media (max-width: 992px) {
          .admin-workspace {
            padding: 24px 20px;
          }
          .dashboard-grid {
            grid-template-columns: 1fr;
          }
        }
        
        @media (max-width: 640px) {
          .admin-workspace {
            padding: 16px;
          }
        }
      `}</style>
    </div>
  );
}
