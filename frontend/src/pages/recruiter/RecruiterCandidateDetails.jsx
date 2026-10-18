import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { recruiterService } from '../../services/recruiterService';
import { User, Mail, MapPin, Briefcase, FileText, ChevronRight, Phone, Shield, GraduationCap, ExternalLink, Award, Globe, Link2 } from 'lucide-react';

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

export default function RecruiterCandidateDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setError(null);
      try {
        const candData = await recruiterService.getCandidateById(id);
        if (!candData) {
          setCandidate(null);
          return;
        }
        setCandidate(candData);
        
        // Also fetch candidate's applications for the context panel
        const allApps = await recruiterService.getApplications();
        const candApps = (Array.isArray(allApps) ? allApps : []).filter(
          a => a.candidateId === id || (a.candidate && (a.candidate.id === id || a.candidate._id === id))
        );
        // Sort newest first
        const sortedApps = candApps.sort((a, b) => new Date(b.appliedAt || b.createdAt || 0) - new Date(a.appliedAt || a.createdAt || 0));
        setApplications(sortedApps);
        
      } catch (e) {
        console.error(e);
        setError('Failed to load candidate profile.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id]);

  if (loading) return <div className="recruiter-workspace" style={{ color: 'var(--color-text-muted)' }}>Loading candidate profile...</div>;
  if (error) return (
    <div className="recruiter-workspace">
      <div style={{ padding: '24px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>{error}</span>
        <button onClick={() => navigate('/recruiter/candidates')} className="btn" style={{ padding: '6px 12px', backgroundColor: 'transparent', border: '1px solid currentColor', color: 'inherit', borderRadius: 'var(--radius-sm)' }}>Back to Candidates</button>
      </div>
    </div>
  );
  if (!candidate) return (
    <div className="recruiter-workspace">
      <div style={{ padding: '32px', textAlign: 'center', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
        <h2 style={{ color: 'var(--color-text)', marginBottom: '16px' }}>Candidate not found</h2>
        <button onClick={() => navigate('/recruiter/candidates')} className="btn btn-primary" style={{ display: 'inline-flex', padding: '8px 16px' }}>Return to Candidates</button>
      </div>
    </div>
  );

  const primaryCv = candidate.primaryCv;

  return (
    <div className="recruiter-workspace">
      {/* Breadcrumb */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/recruiter/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Recruiter Space</Link>
            <ChevronRight size={12} /> 
            <Link to="/recruiter/candidates" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }} className="hover-text-primary">Candidates</Link> 
            <ChevronRight size={12} /> Candidate Detail
          </span>
        </div>
      </div>

      {/* Top Candidate Summary */}
      <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '32px', flexWrap: 'wrap' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 600, flexShrink: 0 }}>
          {candidate.firstName?.charAt(0) || 'C'}
        </div>
        <div style={{ flex: 1, minWidth: '250px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>{candidate.firstName} {candidate.lastName}</h1>
          <p style={{ margin: '0 0 12px 0', fontSize: '16px', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500 }}>
            <Briefcase size={16} /> {candidate.headline || 'Professional'}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={14} /> {candidate.location || 'Not provided'}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Mail size={14} /> {candidate.email || 'Not provided'}</span>
            {candidate.phone && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Phone size={14} /> {candidate.phone}</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="candidate-detail-grid">
        
        {/* Left Column (Professional Profile) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Summary */}
          {candidate.summary && (
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 16px 0', color: 'var(--color-text)' }}>
                <User size={20} color="var(--color-text-secondary)" /> Professional Summary
              </h2>
              <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>
                {candidate.summary}
              </p>
            </div>
          )}

          {/* Work Experience */}
          {Array.isArray(candidate.workExperiences) && candidate.workExperiences.length > 0 && (
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0', color: 'var(--color-text)' }}>
                <Briefcase size={20} color="var(--color-text-secondary)" /> Work Experience
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {candidate.workExperiences.map((exp, idx) => (
                  <div key={idx} style={{ paddingLeft: '16px', borderLeft: '2px solid var(--color-border)', position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '-5px', top: '6px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary)' }}></div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>{exp.position}</h4>
                    <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>{exp.company}</p>
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-muted)' }}>{exp.startDate} – {exp.endDate || 'Present'}</p>
                    {exp.description && (
                      <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: 'var(--color-text-secondary)' }}>{exp.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {Array.isArray(candidate.educations) && candidate.educations.length > 0 && (
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0', color: 'var(--color-text)' }}>
                <GraduationCap size={20} color="var(--color-text-secondary)" /> Education
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {candidate.educations.map((edu, idx) => (
                  <div key={idx} style={{ paddingLeft: '16px', borderLeft: '2px solid var(--color-border)', position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '-5px', top: '6px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary)' }}></div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>{edu.degree}</h4>
                    <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>{edu.school}</p>
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-muted)' }}>{edu.startDate} – {edu.endDate || 'Present'}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          {Array.isArray(candidate.skills) && candidate.skills.length > 0 && (
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 16px 0', color: 'var(--color-text)' }}>
                <Shield size={20} color="var(--color-text-secondary)" /> Skills
              </h2>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {candidate.skills.map((skill, idx) => (
                  <div key={idx} style={{ fontSize: '13px', padding: '6px 14px', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-bg-subtle)', color: 'var(--color-text)', border: '1px solid var(--color-border)' }}>
                    {skill}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {Array.isArray(candidate.certifications) && candidate.certifications.length > 0 && (
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 16px 0', color: 'var(--color-text)' }}>
                <Award size={20} color="var(--color-text-secondary)" /> Certifications
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {candidate.certifications.map((cert, idx) => (
                  <div key={idx} style={{ padding: '12px 16px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text)' }}>{cert.name || cert}</div>
                    {cert.issuer && <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>{cert.issuer}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* General Resume / Primary CV */}
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0', color: 'var(--color-text)' }}>
              <FileText size={20} color="var(--color-text-secondary)" /> Primary Resume
            </h2>
            {primaryCv ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                   <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-card-bg)', color: 'var(--color-error)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)', flexShrink: 0 }}>
                      <FileText size={24} />
                   </div>
                   <div>
                      <p style={{ margin: '0 0 4px 0', fontWeight: 600, fontSize: '14px', color: 'var(--color-text)' }}>{primaryCv.fileName || 'Resume.pdf'}</p>
                      <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-muted)' }}>Primary candidate CV</p>
                   </div>
                 </div>
                 {primaryCv.fileUrl && (
                   <a href={primaryCv.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '13px', textDecoration: 'none' }}>
                     View File
                   </a>
                 )}
              </div>
            ) : (
              <div style={{ padding: '24px', textAlign: 'center', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--color-border)', color: 'var(--color-text-muted)' }}>
                <p style={{ margin: 0, fontSize: '14px' }}>No primary CV provided.</p>
              </div>
            )}
          </div>

        </div>

        {/* Right Column (Recruiter Context) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Contact Panel */}
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0' }}>Contact Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Email</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)', fontWeight: 500 }}>
                  <Mail size={14} color="var(--color-text-muted)" /> {candidate.email || 'Not provided'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Phone</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)', fontWeight: 500 }}>
                  <Phone size={14} color="var(--color-text-muted)" /> {candidate.phone || 'Not provided'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Location</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)', fontWeight: 500 }}>
                  <MapPin size={14} color="var(--color-text-muted)" /> {candidate.location || 'Not provided'}
                </div>
              </div>

              {(candidate.linkedIn || candidate.github || candidate.portfolio) && (
                <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {candidate.linkedIn && (
                    <a href={candidate.linkedIn} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-primary)', textDecoration: 'none' }}>
                      <Link2 size={14} /> LinkedIn Profile
                    </a>
                  )}
                  {candidate.github && (
                    <a href={candidate.github} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-primary)', textDecoration: 'none' }}>
                      <Link2 size={14} /> GitHub Profile
                    </a>
                  )}
                  {candidate.portfolio && (
                    <a href={candidate.portfolio} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-primary)', textDecoration: 'none' }}>
                      <Globe size={14} /> Portfolio Website
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Applications Panel */}
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text)', margin: 0 }}>Applications</h3>
              <span className="badge" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>{applications.length}</span>
            </div>
            
            {applications.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {applications.map(app => {
                  const statusColor = getStatusColor(app.status);
                  return (
                    <Link 
                      key={app.id} 
                      to={`/recruiter/applications/${app.id}`} 
                      style={{ display: 'block', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-subtle)', textDecoration: 'none', transition: 'background-color 0.2s' }}
                      className="card-hover"
                    >
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text)', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {app.job?.title || 'Unknown Job'}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 6px', borderRadius: 'var(--radius-sm)', backgroundColor: statusColor.bg, color: statusColor.color, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          {app.status ? app.status.replace('_', ' ') : 'SUBMITTED'}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                          {new Date(app.appliedAt || app.createdAt || new Date()).toLocaleDateString()}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                This candidate has no active applications for your jobs.
              </p>
            )}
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

        .candidate-detail-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }

        @media (max-width: 992px) {
          .candidate-detail-grid {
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
