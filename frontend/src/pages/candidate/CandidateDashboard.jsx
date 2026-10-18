import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { candidateService } from '../../services/candidateService';
import { notificationService } from '../../services/notificationService';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bookmark, Calendar, CheckCircle2,
  Video, FileText, UploadCloud, ChevronRight,
  MapPin, Clock, DollarSign, Bell, ArrowRight,
  Briefcase, Search, Sparkles
} from 'lucide-react';

export default function CandidateDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [data, setData] = useState({
    profile: null,
    primaryCv: null,
    stats: { completion: 0, totalApps: 0, activeApps: 0, upcomingInterviews: 0, totalSavedJobs: 0 },
    upcomingInterview: null,
    recentApps: [],
    recommendedJobs: [],
    recentAlerts: []
  });

  const [loading, setLoading] = useState(true);
  const [completionWidth, setCompletionWidth] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!loading && data.stats.completion > 0) {
      setTimeout(() => setCompletionWidth(data.stats.completion), 100);
    }
  }, [loading, data.stats.completion]);

  const fetchData = async () => {
    try {
      const [dashboard, profile, recommendedJobs, cvs, nots] = await Promise.all([
        candidateService.getDashboard(),
        candidateService.getProfile().catch(() => null),
        candidateService.getRecommendedJobs(3).catch(() => []),
        candidateService.getCVs().catch(() => []),
        notificationService.getMyNotifications(user?.id).catch(() => []),
      ]);

      const primaryCv = (cvs || []).find(c => c.isPrimary) || (cvs || [])[0] || null;
      const upcoming = (dashboard?.upcomingInterviewList && dashboard.upcomingInterviewList[0]) || null;
      const recentApps = Array.isArray(dashboard?.recentApplications) ? dashboard.recentApplications.slice(0, 3) : [];
      const recentAlerts = Array.isArray(nots) ? nots.slice(0, 4) : [];

      setData({
        profile,
        primaryCv,
        stats: {
          completion: candidateService.calculateCompletion(profile),
          totalApps: dashboard?.totalApplications ?? 0,
          activeApps: dashboard?.activeApplications ?? 0,
          upcomingInterviews: dashboard?.upcomingInterviews ?? 0,
          totalSavedJobs: dashboard?.totalSavedJobs ?? 0,
        },
        upcomingInterview: upcoming,
        recentApps,
        recommendedJobs,
        recentAlerts
      });
    } catch (e) {
      console.error('Error loading candidate dashboard:', e);
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return '';
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  if (loading) return <div style={{ padding: '24px', color: 'var(--color-text-muted)' }}>Loading your dashboard...</div>;

  const { profile, primaryCv, stats, upcomingInterview, recentApps, recommendedJobs, recentAlerts } = data;
  const fullName = profile ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim() : '';

  const getStatusColor = (status) => {
    switch(status) {
      case 'SUBMITTED': return { bg: 'var(--color-info-bg)', color: 'var(--color-info)' };
      case 'UNDER_REVIEW': return { bg: 'var(--color-info-bg)', color: 'var(--color-info)' };
      case 'SHORTLISTED': return { bg: 'var(--color-indigo-bg)', color: 'var(--color-indigo)' };
      case 'INTERVIEW': return { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' };
      case 'OFFER': return { bg: 'var(--color-success-bg)', color: 'var(--color-success)' };
      case 'HIRED': return { bg: 'var(--color-success-bg)', color: 'var(--color-success)' };
      case 'REJECTED': return { bg: 'var(--color-error-bg)', color: 'var(--color-error)' };
      case 'WITHDRAWN': return { bg: 'var(--color-bg)', color: 'var(--color-text-muted)' };
      default: return { bg: 'var(--color-primary-soft)', color: 'var(--color-text-secondary)' };
    }
  };

  return (
    <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%' }}>
      
      {/* Dynamic Top Banner */}
      <section style={{ width: '100%', backgroundColor: 'transparent', padding: '24px 32px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', minWidth: 0 }}>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
              Candidate Space <ChevronRight size={12} /> Dashboard
            </span>
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 600, margin: '4px 0 0 0', color: 'var(--color-text)' }}>
            Welcome back, {fullName || user?.email || 'Candidate'}
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', margin: 0 }}>
            {profile?.headline || 'Job Seeker'} • {profile?.location || 'Location not set'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          <Link to="/candidate/jobs" className="btn btn-secondary">
            <Search size={16} /> Explore Jobs
          </Link>
          <Link to="/candidate/profile" className="btn btn-primary">
            Update Profile
          </Link>
        </div>
        
      </section>

      <div style={{ width: '100%', padding: '16px 32px 32px', minWidth: 0 }}>
        
        {/* Metric KPIs Bento Row */}
        <div className="stat-grid" style={{ display: 'grid', gap: '16px', marginBottom: '24px', width: '100%' }}>
          
          <div className="card-hover" style={{ backgroundColor: 'var(--color-card-bg)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0, boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Briefcase size={20} color="var(--color-text-secondary)" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-muted)' }}>Active Applications</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '2px' }}>
                <span style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1 }}>{stats.activeApps}</span>
                <span style={{ fontSize: '12px', color: 'var(--color-success)', fontWeight: 500 }}>In progress</span>
              </div>
            </div>
          </div>

          <div className="card-hover" style={{ backgroundColor: 'var(--color-card-bg)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0, boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Calendar size={20} color="var(--color-text-secondary)" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-muted)' }}>Upcoming Interviews</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '2px' }}>
                <span style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1 }}>{stats.upcomingInterviews}</span>
                <span style={{ fontSize: '12px', color: 'var(--color-accent-teal)', fontWeight: 500 }}>Scheduled</span>
              </div>
            </div>
          </div>

          <div className="card-hover" style={{ backgroundColor: 'var(--color-card-bg)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0, boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Bookmark size={20} color="var(--color-text-secondary)" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-muted)' }}>Saved Jobs</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '2px' }}>
                <span style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1 }}>{stats.totalSavedJobs}</span>
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500 }}>Bookmarked</span>
              </div>
            </div>
          </div>

          <div className="card-hover" style={{ backgroundColor: 'var(--color-card-bg)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0, boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <CheckCircle2 size={20} color="var(--color-accent-teal)" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-muted)' }}>Profile Strength</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '2px' }}>
                <span style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1 }}>{stats.completion}%</span>
                <span style={{ fontSize: '12px', color: 'var(--color-accent-teal)', fontWeight: 500 }}>Completed</span>
              </div>
            </div>
          </div>

        </div>

        {/* Primary Dashboard Layout: 2-Column Split */}
        <div className="dashboard-main-grid" style={{ width: '100%', minWidth: 0 }}>
          
          {/* LEFT MAIN WORKFLOW COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 }}>
            
            {/* Highlighted Upcoming Interview */}
            {upcomingInterview && (
              <div style={{ backgroundColor: 'var(--color-primary)', borderRadius: 'var(--radius-lg)', color: '#ffffff', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: 'var(--shadow-md)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.1)', color: '#e2e8f0', letterSpacing: '0.5px' }}>
                        {upcomingInterview.type === 'ONLINE' ? 'Online Video Call' : 'On-site Interview'}
                      </span>
                    </div>
                    <div style={{ fontSize: '13px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Clock size={14} /> {new Date(upcomingInterview.scheduledAt || upcomingInterview.date).toLocaleDateString()} at {new Date(upcomingInterview.scheduledAt || upcomingInterview.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 600, margin: 0, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {upcomingInterview.job?.title || upcomingInterview.title || 'Scheduled Interview'}
                    </h2>
                    <span style={{ fontSize: '15px', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {upcomingInterview.company || upcomingInterview.job?.company?.name || 'Company'} • {upcomingInterview.location || (upcomingInterview.type === 'ONLINE' ? 'Online' : 'Onsite')}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingTop: '8px', flexWrap: 'wrap' }}>
                    {upcomingInterview.type === 'ONLINE' && upcomingInterview.meetingLink ? (
                      <a href={upcomingInterview.meetingLink} target="_blank" rel="noreferrer" className="btn" style={{ backgroundColor: 'var(--color-accent-teal)', color: '#ffffff' }}>
                        <Video size={16} /> Join Online Interview
                      </a>
                    ) : (
                      <Link to="/candidate/interviews" className="btn" style={{ backgroundColor: 'var(--color-accent-teal)', color: '#ffffff' }}>
                        View Interview Details
                      </Link>
                    )}
                  </div>

                </div>
              </div>
            )}

            {/* Active Applications Tracker */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>Recent Applications</h2>
                <Link to="/candidate/applications" className="btn btn-ghost" style={{ fontSize: '13px', color: 'var(--color-accent-teal)' }}>
                  View all <ArrowRight size={14} />
                </Link>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: 0, backgroundColor: 'var(--color-card-bg)', padding: '12px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
                {recentApps.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', fontSize: '14px', color: 'var(--color-text-muted)' }}>No active applications</div>
                ) : recentApps.map((app, idx) => {
                  const statusColors = getStatusColor(app.status);
                  const jobTitle = app.job?.title || app.title || 'Untitled Role';
                  const companyName = app.company || app.job?.company?.name || 'Company';
                  const location = app.job?.location || 'Remote';
                  return (
                    <div key={app.id} className="row-hover" style={{ padding: '12px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', minWidth: 0, borderBottom: idx < recentApps.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0, flex: 1 }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 600, flexShrink: 0 }}>
                          {(companyName || 'C').charAt(0).toUpperCase()}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, gap: '2px' }}>
                          <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{jobTitle}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            <span>{companyName}</span>
                            <span style={{ fontSize: '10px' }}>•</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={12}/> {location}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexShrink: 0 }}>
                        <div className="md-flex-col" style={{ display: 'none', alignItems: 'flex-end', gap: '6px' }}>
                          <span className="badge" style={{ backgroundColor: statusColors.bg, color: statusColors.color }}>
                            {app.status}
                          </span>
                          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Applied {new Date(app.appliedAt).toLocaleDateString()}</span>
                        </div>
                        <Link to={`/candidate/applications/${app.id}`} className="btn btn-ghost btn-icon">
                          <ChevronRight size={18} className="arrow-icon" />
                        </Link>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recommended Jobs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>Recommended Matches</h2>
                <Link to="/candidate/jobs" className="btn btn-ghost" style={{ fontSize: '13px', color: 'var(--color-accent-teal)' }}>
                  Browse All <ArrowRight size={14} />
                </Link>
              </div>

              <div className="recommended-grid" style={{ width: '100%' }}>
                {recommendedJobs.map(job => (
                  <div key={job.id} className="card-hover" style={{ backgroundColor: 'var(--color-card-bg)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, boxShadow: 'var(--shadow-sm)' }}>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                         <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--color-text-secondary)', fontWeight: 600, fontSize: '12px' }}>
                           {(job.company || 'C').charAt(0).toUpperCase()}
                         </div>
                         <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{job.company || 'Not provided'}</span>
                      </div>
                      {job.matchPercentage !== undefined && (
                        <span className="badge" style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Sparkles size={11} /> {job.matchPercentage}% match
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{job.title}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        <MapPin size={14} /> {job.location || 'Remote'}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-success)', fontWeight: 500, marginTop: '2px' }}>
                        <DollarSign size={14} /> {job.salaryMin ? `${job.salaryMin.toLocaleString()} - ${job.salaryMax ? job.salaryMax.toLocaleString() : ''} ${job.currency || 'USD'}` : 'Competitive'}
                      </div>
                    </div>

                    <Link to={`/candidate/jobs/${job.id}`} className="btn btn-secondary" style={{ width: '100%', marginTop: 'auto' }}>
                      View Details
                    </Link>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT SIDEBAR COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
            
            {/* Profile Strength */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>Profile Strength</span>
                <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-accent-teal)' }}>{stats.completion}%</span>
              </div>
              <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--color-primary-soft)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }}>
                <div style={{ width: `${completionWidth}%`, height: '100%', backgroundColor: 'var(--color-accent-teal)', borderRadius: 'var(--radius-pill)', transition: 'width 500ms var(--ease-standard)' }}></div>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.5 }}>
                {stats.completion < 100 ? 'Add more skills and experience to reach All-Star level.' : 'Your profile is fully updated.'}
              </p>
              <Link to="/candidate/profile" className="btn btn-ghost" style={{ justifyContent: 'flex-start', padding: '0 4px', color: 'var(--color-accent-teal)', height: 'auto', marginTop: '4px' }}>
                Update Profile →
              </Link>
            </div>

            {/* Primary CV */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>Primary CV</span>
                {primaryCv && (
                  <span className="badge" style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)' }}>
                    Active
                  </span>
                )}
              </div>
              
              {primaryCv ? (
                <>
                  <div className="row-hover" style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, padding: '12px', backgroundColor: 'var(--color-primary-soft)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-card-bg)', color: 'var(--color-error)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: 'var(--shadow-sm)' }}>
                      <FileText size={18} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, gap: '2px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {primaryCv.fileName}
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                        {formatSize(primaryCv.fileSize)}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', marginTop: '4px' }}>
                    <Link to="/candidate/profile/cv" className="btn btn-secondary" style={{ justifyContent: 'center' }}>
                      Manage CVs
                    </Link>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '16px', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                  <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: 'var(--color-text-muted)' }}>No primary CV uploaded</p>
                  <Link to="/candidate/profile/cv" className="btn btn-secondary">
                    <UploadCloud size={14} /> Upload CV
                  </Link>
                </div>
              )}
            </div>

            {/* Recent Alerts */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>Recent Alerts</span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {recentAlerts.length === 0 ? (
                  <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>No new alerts.</span>
                ) : recentAlerts.map(alert => (
                  <div key={alert.id} className="row-hover" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '8px', borderRadius: 'var(--radius-sm)', marginLeft: '-8px' }}>
                    <div style={{ color: alert.isRead ? 'var(--color-text-muted)' : 'var(--color-accent-teal)', marginTop: '2px', flexShrink: 0 }}>
                      <Bell size={16} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)', lineHeight: 1.4 }}>{alert.title}</span>
                      <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{new Date(alert.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>
      
      <style>{`
        .stat-grid {
          grid-template-columns: repeat(4, 1fr);
        }
        @media (max-width: 1024px) {
          .stat-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .stat-grid { grid-template-columns: 1fr; }
        }

        .dashboard-main-grid {
          display: grid;
          grid-template-columns: minmax(0, 2fr) minmax(280px, 0.9fr);
          gap: 24px;
        }
        @media (max-width: 1024px) {
          .dashboard-main-grid { grid-template-columns: 1fr; }
        }

        .recommended-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 16px;
        }
        @media (min-width: 768px) {
          .recommended-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (min-width: 768px) {
          .md-flex-col { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
