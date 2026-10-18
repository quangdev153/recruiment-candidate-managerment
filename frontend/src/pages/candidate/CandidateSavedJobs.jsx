import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { candidateService } from '../../services/candidateService';
import { MapPin, DollarSign, Bookmark, ChevronRight } from 'lucide-react';

export default function CandidateSavedJobs() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    setLoading(true);
    try {
      const jobs = await candidateService.getSavedJobs();
      setSavedJobs(Array.isArray(jobs) ? jobs : []);
    } catch (e) {
      console.error('Error fetching saved jobs:', e);
      setSavedJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUnsave = async (e, jobId) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      await candidateService.removeSavedJob(jobId);
      // Synchronize state immediately
      setSavedJobs(prev => prev.filter(j => j.id !== jobId && j.jobId?._id !== jobId));
    } catch (e) {
      console.error('Error removing saved job:', e);
      alert(e.message || 'Failed to remove saved job');
    }
  };

  const formatEmploymentType = (type) => {
    if (!type) return 'Full-time';
    return type.replace('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  };

  const formatExperienceLevel = (level) => {
    if (!level) return 'Mid-level';
    return level.replace('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  };

  return (
    <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%' }}>
      
      {/* Top Banner Shell */}
      <section style={{ width: '100%', backgroundColor: 'transparent', padding: '24px 32px 16px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/candidate" style={{ color: 'inherit', textDecoration: 'none' }}>Candidate Space</Link> 
            <ChevronRight size={12} /> 
            Saved Jobs
          </span>
        </div>
        
        <h1 style={{ fontSize: '28px', fontWeight: 600, margin: '4px 0 0 0', color: 'var(--color-text)' }}>
          Saved Jobs
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', margin: 0 }}>
          Review the roles you've bookmarked for later.
        </p>
      </section>

      <div style={{ width: '100%', padding: '16px 32px 48px', minWidth: 0 }}>
        
        {loading ? (
          <div className="saved-jobs-grid">
            {[1,2,3].map(i => (
              <div key={i} style={{ height: '220px', backgroundColor: 'var(--color-border)', borderRadius: 'var(--radius-lg)', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
            ))}
          </div>
        ) : savedJobs.length === 0 ? (
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '48px 24px', borderRadius: 'var(--radius-lg)', textAlign: 'center', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--color-border)', marginBottom: '20px' }}>
              <Bookmark size={32} color="var(--color-text-muted)" />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>No saved jobs</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', margin: '0 0 24px 0' }}>You haven't bookmarked any jobs yet.</p>
            <button 
              onClick={() => navigate('/candidate/jobs')} 
              className="btn btn-secondary"
            >
              Explore Jobs
            </button>
          </div>
        ) : (
          <div className="saved-jobs-grid" style={{ width: '100%' }}>
            {savedJobs.map(savedItem => {
              const job = savedItem.job || savedItem;
              const jobId = savedItem.id || job._id || job.id;
              const companyName = savedItem.company || job.company?.name || (typeof job.company === 'string' ? job.company : '') || 'Company';
              
              return (
                <div 
                  key={jobId} 
                  onClick={() => navigate(`/candidate/jobs/${jobId}`)}
                  className="card-hover" 
                  style={{ 
                    backgroundColor: 'var(--color-card-bg)', 
                    padding: '20px', 
                    borderRadius: 'var(--radius-lg)', 
                    border: '1px solid var(--color-border)', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '16px', 
                    minWidth: 0, 
                    boxShadow: 'var(--shadow-sm)',
                    cursor: 'pointer'
                  }}
                >
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                       <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--color-text-secondary)', fontWeight: 600, fontSize: '12px' }}>
                         {companyName.charAt(0).toUpperCase()}
                       </div>
                       <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                         {companyName}
                       </span>
                    </div>
                    <button 
                      onClick={(e) => handleUnsave(e, jobId)}
                      className="btn-ghost" 
                      style={{ padding: '4px', border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 'var(--radius-sm)', color: 'var(--color-accent-teal)' }}
                      title="Remove from saved jobs"
                    >
                      <Bookmark size={16} fill="currentColor" />
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {job.title}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <MapPin size={14} /> {job.location || 'Remote'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-success)', fontWeight: 500, marginTop: '2px' }}>
                      <DollarSign size={14} /> {job.salaryMin ? `${job.salaryMin.toLocaleString()} - ${job.salaryMax ? job.salaryMax.toLocaleString() : ''} ${job.currency || 'USD'}` : 'Competitive'}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: 'auto', paddingTop: '8px' }}>
                    {(job.employmentType || job.type) && (
                      <span className="badge" style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text-secondary)' }}>
                        {formatEmploymentType(job.employmentType || job.type)}
                      </span>
                    )}
                    {job.experienceLevel && (
                      <span className="badge" style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text-secondary)' }}>
                        {formatExperienceLevel(job.experienceLevel)}
                      </span>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        .saved-jobs-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }
        @media (min-width: 1024px) {
          .saved-jobs-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }
      `}</style>
    </div>
  );
}
