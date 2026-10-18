import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { recruiterService } from '../../services/recruiterService';
import { ArrowLeft, User, Briefcase, FileText, ChevronRight, Mail, MapPin, ExternalLink, MessageSquare, Calendar, History } from 'lucide-react';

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

export default function RecruiterApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await recruiterService.getApplicationById(id);
      if (data && (data.id || data._id)) {
        setApp(data);
      } else {
        setApp(null);
      }
    } catch (e) {
      console.error(e);
      setError('Failed to load application details.');
    } finally {
      setLoading(false);
    }
  };

  const moveApplication = async (newStage) => {
    if (newStage === 'WITHDRAWN') {
      alert('Recruiters are not allowed to set status to WITHDRAWN');
      return;
    }
    setUpdating(true);
    try {
      await recruiterService.updateApplicationStatus(app.id, newStage, `Moved to ${newStage}`);
      await fetchData(); // reload to get new status and history
    } catch (err) {
      alert(err.message || 'Failed to update application status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="recruiter-workspace" style={{ color: 'var(--color-text-muted)' }}>Loading application details...</div>;
  if (error) return (
    <div className="recruiter-workspace">
      <div style={{ padding: '24px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>{error}</span>
        <button onClick={() => navigate('/recruiter/applications')} className="btn" style={{ padding: '6px 12px', backgroundColor: 'transparent', border: '1px solid currentColor', color: 'inherit', borderRadius: 'var(--radius-sm)' }}>Back to Applications</button>
      </div>
    </div>
  );
  if (!app) return (
    <div className="recruiter-workspace">
      <div style={{ padding: '32px', textAlign: 'center', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
        <h2 style={{ color: 'var(--color-text)', marginBottom: '16px' }}>Application not found</h2>
        <button onClick={() => navigate('/recruiter/applications')} className="btn btn-primary" style={{ display: 'inline-flex', padding: '8px 16px' }}>Return to Applications</button>
      </div>
    </div>
  );

  const statusColor = getStatusColor(app.status);
  // Ensure WITHDRAWN is never offered to recruiter
  const availableTransitions = recruiterService.getAvailableTransitions(app.status).filter(s => s !== 'WITHDRAWN');
  const candidate = app.candidate || {};
  const job = app.job || {};
  const candidateProfile = app.candidateProfile || {};
  const displayCv = app.cv || app.primaryCv;

  return (
    <div className="recruiter-workspace">
      {/* Breadcrumb */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/recruiter/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Recruiter Space</Link>
            <ChevronRight size={12} /> 
            <Link to="/recruiter/applications" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }} className="hover-text-primary">Applications</Link> 
            <ChevronRight size={12} /> Application Detail
          </span>
        </div>
      </div>

      {/* Top Summary Header */}
      <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '24px', marginBottom: '32px' }}>
        <div>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>Application #{String(app.id).substring(0,8)}</span>
          <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>{candidate.firstName} {candidate.lastName}</h1>
          <p style={{ margin: 0, fontSize: '16px', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Briefcase size={18} /> Applying for: <strong style={{ color: 'var(--color-text)' }}>{job.title}</strong>
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
          <span style={{ backgroundColor: statusColor.bg, color: statusColor.color, padding: '6px 16px', borderRadius: 'var(--radius-sm)', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {app.status ? app.status.replace('_', ' ') : 'SUBMITTED'}
          </span>
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Applied {new Date(app.appliedAt || app.createdAt || new Date()).toLocaleDateString()}</span>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="app-detail-grid">
        
        {/* Left Column (Main Review Area) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Submitted CV */}
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0', color: 'var(--color-text)' }}>
              <FileText size={20} color="var(--color-text-secondary)" /> Submitted Documents
            </h2>
            {displayCv ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                   <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-card-bg)', color: 'var(--color-error)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)', flexShrink: 0 }}>
                      <FileText size={24} />
                   </div>
                   <div>
                      <p style={{ margin: '0 0 4px 0', fontWeight: 600, fontSize: '15px', color: 'var(--color-text)' }}>{displayCv.fileName || displayCv.filename || 'Resume.pdf'}</p>
                      <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-muted)' }}>Uploaded document</p>
                   </div>
                 </div>
                 {displayCv.fileUrl && (
                   <a href={displayCv.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '13px', textDecoration: 'none' }}>
                     View File
                   </a>
                 )}
              </div>
            ) : (
              <div style={{ padding: '24px', textAlign: 'center', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--color-border)', color: 'var(--color-text-muted)' }}>
                <p style={{ margin: 0, fontSize: '14px' }}>No CV attached with this application.</p>
              </div>
            )}
            
            {app.coverLetter && (
              <div style={{ marginTop: '24px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)', marginBottom: '12px' }}>Cover Letter</h3>
                <div style={{ padding: '20px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', fontSize: '14px', lineHeight: 1.6, color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)', whiteSpace: 'pre-wrap' }}>
                  {app.coverLetter}
                </div>
              </div>
            )}
          </div>

          {/* Candidate Profile Summary */}
          {(candidateProfile.summary || candidate.summary || (candidateProfile.skills && candidateProfile.skills.length > 0)) && (
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0', color: 'var(--color-text)' }}>
                <User size={20} color="var(--color-text-secondary)" /> Profile Snapshot
              </h2>
              
              {(candidateProfile.summary || candidate.summary) && (
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '13px', textTransform: 'uppercase', color: 'var(--color-text-muted)', letterSpacing: '0.5px', marginBottom: '8px' }}>Professional Summary</h3>
                  <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>{candidateProfile.summary || candidate.summary}</p>
                </div>
              )}
              
              {candidateProfile.skills && candidateProfile.skills.length > 0 && (
                <div>
                  <h3 style={{ fontSize: '13px', textTransform: 'uppercase', color: 'var(--color-text-muted)', letterSpacing: '0.5px', marginBottom: '12px' }}>Skills</h3>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {candidateProfile.skills.map((skill, idx) => (
                      <span key={idx} style={{ fontSize: '13px', padding: '6px 12px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)', fontWeight: 500 }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Status History */}
          {Array.isArray(app.history) && app.history.length > 0 && (
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0', color: 'var(--color-text)' }}>
                <History size={20} color="var(--color-text-secondary)" /> Status History
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {app.history.map((h, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text)' }}>
                        {h.fromStatus ? `${h.fromStatus.replace('_', ' ')} → ` : ''}{h.toStatus ? h.toStatus.replace('_', ' ') : ''}
                      </div>
                      {h.note && <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>{h.note}</div>}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      {new Date(h.changedAt || new Date()).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Column (Supporting Operational Panels) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Status Panel */}
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0' }}>Manage Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Current Stage:</div>
              <div style={{ fontWeight: 600, color: statusColor.color, display: 'flex', alignItems: 'center', gap: '8px' }}>
                 <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: statusColor.color }}></span>
                 {app.status.replace('_', ' ')}
              </div>
              
              <div style={{ marginTop: '12px', paddingTop: '16px', borderTop: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '12px' }}>Move to next stage:</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {availableTransitions.length > 0 ? (
                    availableTransitions.map(s => (
                      <button 
                        key={s} 
                        disabled={updating}
                        onClick={() => moveApplication(s)} 
                        className="btn btn-secondary" 
                        style={{ width: '100%', justifyContent: 'center', backgroundColor: getStatusColor(s).bg, color: getStatusColor(s).color, borderColor: getStatusColor(s).color }}
                      >
                        {updating ? 'Updating...' : s.replace('_', ' ')}
                      </button>
                    ))
                  ) : (
                    <div style={{ padding: '12px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', textAlign: 'center', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                      Application is in a terminal state.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Candidate Contact Panel */}
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User size={18} color="var(--color-text-secondary)" /> Candidate
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Email</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)', fontWeight: 500 }}>
                  <Mail size={14} color="var(--color-text-muted)" /> {candidate.email || 'Not provided'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Location</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)', fontWeight: 500 }}>
                  <MapPin size={14} color="var(--color-text-muted)" /> {candidateProfile.location || candidate.location || 'Not provided'}
                </div>
              </div>
              <Link 
                to={`/recruiter/candidates/${app.candidateId || candidate.id}`} 
                className="btn btn-ghost" 
                style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
              >
                View Full Profile <ExternalLink size={14} />
              </Link>
            </div>
          </div>

          {/* Job Details Panel */}
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Briefcase size={18} color="var(--color-text-secondary)" /> Job Details
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Title</div>
                <div style={{ fontSize: '14px', color: 'var(--color-text)', fontWeight: 500 }}>{job.title || 'Unknown Job'}</div>
              </div>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Location</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)', fontWeight: 500 }}>
                  <MapPin size={14} color="var(--color-text-muted)" /> {job.location || 'Remote'}
                </div>
              </div>
              <Link 
                to={`/recruiter/jobs/${app.jobId || job.id}`} 
                className="btn btn-ghost" 
                style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
              >
                View Job <ExternalLink size={14} />
              </Link>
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
        
        .hover-text-primary:hover {
          color: var(--color-primary) !important;
        }

        .app-detail-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }

        @media (max-width: 992px) {
          .app-detail-grid {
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
