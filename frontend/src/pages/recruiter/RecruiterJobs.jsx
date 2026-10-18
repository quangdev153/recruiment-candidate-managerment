import React, { useState, useEffect } from 'react';
import { recruiterService } from '../../services/recruiterService';
import { Plus, Edit2, ChevronRight, Users, MoreVertical } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function RecruiterJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await recruiterService.getJobs();
      const enhancedJobs = (Array.isArray(data) ? data : []).map(job => ({
        ...job,
        dateDisplay: job.createdAt || job.publishedAt || new Date().toISOString()
      }));
      enhancedJobs.sort((a, b) => new Date(b.dateDisplay) - new Date(a.dateDisplay));
      setJobs(enhancedJobs);
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setError('Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = statusFilter === 'All' ? jobs : jobs.filter(j => {
    if (statusFilter === 'Active') return j.status === 'PUBLISHED';
    if (statusFilter === 'Draft') return j.status === 'DRAFT';
    if (statusFilter === 'Closed') return j.status === 'CLOSED';
    return true;
  });

  if (loading) return <div style={{ padding: '24px', color: 'var(--color-text-muted)' }}>Loading jobs...</div>;

  return (
    <div className="recruiter-workspace">
      
      {/* Header aligned with Dashboard shell */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/recruiter/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Recruiter Space</Link>
            <ChevronRight size={12} /> Jobs
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>Jobs</h1>
            <p style={{ margin: 0, fontSize: '15px', color: 'var(--color-text-muted)' }}>Manage your job postings, track active roles, and edit drafts.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <Link to="/recruiter/jobs/create" className="btn btn-primary" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              <Plus size={16} /> Create Job
            </Link>
          </div>
        </div>
      </div>

      {error && (
        <div style={{ padding: '16px 20px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderRadius: 'var(--radius-md)', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>{error}</span>
          <button onClick={fetchJobs} className="btn" style={{ padding: '4px 10px', fontSize: '12px', border: '1px solid currentColor', background: 'transparent', color: 'inherit' }}>Retry</button>
        </div>
      )}
      
      {/* Filter Row */}
      <div style={{ display: 'flex', marginBottom: '20px' }}>
        <div style={{ display: 'flex', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '4px' }}>
          {['All', 'Active', 'Draft', 'Closed'].map(status => (
            <button 
              key={status}
              onClick={() => setStatusFilter(status)}
              style={{ 
                padding: '6px 16px', 
                fontSize: '13px', 
                fontWeight: 500, 
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: statusFilter === status ? 'var(--color-primary-soft)' : 'transparent',
                color: statusFilter === status ? 'var(--color-primary)' : 'var(--color-text-muted)',
                transition: 'all 0.2s ease'
              }}>
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Listing Collection - Dense List */}
      <div className="panel" style={{ backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        {filteredJobs.length === 0 ? (
          <div style={{ padding: '64px 32px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '14px' }}>
            No jobs found matching your criteria.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {/* Desktop Table Header */}
            <div className="job-list-header" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr auto', gap: '16px', padding: '12px 24px', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-subtle)', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <div>Job Title</div>
              <div>Status</div>
              <div>Location</div>
              <div>Type</div>
              <div>Posted / Created</div>
              <div style={{ textAlign: 'right', paddingRight: '40px' }}>Applicants</div>
            </div>
            
            {/* Job Rows */}
            {filteredJobs.map(job => {
              const isActive = job.status === 'PUBLISHED';
              return (
                <div 
                  key={job.id} 
                  className="job-row"
                  onClick={() => navigate(`/recruiter/jobs/${job.id}`)}
                  style={{ 
                    display: 'grid',
                    gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr auto',
                    gap: '16px',
                    padding: '16px 24px',
                    borderBottom: '1px solid var(--color-border)',
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease'
                  }}
                >
                  {/* Job Title */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{job.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>ID: {String(job.id).substring(0, 8)}</div>
                  </div>

                  {/* Status */}
                  <div>
                    <span style={{ 
                      padding: '4px 8px', 
                      borderRadius: 'var(--radius-sm)', 
                      fontSize: '11px', 
                      fontWeight: 600,
                      backgroundColor: isActive ? 'var(--color-success-bg)' : 'var(--color-primary-soft)',
                      color: isActive ? 'var(--color-success)' : 'var(--color-text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      {isActive ? 'Active' : job.status}
                    </span>
                  </div>

                  {/* Location */}
                  <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {job.location || 'Remote'}
                  </div>

                  {/* Type */}
                  <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {job.type || 'Full-time'}
                  </div>

                  {/* Posted Date */}
                  <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {new Date(job.dateDisplay).toLocaleDateString()}
                  </div>

                  {/* Applicants & Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', width: '60px', justifyContent: 'flex-end' }}>
                      <Users size={14} /> {job.applicantCount || job.applicationCount || 0}
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <button 
                        onClick={(e) => { e.stopPropagation(); navigate(`/recruiter/jobs/${job.id}/edit`); }}
                        className="btn btn-ghost btn-icon" 
                        style={{ color: 'var(--color-text-muted)' }}
                        title="Edit Job"
                      >
                        <Edit2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        .recruiter-workspace {
          width: 100%;
          max-width: 100%;
          margin: 0 auto;
          padding: 32px 40px;
          box-sizing: border-box;
        }

        .job-row:last-child {
          border-bottom: none !important;
        }

        .job-row:hover {
          background-color: var(--color-primary-soft);
        }

        /* Mobile overrides */
        @media (max-width: 992px) {
          .job-list-header {
            display: none !important;
          }
          
          .job-row {
            grid-template-columns: 1fr !important;
            grid-template-rows: auto;
            gap: 12px !important;
            align-items: flex-start !important;
            padding: 20px !important;
          }
          
          .job-row > div:nth-child(2) {
             /* Status */
             order: -1;
             margin-bottom: 4px;
          }

          .job-row > div:last-child {
            /* Applicants & Actions */
            justify-content: flex-start !important;
            margin-top: 8px;
            width: 100%;
          }

          .job-row > div:last-child > div:first-child {
            justify-content: flex-start !important;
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