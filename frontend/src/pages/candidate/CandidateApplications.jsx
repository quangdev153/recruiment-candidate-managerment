import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { applicationService } from '../../services/applicationService';
import { jobService } from '../../services/jobService';
import { useAuth } from '../../context/AuthContext';
import { Briefcase, Calendar, ChevronRight, Inbox, MapPin } from 'lucide-react';
import Modal from '../../components/Modal';

export default function CandidateApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, ACTIVE, CLOSED
  const { user } = useAuth();
  const navigate = useNavigate();

  const [withdrawModal, setWithdrawModal] = useState({ isOpen: false, appId: null });

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const apps = await applicationService.getMyApplications(user.id);
      
      const appsWithJobs = await Promise.all(
        apps.map(async (app) => {
          try {
            const job = await jobService.getJobById(app.jobId);
            return { ...app, job };
          } catch (e) {
            return { ...app, job: { title: 'Unknown Job', company: 'Unknown Company', location: 'Unknown' } };
          }
        })
      );
      
      // Sort by appliedAt descending
      appsWithJobs.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
      setApplications(appsWithJobs);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    try {
      await applicationService.withdrawApplication(withdrawModal.appId);
      setWithdrawModal({ isOpen: false, appId: null });
      fetchApplications();
    } catch (e) {
      alert(e.message);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'SUBMITTED': return { bg: 'var(--color-info-bg)', color: 'var(--color-info)' };
      case 'SHORTLISTED': return { bg: 'var(--color-indigo-bg)', color: 'var(--color-indigo)' };
      case 'INTERVIEW': return { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' };
      case 'HIRED': return { bg: 'var(--color-success-bg)', color: 'var(--color-success)' };
      case 'REJECTED': return { bg: 'var(--color-error-bg)', color: 'var(--color-error)' };
      case 'WITHDRAWN': return { bg: 'var(--color-bg)', color: 'var(--color-text-muted)' };
      default: return { bg: 'var(--color-primary-soft)', color: 'var(--color-text-secondary)' };
    }
  };

  const formatStatus = (status) => {
    return status.replace('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  };

  const filteredApplications = useMemo(() => {
    if (filter === 'ACTIVE') {
      return applications.filter(app => ['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW'].includes(app.status));
    }
    if (filter === 'CLOSED') {
      return applications.filter(app => ['HIRED', 'REJECTED', 'WITHDRAWN'].includes(app.status));
    }
    return applications;
  }, [applications, filter]);

  return (
    <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%' }}>
      
      {/* Top Banner Shell */}
      <section style={{ width: '100%', backgroundColor: 'transparent', padding: '24px 32px 16px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/candidate" style={{ color: 'inherit', textDecoration: 'none' }}>Candidate Space</Link> 
            <ChevronRight size={12} /> 
            My Applications
          </span>
        </div>
        
        <h1 style={{ fontSize: '28px', fontWeight: 600, margin: '4px 0 0 0', color: 'var(--color-text)' }}>
          My Applications
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', margin: 0 }}>
          Track and manage your submitted applications.
        </p>
      </section>

      <div style={{ width: '100%', padding: '16px 32px 48px', minWidth: 0 }}>
        
        {/* Compact Filters */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <button 
            onClick={() => setFilter('ALL')}
            className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding: '8px 16px', fontSize: '13px', height: '36px', borderRadius: 'var(--radius-md)', backgroundColor: filter === 'ALL' ? 'var(--color-text)' : 'transparent', color: filter === 'ALL' ? '#fff' : 'var(--color-text-muted)' }}
          >
            All Applications
          </button>
          <button 
            onClick={() => setFilter('ACTIVE')}
            className={`btn ${filter === 'ACTIVE' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding: '8px 16px', fontSize: '13px', height: '36px', borderRadius: 'var(--radius-md)', backgroundColor: filter === 'ACTIVE' ? 'var(--color-text)' : 'transparent', color: filter === 'ACTIVE' ? '#fff' : 'var(--color-text-muted)' }}
          >
            Active
          </button>
          <button 
            onClick={() => setFilter('CLOSED')}
            className={`btn ${filter === 'CLOSED' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding: '8px 16px', fontSize: '13px', height: '36px', borderRadius: 'var(--radius-md)', backgroundColor: filter === 'CLOSED' ? 'var(--color-text)' : 'transparent', color: filter === 'CLOSED' ? '#fff' : 'var(--color-text-muted)' }}
          >
            Closed
          </button>
        </div>

        {/* Application List */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[1,2,3].map(i => (
              <div key={i} style={{ height: '90px', backgroundColor: 'var(--color-border)', borderRadius: 'var(--radius-lg)', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
            ))}
          </div>
        ) : filteredApplications.length === 0 ? (
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '48px 24px', borderRadius: 'var(--radius-lg)', textAlign: 'center', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
            <Inbox size={48} color="var(--color-border-hover)" style={{ marginBottom: '16px', opacity: 0.5 }} />
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>No applications found</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', margin: 0 }}>{filter === 'ALL' ? "You haven't applied to any jobs yet." : `You have no ${filter.toLowerCase()} applications.`}</p>
            {filter === 'ALL' && (
              <button onClick={() => navigate('/candidate/jobs')} className="btn btn-secondary" style={{ marginTop: '20px' }}>Explore Jobs</button>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredApplications.map((app) => {
              const statusColors = getStatusColor(app.status);
              return (
                <div 
                  key={app.id} 
                  className="card-hover" 
                  onClick={() => navigate(`/candidate/applications/${app.id}`)}
                  style={{ 
                    backgroundColor: 'var(--color-card-bg)', 
                    padding: '20px 24px', 
                    borderRadius: 'var(--radius-lg)', 
                    border: '1px solid var(--color-border)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between', 
                    gap: '24px', 
                    boxShadow: 'var(--shadow-sm)',
                    cursor: 'pointer',
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px', minWidth: '300px', flex: 1 }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--color-text-secondary)', fontWeight: 600, fontSize: '18px' }}>
                      {(app.job.company || 'C').charAt(0).toUpperCase()}
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>
                        {app.job.title}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                          <Briefcase size={14} /> {app.job.company}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                          <MapPin size={14} /> {app.job.location || 'Remote'}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                          <Calendar size={14} /> Applied: {new Date(app.appliedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                      <span className="badge" style={{ backgroundColor: statusColors.bg, color: statusColors.color, fontSize: '12px', fontWeight: 600, padding: '4px 10px' }}>
                        {formatStatus(app.status)}
                      </span>
                      {['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED'].includes(app.status) && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); setWithdrawModal({ isOpen: true, appId: app.id }); }} 
                          className="btn-ghost" 
                          style={{ color: 'var(--color-error)', fontSize: '12px', fontWeight: 500, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer' }}
                        >
                          Withdraw
                        </button>
                      )}
                    </div>
                    <ChevronRight size={20} color="var(--color-border-hover)" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal 
        isOpen={withdrawModal.isOpen} 
        onClose={() => setWithdrawModal({ isOpen: false, appId: null })}
        title="Withdraw Application"
      >
        <form onSubmit={handleWithdraw}>
          <p style={{ margin: '0 0 24px 0', fontSize: '14px', color: 'var(--color-text)', lineHeight: 1.5 }}>
            Are you sure you want to withdraw this application? This action cannot be undone, and you may not be able to reapply for this position.
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="button" onClick={() => setWithdrawModal({ isOpen: false, appId: null })} className="btn btn-ghost">Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--color-error)', color: '#fff' }}>Withdraw Application</button>
          </div>
        </form>
      </Modal>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }
      `}</style>
    </div>
  );
}
