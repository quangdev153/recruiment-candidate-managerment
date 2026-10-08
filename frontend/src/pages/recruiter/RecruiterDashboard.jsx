import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { recruiterService } from '../../services/recruiterService';
import { jobService } from '../../services/jobService';
import { Briefcase, FileText, CheckCircle, Users, Calendar, Clock, Plus, ChevronRight, BarChart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const getStageColor = (status) => {
  if (!status) return { bg: 'var(--color-primary-soft)', color: 'var(--color-text-secondary)' };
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

const STAGES = ['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'];

export default function RecruiterDashboard() {
  const [stats, setStats] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [pipelineSnapshot, setPipelineSnapshot] = useState({});
  const [interviews, setInterviews] = useState([]);
  const [activeJobs, setActiveJobs] = useState([]);
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // 1. KPIs
      const dashboardStats = await recruiterService.getDashboardStats();
      setStats(dashboardStats);

      // 2. All Applications
      const allApps = await recruiterService.getAllApplications();
      
      // Calculate Pipeline Snapshot
      const pCounts = {};
      allApps.forEach(a => {
        pCounts[a.status] = (pCounts[a.status] || 0) + 1;
      });
      setPipelineSnapshot(pCounts);

      // Recent Applications (Top 5)
      const sortedApps = [...allApps].sort((a, b) => new Date(b.appliedAt || 0) - new Date(a.appliedAt || 0));
      setRecentApps(sortedApps.slice(0, 5));

      // 3. Active Jobs
      const jobs = await jobService.getJobs();
      const published = jobs.filter(j => j.status === 'PUBLISHED');
      published.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      
      // Attach applicant counts to jobs
      const jobsWithCounts = published.slice(0, 5).map(job => {
        const count = allApps.filter(a => a.jobId === job.id).length;
        return { ...job, applicantCount: count };
      });
      setActiveJobs(jobsWithCounts);

      // 4. Upcoming Interviews
      const intsText = localStorage.getItem('interviews');
      const ints = intsText ? JSON.parse(intsText) : [];
      const upcoming = ints.filter(i => i.status === 'SCHEDULED' || new Date(i.date) > new Date());
      upcoming.sort((a, b) => new Date(a.date) - new Date(b.date));
      
      const enrichedInterviews = upcoming.slice(0, 5).map(i => {
        const app = allApps.find(a => a.jobId === i.jobId && a.candidateId === i.candidateId) || {};
        return { ...i, candidate: app.candidate || { firstName: 'Unknown', lastName: '' }, job: app.job || { title: 'Unknown Role' } };
      });
      setInterviews(enrichedInterviews);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ padding: '24px', color: 'var(--color-text-muted)' }}>Loading dashboard...</div>;

  return (
    <div className="recruiter-workspace">
      
      {/* Header */}
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 4px 0' }}>Overview</h1>
          <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', margin: 0 }}>Good morning, {user?.profile?.firstName || 'Recruiter'}. Here's what needs your attention today.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/recruiter/applications" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>
            View All Applications
          </Link>
          <Link to="/recruiter/jobs/create" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={16} /> Create Job
          </Link>
        </div>
      </div>
      
      {/* KPI Row - Compact Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '16px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Briefcase size={20}/>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-muted)' }}>Active Jobs</span>
            <span style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1, marginTop: '4px' }}>{stats.activeJobs}</span>
          </div>
        </div>
        
        <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '16px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-indigo-bg)', color: 'var(--color-indigo)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FileText size={20}/>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-muted)' }}>Total Applications</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '4px' }}>
              <span style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1 }}>{stats.totalApps}</span>
              <span style={{ fontSize: '11px', color: 'var(--color-success)', fontWeight: 500 }}>+{stats.newApps} new</span>
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '16px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={20}/>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-muted)' }}>Shortlisted</span>
            <span style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1, marginTop: '4px' }}>{stats.shortlisted}</span>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '16px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle size={20}/>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-muted)' }}>Hired</span>
            <span style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1, marginTop: '4px' }}>{stats.hired}</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="recruiter-dashboard-grid">
        
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Recent Applications Panel */}
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Recent Applications</h2>
              <Link to="/recruiter/applications" className="panel-link">View all</Link>
            </div>
            <div className="panel-body">
              {recentApps.length === 0 ? (
                <div className="empty-state">No recent applications.</div>
              ) : (
                <div className="list-group">
                  {recentApps.map(app => (
                    <div key={app.id} className="list-item" onClick={() => navigate(`/recruiter/applications/${app.id}`)}>
                      <div className="list-item-main">
                        <div className="list-item-title">{app.candidate?.firstName} {app.candidate?.lastName}</div>
                        <div className="list-item-subtitle">{app.job?.title}</div>
                      </div>
                      <div className="list-item-side">
                        <span className="badge-compact" style={{ backgroundColor: getStageColor(app.status).bg, color: getStageColor(app.status).color }}>
                          {app.status?.replace('_', ' ')}
                        </span>
                        <div className="list-item-meta">{new Date(app.appliedAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Interviews Panel */}
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Upcoming Interviews</h2>
              <Link to="/recruiter/interviews" className="panel-link">View all</Link>
            </div>
            <div className="panel-body">
              {interviews.length === 0 ? (
                <div className="empty-state">No upcoming interviews.</div>
              ) : (
                <div className="list-group">
                  {interviews.map(interview => (
                    <div key={interview.id} className="list-item" onClick={() => navigate('/recruiter/interviews')}>
                      <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', flexShrink: 0, marginRight: '12px' }}>
                        <Calendar size={16} />
                      </div>
                      <div className="list-item-main">
                        <div className="list-item-title">{interview.candidate?.firstName} {interview.candidate?.lastName}</div>
                        <div className="list-item-subtitle">{interview.job?.title}</div>
                      </div>
                      <div className="list-item-side" style={{ alignItems: 'flex-end' }}>
                        <div className="list-item-title" style={{ fontSize: '13px' }}>{new Date(interview.date).toLocaleDateString()}</div>
                        <div className="list-item-meta" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={12} /> {new Date(interview.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Pipeline Snapshot Panel */}
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Pipeline Snapshot</h2>
              <Link to="/recruiter/pipeline" className="panel-link">View pipeline</Link>
            </div>
            <div className="panel-body" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {STAGES.map(stage => {
                  const count = pipelineSnapshot[stage] || 0;
                  const maxCount = Math.max(...Object.values(pipelineSnapshot), 1);
                  const percentage = `${(count / maxCount) * 100}%`;
                  const colors = getStageColor(stage);
                  
                  return (
                    <div key={stage} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '110px', fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', flexShrink: 0 }}>
                        {stage.replace('_', ' ')}
                      </div>
                      <div style={{ flex: 1, height: '6px', backgroundColor: 'var(--color-border)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: percentage, height: '100%', backgroundColor: colors.color, borderRadius: '3px' }} />
                      </div>
                      <div style={{ width: '24px', fontSize: '13px', fontWeight: 600, color: 'var(--color-text)', textAlign: 'right' }}>
                        {count}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Jobs Panel */}
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Active Jobs</h2>
              <Link to="/recruiter/jobs" className="panel-link">View all</Link>
            </div>
            <div className="panel-body">
              {activeJobs.length === 0 ? (
                <div className="empty-state">No active jobs.</div>
              ) : (
                <div className="list-group">
                  {activeJobs.map(job => (
                    <div key={job.id} className="list-item" onClick={() => navigate(`/recruiter/jobs/${job.id}`)}>
                      <div className="list-item-main">
                        <div className="list-item-title">{job.title}</div>
                        <div className="list-item-meta">{job.location} • Posted {new Date(job.createdAt).toLocaleDateString()}</div>
                      </div>
                      <div className="list-item-side">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-secondary)', fontSize: '13px', fontWeight: 500 }}>
                          <Users size={14} /> {job.applicantCount || 0}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

      <style>{`
        .recruiter-workspace {
          width: 100%;
          max-width: 100%;
          margin: 0 auto;
          padding: 32px 40px;
          box-sizing: border-box;
        }

        .recruiter-dashboard-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr);
          gap: 24px;
        }
        
        .panel {
          background-color: var(--color-card-bg);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-sm);
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid var(--color-border);
        }

        .panel-title {
          font-size: 15px;
          font-weight: 600;
          color: var(--color-text);
          margin: 0;
        }

        .panel-link {
          font-size: 13px;
          color: var(--color-primary);
          text-decoration: none;
          font-weight: 500;
        }
        .panel-link:hover {
          text-decoration: underline;
        }

        .panel-body {
          display: flex;
          flex-direction: column;
        }

        .empty-state {
          padding: 32px 20px;
          text-align: center;
          color: var(--color-text-muted);
          font-size: 14px;
        }

        .list-group {
          display: flex;
          flex-direction: column;
        }

        .list-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid var(--color-border);
          cursor: pointer;
          transition: background-color 0.2s ease;
        }
        .list-item:last-child {
          border-bottom: none;
        }
        .list-item:hover {
          background-color: var(--color-primary-soft);
        }

        .list-item-main {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
          min-width: 0;
        }

        .list-item-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--color-text);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .list-item-subtitle {
          font-size: 13px;
          color: var(--color-text-secondary);
        }

        .list-item-meta {
          font-size: 12px;
          color: var(--color-text-muted);
        }

        .list-item-side {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 6px;
          flex-shrink: 0;
          margin-left: 16px;
        }

        .badge-compact {
          padding: 4px 8px;
          border-radius: var(--radius-sm);
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        @media (max-width: 992px) {
          .recruiter-dashboard-grid {
            grid-template-columns: 1fr;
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