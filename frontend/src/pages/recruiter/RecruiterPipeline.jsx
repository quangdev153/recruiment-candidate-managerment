import React, { useState, useEffect } from 'react';
import { recruiterService } from '../../services/recruiterService';
import { jobService } from '../../services/jobService';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronRight, Search, Filter } from 'lucide-react';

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

export default function RecruiterPipeline() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [jobFilter, setJobFilter] = useState('All');
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appsData, jobsData] = await Promise.all([
        recruiterService.getAllApplications(),
        jobService.getJobs()
      ]);
      setApplications(appsData);
      setJobs(jobsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const moveApplication = async (appId, newStage) => {
    try {
      await recruiterService.updateApplicationStatus(appId, newStage);
      fetchData(); // Refresh to reflect history & strict states
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div style={{ padding: '24px', color: 'var(--color-text-muted)' }}>Loading pipeline...</div>;

  // Apply filters
  let filteredApps = applications;
  if (jobFilter !== 'All') {
    filteredApps = filteredApps.filter(a => a.jobId === jobFilter);
  }
  if (search.trim()) {
    const q = search.toLowerCase();
    filteredApps = filteredApps.filter(a => {
      const name = `${a.candidate?.firstName || ''} ${a.candidate?.lastName || ''}`.toLowerCase();
      return name.includes(q);
    });
  }

  const grouped = STAGES.reduce((acc, stage) => {
    acc[stage] = filteredApps.filter(a => a.status === stage);
    return acc;
  }, {});

  return (
    <div className="recruiter-workspace" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            Recruiter Space <ChevronRight size={12} /> Pipeline
          </span>
        </div>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>Pipeline</h1>
          <p style={{ margin: 0, fontSize: '15px', color: 'var(--color-text-muted)' }}>Track applications across hiring stages.</p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '0 12px', flex: '1 1 300px', maxWidth: '400px' }}>
          <Search size={16} color="var(--color-text-muted)" />
          <input 
            type="text" 
            placeholder="Search candidate..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ border: 'none', background: 'transparent', padding: '10px 12px', width: '100%', outline: 'none', fontSize: '14px', color: 'var(--color-text)' }}
          />
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '0 12px', flex: '1 1 200px', maxWidth: '300px' }}>
          <Filter size={16} color="var(--color-text-muted)" />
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
      </div>
      
      {/* Kanban Board */}
      <div className="pipeline-board">
        {STAGES.map(stage => {
          const colors = getStatusColor(stage);
          const stageApps = grouped[stage];
          return (
            <div key={stage} className="stage-column" style={{ backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-lg)', padding: '16px', display: 'flex', flexDirection: 'column', border: '1px solid var(--color-border)' }}>
              <div style={{ margin: '0 0 16px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: colors.color }}></span>
                  {stage.replace('_', ' ')}
                </h3>
                <span style={{ backgroundColor: 'var(--color-border)', color: 'var(--color-text-secondary)', padding: '2px 8px', borderRadius: 'var(--radius-pill)', fontSize: '12px', fontWeight: 600 }}>{stageApps.length}</span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {stageApps.length === 0 ? (
                  <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '13px', fontStyle: 'italic', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--color-border)' }}>
                    No candidates
                  </div>
                ) : (
                  stageApps.map(app => (
                  <div 
                    key={app.id} 
                    className="card-hover" 
                    onClick={() => navigate(`/recruiter/applications/${app.id}`)}
                    style={{ backgroundColor: 'var(--color-card-bg)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '12px' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text)', marginBottom: '4px' }}>{app.candidate?.firstName} {app.candidate?.lastName}</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{app.job?.title}</span>
                          {app.job?.status === 'CLOSED' && (
                            <span style={{ fontSize: '10px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', padding: '2px 6px', borderRadius: 'var(--radius-sm)', fontWeight: 600, flexShrink: 0 }}>Closed</span>
                          )}
                        </div>
                      </div>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600, flexShrink: 0 }}>
                        {app.candidate?.firstName?.charAt(0) || 'C'}
                      </div>
                    </div>
                    
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                      <span>Applied: {new Date(app.createdAt || new Date()).toLocaleDateString()}</span>
                      <Link 
                        to={`/recruiter/candidates/${app.candidateId || app.candidate?.id}`}
                        onClick={(e) => e.stopPropagation()}
                        style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 500 }}
                      >
                        Profile
                      </Link>
                    </div>

                    {/* Action */}
                    <div onClick={(e) => e.stopPropagation()}>
                      {(() => {
                        const availableTransitions = recruiterService.getAvailableTransitions(stage);
                        if (availableTransitions.length > 0) {
                          return (
                            <select 
                              className="input-soft"
                              value={stage} 
                              onChange={(e) => {
                                if (e.target.value !== stage) {
                                  moveApplication(app.id, e.target.value);
                                }
                              }}
                              style={{ width: '100%', padding: '6px 10px', fontSize: '12px', height: 'auto', cursor: 'pointer', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-subtle)', color: 'var(--color-text-secondary)' }}
                            >
                              <option value={stage} disabled>{stage.replace('_', ' ')}</option>
                              {availableTransitions.map(s => (
                                <option key={s} value={s}>Move to {s.replace('_', ' ')}</option>
                              ))}
                            </select>
                          );
                        } else {
                          return <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontStyle: 'italic', padding: '6px 0', textAlign: 'center', backgroundColor: 'var(--color-primary-soft)', borderRadius: 'var(--radius-sm)' }}>Terminal Stage</div>;
                        }
                      })()}
                    </div>
                  </div>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>

      <style>{`
        .recruiter-workspace {
          width: 100%;
          max-width: 100%;
          margin: 0 auto;
          padding: 32px 40px;
          box-sizing: border-box;
        }

        .pipeline-board {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }

        .stage-column {
          align-self: start;
        }

        @media (max-width: 1399px) {
          .pipeline-board {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        @media (max-width: 991px) {
          .pipeline-board {
            grid-template-columns: repeat(2, 1fr);
          }
          .recruiter-workspace {
            padding: 24px 20px;
          }
        }
        
        @media (max-width: 767px) {
          .pipeline-board {
            grid-template-columns: 1fr;
          }
          .recruiter-workspace {
            padding: 16px;
          }
        }
      `}</style>
    </div>
  );
}