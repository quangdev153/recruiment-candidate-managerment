import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import { candidateService } from '../../services/candidateService';
import { Search, MapPin, DollarSign, Bookmark, Filter, ChevronRight, Briefcase } from 'lucide-react';

export default function CandidateJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savedJobIds, setSavedJobIds] = useState(new Set());
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    keyword: '',
    location: '',
    type: '',
    experienceLevel: '',
  });

  // Load candidate's saved job IDs for bookmark status
  useEffect(() => {
    candidateService.getSavedJobs().then(saved => {
      const ids = new Set(saved.map(s => s.id || s.jobId?._id || s.jobId));
      setSavedJobIds(ids);
    }).catch(() => {});
  }, []);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await jobService.getJobs(filters);
      setJobs(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Error fetching jobs:', e);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchJobs();
    }, 400);
    return () => clearTimeout(delayDebounceFn);
  }, [filters, fetchJobs]);

  const handleReset = () => {
    setFilters({
      keyword: '',
      location: '',
      type: '',
      experienceLevel: '',
    });
  };

  const handleToggleSave = async (e, jobId) => {
    e.stopPropagation();
    try {
      if (savedJobIds.has(jobId)) {
        await candidateService.removeSavedJob(jobId);
        setSavedJobIds(prev => {
          const next = new Set(prev);
          next.delete(jobId);
          return next;
        });
      } else {
        await candidateService.saveJob(jobId);
        setSavedJobIds(prev => new Set([...prev, jobId]));
      }
    } catch (err) {
      console.error('Error toggling saved job:', err);
    }
  };

  const formatEmploymentType = (type) => {
    if (!type) return 'Full-time';
    return type.replace('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  };

  return (
    <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%' }}>
      
      {/* Top Banner (Matches Dashboard Shell) */}
      <section style={{ width: '100%', backgroundColor: 'transparent', padding: '24px 32px 16px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            Candidate Space <ChevronRight size={12} /> Find Jobs
          </span>
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 600, margin: '4px 0 0 0', color: 'var(--color-text)' }}>
          Find Jobs
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', margin: 0 }}>
          Discover opportunities that match your skills and career goals.
        </p>
      </section>

      <div style={{ width: '100%', padding: '16px 32px 32px', minWidth: 0 }}>
        
        {/* Compact Filters Section */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '32px', alignItems: 'center' }}>
          
          <div style={{ flex: '1 1 300px', position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search style={{ position: 'absolute', left: '14px', color: 'var(--color-text-muted)' }} size={16} />
            <input 
              type="text" 
              placeholder="Search by job title or keyword..." 
              value={filters.keyword}
              onChange={e => setFilters({...filters, keyword: e.target.value})}
              style={{ 
                width: '100%', 
                padding: '10px 14px 10px 38px', 
                borderRadius: 'var(--radius-md)', 
                border: '1px solid var(--color-border)', 
                backgroundColor: 'var(--color-card-bg)',
                fontSize: '14px',
                color: 'var(--color-text)',
                outline: 'none',
                boxShadow: 'var(--shadow-sm)'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <select 
              value={filters.location} 
              onChange={e => setFilters({...filters, location: e.target.value})}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', fontSize: '13px', color: 'var(--color-text)', outline: 'none', cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}
            >
              <option value="">Any Location</option>
              <option value="Hà Nội">Hà Nội</option>
              <option value="Hồ Chí Minh">Hồ Chí Minh</option>
              <option value="Da Nang">Đà Nẵng</option>
              <option value="Remote">Remote</option>
            </select>
            
            <select 
              value={filters.type} 
              onChange={e => setFilters({...filters, type: e.target.value})}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', fontSize: '13px', color: 'var(--color-text)', outline: 'none', cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}
            >
              <option value="">Any Type</option>
              <option value="FULL_TIME">Full-time</option>
              <option value="PART_TIME">Part-time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
            </select>

            <select 
              value={filters.experienceLevel} 
              onChange={e => setFilters({...filters, experienceLevel: e.target.value})}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', fontSize: '13px', color: 'var(--color-text)', outline: 'none', cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}
            >
              <option value="">Any Experience</option>
              <option value="ENTRY_LEVEL">Junior / Entry</option>
              <option value="MID_LEVEL">Mid-level</option>
              <option value="SENIOR">Senior</option>
              <option value="LEAD">Lead</option>
            </select>

            {(filters.keyword || filters.location || filters.type || filters.experienceLevel) && (
              <button 
                onClick={handleReset} 
                className="btn btn-ghost" 
                style={{ fontSize: '13px', color: 'var(--color-text-muted)', padding: '0 12px' }}
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="jobs-grid" style={{ width: '100%' }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ height: '220px', backgroundColor: 'var(--color-border)', borderRadius: 'var(--radius-lg)', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '48px 24px', borderRadius: 'var(--radius-lg)', textAlign: 'center', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
            <Filter size={48} color="var(--color-border-hover)" style={{ marginBottom: '16px', opacity: 0.5 }} />
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>No jobs found</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', margin: 0 }}>Try adjusting your filters to discover more opportunities.</p>
            <button onClick={handleReset} className="btn btn-secondary" style={{ marginTop: '20px' }}>Clear Filters</button>
          </div>
        ) : (
          <div className="jobs-grid" style={{ width: '100%' }}>
            {jobs.map(job => {
              const isSaved = savedJobIds.has(job.id);
              const companyName = job.company?.name || (typeof job.company === 'string' ? job.company : '') || 'Unknown Company';
              return (
                <div 
                  key={job.id} 
                  className="card-hover" 
                  onClick={() => navigate(`/candidate/jobs/${job.id}`)}
                  style={{ backgroundColor: 'var(--color-card-bg)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, boxShadow: 'var(--shadow-sm)', cursor: 'pointer' }}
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
                      onClick={(e) => handleToggleSave(e, job.id)} 
                      className="btn-ghost" 
                      style={{ padding: '4px', border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 'var(--radius-sm)', color: isSaved ? 'var(--color-accent-teal)' : 'var(--color-text-muted)' }}
                      title={isSaved ? 'Remove from saved' : 'Save job'}
                    >
                      <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{job.title}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                        <MapPin size={14} /> {job.location || 'Remote'}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                        <Briefcase size={14} /> {formatEmploymentType(job.employmentType || job.type)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-success)', fontWeight: 500, marginTop: '2px' }}>
                      <DollarSign size={14} /> {job.salaryMin ? `${job.salaryMin.toLocaleString()} - ${job.salaryMax ? job.salaryMax.toLocaleString() : ''} ${job.currency || 'USD'}` : 'Competitive'}
                    </div>
                  </div>

                  <div style={{ marginTop: 'auto', paddingTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      Posted {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'Recently'}
                    </span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); navigate(`/candidate/jobs/${job.id}`); }}
                      className="btn btn-secondary" 
                      style={{ padding: '6px 16px', fontSize: '13px' }}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      <style>{`
        .jobs-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }
        @media (min-width: 1024px) {
          .jobs-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }
      `}</style>
    </div>
  );
}
