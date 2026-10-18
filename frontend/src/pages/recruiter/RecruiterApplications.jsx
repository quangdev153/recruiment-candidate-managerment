import React, { useState, useEffect } from 'react';
import { recruiterService } from '../../services/recruiterService';
import { Briefcase, Eye, ChevronRight, Search, Filter, Mail, User } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const STAGES = ['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED', 'WITHDRAWN'];

const getStatusColor = (status) => {
  switch(status) {
    case 'SUBMITTED': return { bg: 'var(--color-info-bg)', color: 'var(--color-info)' };
    case 'UNDER_REVIEW': return { bg: '#cffafe', color: '#0891b2' }; 
    case 'SHORTLISTED': return { bg: 'var(--color-indigo-bg)', color: 'var(--color-indigo)' };
    case 'INTERVIEW': return { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' };
    case 'OFFER': return { bg: '#ede9fe', color: '#7c3aed' }; 
    case 'HIRED': return { bg: 'var(--color-success-bg)', color: 'var(--color-success)' };
    case 'REJECTED': return { bg: 'var(--color-error-bg)', color: 'var(--color-error)' };
    case 'WITHDRAWN': return { bg: 'var(--color-primary-soft)', color: 'var(--color-text-muted)' };
    default: return { bg: 'var(--color-primary-soft)', color: 'var(--color-text-secondary)' };
  }
};

export default function RecruiterApplications() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [search, setSearch] = useState('');
  const [jobFilter, setJobFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [appsData, jobsData] = await Promise.all([
        recruiterService.getApplications(),
        recruiterService.getJobs()
      ]);
      const safeApps = Array.isArray(appsData) ? appsData : [];
      const sorted = [...safeApps].sort((a, b) => new Date(b.appliedAt || b.createdAt || 0) - new Date(a.appliedAt || a.createdAt || 0));
      setApplications(sorted);
      setJobs(Array.isArray(jobsData) ? jobsData : []);
    } catch (e) {
      console.error(e);
      setError('Failed to load applications. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ padding: '24px 40px', color: 'var(--color-text-muted)' }}>Loading applications...</div>;

  // Apply filters
  let filteredApps = applications;
  if (jobFilter !== 'All') {
    filteredApps = filteredApps.filter(a => a.jobId === jobFilter || a.job?.id === jobFilter);
  }
  if (statusFilter !== 'All') {
    filteredApps = filteredApps.filter(a => a.status === statusFilter);
  }
  if (search.trim()) {
    const q = search.toLowerCase();
    filteredApps = filteredApps.filter(a => {
      const name = `${a.candidate?.firstName || ''} ${a.candidate?.lastName || ''}`.toLowerCase();
      return name.includes(q) || (a.candidate?.email && a.candidate.email.toLowerCase().includes(q));
    });
  }

  return (
    <div className="recruiter-workspace">
      
      {/* Header */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/recruiter/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Recruiter Space</Link>
            <ChevronRight size={12} /> Applications
          </span>
        </div>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>Applications</h1>
          <p style={{ margin: 0, fontSize: '15px', color: 'var(--color-text-muted)' }}>Review candidate submissions and manage recruitment progress.</p>
        </div>
      </div>

      {error ? (
        <div style={{ padding: '24px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>{error}</span>
          <button onClick={fetchData} className="btn" style={{ padding: '6px 12px', backgroundColor: 'transparent', border: '1px solid currentColor', color: 'inherit', borderRadius: 'var(--radius-sm)' }}>Retry</button>
        </div>
      ) : (
        <>
          {/* Filters */}
          <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '0 12px', flex: '1 1 300px', maxWidth: '400px' }}>
              <Search size={16} color="var(--color-text-muted)" />
              <input 
                type="text" 
                placeholder="Search candidate name or email..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ border: 'none', background: 'transparent', padding: '10px 12px', width: '100%', outline: 'none', fontSize: '14px', color: 'var(--color-text)' }}
              />
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '0 12px', flex: '1 1 200px', maxWidth: '300px' }}>
              <Briefcase size={16} color="var(--color-text-muted)" />
              <select 
                value={jobFilter}
                onChange={(e) => setJobFilter(e.target.value)}
                style={{ border: 'none', background: 'transparent', padding: '10px 12px', width: '100%', outline: 'none', fontSize: '14px', color: 'var(--color-text)', cursor: 'pointer' }}
              >
                <option value="All">All Jobs</option>
                {jobs.map(job => (
                  <option key={job.id} value={job.id}>{job.title}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '0 12px', flex: '1 1 150px', maxWidth: '250px' }}>
              <Filter size={16} color="var(--color-text-muted)" />
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ border: 'none', background: 'transparent', padding: '10px 12px', width: '100%', outline: 'none', fontSize: '14px', color: 'var(--color-text)', cursor: 'pointer' }}
              >
                <option value="All">All Statuses</option>
                {STAGES.map(stage => (
                  <option key={stage} value={stage}>{stage.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
          </div>
          
          {/* Applications List */}
          <div className="panel" style={{ backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
            {filteredApps.length === 0 ? (
              <div style={{ padding: '64px 32px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                <p style={{ fontSize: '15px', marginBottom: '16px' }}>No applications found matching your criteria.</p>
                {applications.length === 0 && (
                  <Link to="/recruiter/jobs" className="btn btn-primary" style={{ padding: '8px 16px', display: 'inline-flex' }}>
                    View Active Jobs
                  </Link>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {/* Desktop Header */}
                <div className="app-list-header" style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1.5fr 1fr auto', gap: '16px', padding: '12px 24px', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-subtle)', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <div>Candidate</div>
                  <div>Applied Job</div>
                  <div>Status</div>
                  <div>Date</div>
                  <div style={{ textAlign: 'right' }}>Actions</div>
                </div>

                {/* Rows */}
                {filteredApps.map(app => {
                  const statusColor = getStatusColor(app.status);
                  const candidateInitial = app.candidate?.firstName?.charAt(0) || 'C';
                  
                  return (
                    <div 
                      key={app.id} 
                      className="app-row"
                      onClick={() => navigate(`/recruiter/applications/${app.id}`)}
                      style={{ 
                        display: 'grid',
                        gridTemplateColumns: '2fr 2fr 1.5fr 1fr auto',
                        gap: '16px',
                        padding: '16px 24px',
                        borderBottom: '1px solid var(--color-border)',
                        alignItems: 'center',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s ease'
                      }}
                    >
                      {/* Candidate Name & Info */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 600, flexShrink: 0 }}>
                          {candidateInitial}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {app.candidate?.firstName} {app.candidate?.lastName}
                          </div>
                          {app.candidate?.email && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              <Mail size={12} /> {app.candidate.email}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Job */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-secondary)', fontSize: '14px', minWidth: 0 }}>
                        <Briefcase size={14} style={{ flexShrink: 0 }} /> 
                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{app.job?.title || 'Unknown Job'}</span>
                        {app.job?.status === 'CLOSED' && (
                          <span style={{ fontSize: '10px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', padding: '2px 6px', borderRadius: 'var(--radius-sm)', fontWeight: 600, flexShrink: 0 }}>Closed</span>
                        )}
                      </div>

                      {/* Status */}
                      <div>
                        <span style={{ 
                          backgroundColor: statusColor.bg, 
                          color: statusColor.color,
                          padding: '4px 8px', 
                          borderRadius: 'var(--radius-sm)', 
                          fontSize: '11px', 
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          display: 'inline-block'
                        }}>
                          {app.status.replace('_', ' ')}
                        </span>
                      </div>

                      {/* Date */}
                      <div style={{ color: 'var(--color-text-secondary)', fontSize: '13px' }}>
                        {new Date(app.appliedAt || app.createdAt || new Date()).toLocaleDateString()}
                      </div>

                      {/* Actions */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'flex-end' }}>
                        <button 
                          onClick={(e) => { e.stopPropagation(); navigate(`/recruiter/candidates/${app.candidateId || app.candidate?.id}`); }}
                          className="btn btn-ghost" 
                          style={{ color: 'var(--color-primary)', padding: '6px 12px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                          <User size={14} /> Profile
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      <style>{`
        .recruiter-workspace {
          width: 100%;
          max-width: 100%;
          margin: 0 auto;
          padding: 32px 40px;
          box-sizing: border-box;
        }

        .app-row:last-child {
          border-bottom: none !important;
        }

        .app-row:hover {
          background-color: var(--color-primary-soft);
        }

        /* Mobile overrides */
        @media (max-width: 992px) {
          .app-list-header {
            display: none !important;
          }
          
          .app-row {
            grid-template-columns: 1fr !important;
            grid-template-rows: auto;
            gap: 12px !important;
            align-items: flex-start !important;
            padding: 20px !important;
          }
          
          .app-row > div:nth-child(3) {
             /* Status */
             order: -1;
             margin-bottom: 4px;
          }

          .app-row > div:last-child {
            /* Actions */
            justify-content: flex-start !important;
            margin-top: 8px;
            width: 100%;
          }

          .recruiter-workspace {
            padding: 24px 20px;
          }
        }
        
        @media (max-width: 640px) {
          .recruiter-workspace {
            padding: 16px;
          }
        }
      `}</style>
    </div>
  );
}