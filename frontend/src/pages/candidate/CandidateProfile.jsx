import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { candidateService } from '../../services/candidateService';
import { Link } from 'react-router-dom';
import { 
  User, FileText, UploadCloud, GraduationCap, 
  Briefcase, Award, Code, MapPin, Mail, Phone, ChevronRight,
  Globe, Link2, ExternalLink
} from 'lucide-react';

export default function CandidateProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [primaryCv, setPrimaryCv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completionWidth, setCompletionWidth] = useState(0);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const [profileData, cvs] = await Promise.all([
        candidateService.getProfile(),
        candidateService.getCVs().catch(() => []),
      ]);
      setProfile(profileData);
      const primary = (cvs || []).find(c => c.isPrimary) || (cvs || [])[0] || null;
      setPrimaryCv(primary);
    } catch (e) {
      console.error('Error fetching profile:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && profile) {
      const score = candidateService.calculateCompletion(profile);
      setTimeout(() => setCompletionWidth(score), 100);
    }
  }, [loading, profile]);

  if (loading) return <div className="dashboard-page" style={{ padding: '24px 32px', color: 'var(--color-text-muted)' }}>Loading profile...</div>;
  if (!profile) return <div className="dashboard-page" style={{ padding: '24px 32px', color: 'var(--color-error)' }}>Profile not found.</div>;

  const completionScore = candidateService.calculateCompletion(profile);
  const fullName = `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || 'Candidate';
  const initial = fullName.charAt(0).toUpperCase() || 'C';

  return (
    <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%' }}>
      
      {/* Top Banner Shell */}
      <section style={{ width: '100%', backgroundColor: 'transparent', padding: '24px 32px 16px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/candidate" style={{ color: 'inherit', textDecoration: 'none' }}>Candidate Space</Link> 
            <ChevronRight size={12} /> 
            Profile
          </span>
        </div>
      </section>

      <div style={{ width: '100%', padding: '0 32px 48px', minWidth: 0 }}>
        
        {/* Top Profile Summary */}
        <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 600, color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt={fullName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : initial}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-text)', margin: 0 }}>{fullName}</h1>
              <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', margin: 0, fontWeight: 500 }}>
                {profile.headline || 'Add your professional headline'}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '4px', flexWrap: 'wrap' }}>
                {profile.location && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                    <MapPin size={14} /> {profile.location}
                  </span>
                )}
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                  <Mail size={14} /> {profile.email || user?.email || 'Email not provided'}
                </span>
                {profile.phone && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                    <Phone size={14} /> {profile.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link to="/candidate/profile/edit" className="btn btn-primary" style={{ padding: '8px 20px', borderRadius: 'var(--radius-md)' }}>
              Edit Profile
            </Link>
          </div>
        </div>

        {/* 2-Column Main Layout */}
        <div className="dashboard-main-grid" style={{ width: '100%', minWidth: 0 }}>
          
          {/* LEFT / MAIN COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 }}>
            
            {/* About */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 16px 0', color: 'var(--color-text)' }}>
                <User size={18} color="var(--color-text-secondary)" /> About
              </h2>
              {profile.summary ? (
                <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, color: 'var(--color-text-secondary)', whiteSpace: 'pre-wrap' }}>
                  {profile.summary}
                </p>
              ) : (
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-muted)' }}>Add a professional summary to highlight your expertise.</p>
              )}
            </div>

            {/* Work Experience */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0', color: 'var(--color-text)' }}>
                <Briefcase size={18} color="var(--color-text-secondary)" /> Work Experience
              </h2>
              {(!profile.workExperiences || profile.workExperiences.length === 0) ? (
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-muted)' }}>Add your work experience.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {profile.workExperiences.map((exp, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '16px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--color-text-secondary)', fontWeight: 600, fontSize: '16px' }}>
                        {(exp.company || 'C').charAt(0).toUpperCase()}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>{exp.position}</h3>
                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>{exp.company}</p>
                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-muted)' }}>
                          {exp.startDate ? new Date(exp.startDate).toLocaleDateString() : ''} - {exp.current ? 'Present' : (exp.endDate ? new Date(exp.endDate).toLocaleDateString() : 'Present')}
                        </p>
                        {exp.description && (
                          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                            {exp.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Education */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0', color: 'var(--color-text)' }}>
                <GraduationCap size={18} color="var(--color-text-secondary)" /> Education
              </h2>
              {(!profile.educations || profile.educations.length === 0) ? (
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-muted)' }}>Add your educational background.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {profile.educations.map((edu, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '16px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--color-text-secondary)' }}>
                        <GraduationCap size={20} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>{edu.school}</h3>
                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                          {edu.degree}{edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}
                        </p>
                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-muted)' }}>
                          {edu.startDate ? new Date(edu.startDate).toLocaleDateString() : ''} - {edu.current ? 'Present' : (edu.endDate ? new Date(edu.endDate).toLocaleDateString() : 'Completed')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Skills */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 16px 0', color: 'var(--color-text)' }}>
                <Code size={18} color="var(--color-text-secondary)" /> Skills
              </h2>
              {(!profile.skills || profile.skills.length === 0) ? (
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-muted)' }}>Add skills to stand out to employers.</p>
              ) : (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {profile.skills.map((skill, idx) => (
                    <span key={idx} className="badge" style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text-secondary)', fontSize: '13px', padding: '6px 12px' }}>
                      {typeof skill === 'string' ? skill : (skill.name || String(skill))}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Certifications */}
            {profile.certifications && profile.certifications.length > 0 && (
              <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 16px 0', color: 'var(--color-text)' }}>
                  <Award size={18} color="var(--color-text-secondary)" /> Certifications
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {profile.certifications.map((cert, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--color-text)' }}>{cert.name}</h4>
                        <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--color-text-secondary)' }}>{cert.issuer}</p>
                      </div>
                      {cert.issueDate && (
                        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                          {new Date(cert.issueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* RIGHT / SUPPORTING COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
            
            {/* Profile Strength */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>Profile Strength</span>
                <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-accent-teal)' }}>{completionScore}%</span>
              </div>
              <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--color-primary-soft)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }}>
                <div style={{ width: `${completionWidth}%`, height: '100%', backgroundColor: 'var(--color-accent-teal)', borderRadius: 'var(--radius-pill)', transition: 'width 500ms var(--ease-standard)' }}></div>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.5 }}>
                {completionScore < 100 ? 'Add more information to reach All-Star level.' : 'Your profile is looking great!'}
              </p>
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
                        Uploaded {new Date(primaryCv.uploadedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '4px' }}>
                    <Link to="/candidate/profile/cv" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                      Manage CVs
                    </Link>
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', padding: '24px 0', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                  <UploadCloud size={24} color="var(--color-text-muted)" />
                  <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', margin: 0 }}>No CV uploaded</p>
                  <Link to="/candidate/profile/cv" className="btn btn-secondary" style={{ marginTop: '4px' }}>
                    Manage CVs
                  </Link>
                </div>
              )}
            </div>

            {/* Links & Social */}
            {(profile.linkedIn || profile.github || profile.portfolio) && (
              <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '12px', boxShadow: 'var(--shadow-sm)' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)', margin: 0 }}>Online Presence</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {profile.linkedIn && (
                    <a href={profile.linkedIn.startsWith('http') ? profile.linkedIn : `https://${profile.linkedIn}`} target="_blank" rel="noreferrer" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Link2 size={14} /> LinkedIn
                    </a>
                  )}
                  {profile.github && (
                    <a href={profile.github.startsWith('http') ? profile.github : `https://${profile.github}`} target="_blank" rel="noreferrer" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Link2 size={14} /> GitHub
                    </a>
                  )}
                  {profile.portfolio && (
                    <a href={profile.portfolio.startsWith('http') ? profile.portfolio : `https://${profile.portfolio}`} target="_blank" rel="noreferrer" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Globe size={14} /> Portfolio
                    </a>
                  )}
                </div>
              </div>
            )}

          </div>

        </div>
      </div>
      
      <style>{`
        .dashboard-main-grid {
          display: grid;
          grid-template-columns: minmax(0, 2fr) minmax(280px, 0.9fr);
          gap: 24px;
        }
        @media (max-width: 1024px) {
          .dashboard-main-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
