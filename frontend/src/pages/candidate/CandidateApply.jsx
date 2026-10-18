import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import { candidateService } from '../../services/candidateService';
import { useAuth } from '../../context/AuthContext';
import { ChevronRight, CheckCircle, FileText, Building, MapPin, Briefcase } from 'lucide-react';

export default function CandidateApply() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [job, setJob] = useState(null);
  const [profile, setProfile] = useState(null);
  const [cvs, setCvs] = useState([]);
  const [selectedCvId, setSelectedCvId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [applied, setApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  useEffect(() => {
    fetchData();
  }, [jobId]);

  const fetchData = async () => {
    try {
      const [jobData, profileData, cvsData] = await Promise.all([
        jobService.getJobById(jobId),
        candidateService.getProfile().catch(() => null),
        candidateService.getCVs().catch(() => []),
      ]);

      setJob(jobData);
      setProfile(profileData);
      
      const cvList = Array.isArray(cvsData) ? cvsData : [];
      setCvs(cvList);

      // Prefer primary CV by default
      const primaryCv = cvList.find(c => c.isPrimary) || cvList[0];
      if (primaryCv) {
        setSelectedCvId(primaryCv.id);
      }
    } catch (e) {
      console.error('Error fetching application requirements:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCvId) {
      alert('Please select or upload a CV before applying.');
      return;
    }
    
    setSubmitting(true);
    try {
      await jobService.applyToJob(jobId, {
        cvId: selectedCvId,
        coverLetter: coverLetter.trim(),
      });
      setApplied(true);
    } catch (e) {
      console.error('Error submitting application:', e);
      alert(e.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="dashboard-page" style={{ padding: '24px 32px', color: 'var(--color-text-muted)' }}>Loading...</div>;

  const companyName = job?.company?.name || (typeof job?.company === 'string' ? job?.company : '') || 'Company';

  if (applied) {
    return (
      <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ maxWidth: '480px', width: '100%', textAlign: 'center', backgroundColor: 'var(--color-card-bg)', padding: '48px 32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--color-success-bg)', marginBottom: '24px' }}>
            <CheckCircle size={32} color="var(--color-success)" />
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 12px 0' }}>Application Submitted</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '32px', lineHeight: 1.5, fontSize: '15px' }}>
            Your application for <strong>{job?.title}</strong> at <strong>{companyName}</strong> has been successfully received.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button onClick={() => navigate('/candidate/applications')} className="btn btn-primary" style={{ height: '44px' }}>
              View My Applications
            </button>
            <button onClick={() => navigate('/candidate/jobs')} className="btn btn-secondary" style={{ height: '44px' }}>
              Return to Find Jobs
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%' }}>
      
      {/* Top Banner Shell */}
      <section style={{ width: '100%', backgroundColor: 'transparent', padding: '24px 32px 16px', display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
        
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/candidate" style={{ color: 'inherit', textDecoration: 'none' }}>Candidate Space</Link> 
            <ChevronRight size={12} /> 
            <Link to="/candidate/jobs" style={{ color: 'inherit', textDecoration: 'none' }}>Find Jobs</Link> 
            <ChevronRight size={12} /> 
            <Link to={`/candidate/jobs/${jobId}`} style={{ color: 'inherit', textDecoration: 'none' }}>Job Detail</Link>
            <ChevronRight size={12} /> 
            Apply
          </span>
        </div>

        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 600, margin: '4px 0 0 0', color: 'var(--color-text)' }}>
            Review Application
          </h1>
        </div>
      </section>

      <div style={{ width: '100%', padding: '0 32px 48px', minWidth: 0 }}>
        
        {/* Two-Column Layout */}
        <div className="apply-main-grid" style={{ minWidth: 0 }}>
          
          {/* LEFT: MAIN CONTENT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 }}>
            
            {/* Unified Application Form Panel */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '32px' }}>
              
              {/* 1. Candidate Information */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: 0, color: 'var(--color-text)' }}>
                    Candidate Information
                  </h2>
                  <Link to="/candidate/profile" style={{ fontSize: '13px', color: 'var(--color-accent-teal)', textDecoration: 'none', fontWeight: 500 }}>Edit Profile</Link>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', backgroundColor: 'var(--color-bg)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                  <div>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Full Name</span>
                    <p style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: 500, color: 'var(--color-text)' }}>
                      {profile ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim() : 'Candidate'}
                    </p>
                  </div>
                  <div>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Email</span>
                    <p style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: 500, color: 'var(--color-text)' }}>
                      {profile?.email || user?.email}
                    </p>
                  </div>
                  <div>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Location</span>
                    <p style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: 500, color: 'var(--color-text)' }}>
                      {profile?.location || 'Not specified'}
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-border)' }}></div>

              {/* 2. CV / Resume Selection */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: 0, color: 'var(--color-text)' }}>
                    Resume / CV
                  </h2>
                  <Link to="/candidate/profile/cv" style={{ fontSize: '13px', color: 'var(--color-accent-teal)', textDecoration: 'none', fontWeight: 500 }}>
                    Manage CVs
                  </Link>
                </div>
                
                {cvs.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', border: '1px dashed var(--color-error)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-error-bg)' }}>
                    <p style={{ color: 'var(--color-error)', margin: '0 0 12px 0', fontWeight: 500, fontSize: '14px' }}>
                      No CV found. A resume is required to apply.
                    </p>
                    <button onClick={() => navigate('/candidate/profile/cv')} className="btn btn-secondary">
                      Upload CV in Manage CVs
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {cvs.map(cv => {
                      const isSelected = selectedCvId === cv.id;
                      return (
                        <div 
                          key={cv.id} 
                          onClick={() => setSelectedCvId(cv.id)}
                          style={{ 
                            padding: '16px', 
                            backgroundColor: isSelected ? 'var(--color-primary-soft)' : 'var(--color-bg)', 
                            borderRadius: 'var(--radius-md)', 
                            border: `1px solid ${isSelected ? 'var(--color-accent-teal)' : 'var(--color-border)'}`, 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'space-between', 
                            gap: '16px',
                            cursor: 'pointer'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-card-bg)', color: 'var(--color-error)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)', flexShrink: 0 }}>
                              <FileText size={20} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text)' }}>
                                  {cv.fileName}
                                </span>
                                {cv.isPrimary && (
                                  <span className="badge" style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', fontSize: '11px', padding: '1px 6px' }}>
                                    Primary CV
                                  </span>
                                )}
                              </div>
                              <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                                Uploaded {new Date(cv.uploadedAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: `2px solid ${isSelected ? 'var(--color-accent-teal)' : 'var(--color-border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {isSelected && <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-accent-teal)' }} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-border)' }}></div>

              {/* 3. Cover Letter (Optional) */}
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 8px 0', color: 'var(--color-text)' }}>
                  Cover Letter <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--color-text-muted)' }}>(Optional)</span>
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '16px' }}>Stand out by adding a short message to the hiring team.</p>
                
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Write your cover letter here..."
                  style={{
                    width: '100%',
                    minHeight: '160px',
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text)',
                    fontSize: '14px',
                    lineHeight: 1.5,
                    resize: 'vertical',
                    outline: 'none',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                />
              </div>

            </div>

            {/* Actions Panel */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', alignItems: 'center' }}>
              <button 
                type="button"
                onClick={() => navigate(`/candidate/jobs/${jobId}`)}
                className="btn btn-ghost"
                style={{ padding: '12px 24px', fontSize: '14px', fontWeight: 500 }}
                disabled={submitting}
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={handleSubmit}
                disabled={submitting || !selectedCvId}
                className="btn btn-primary"
                style={{ 
                  padding: '12px 32px',
                  fontSize: '15px',
                  opacity: (!submitting && selectedCvId) ? 1 : 0.6,
                  height: '44px'
                }}
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>

          </div>

          {/* RIGHT: SUPPORTING COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
            
            {/* Job Summary Panel */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)', margin: 0 }}>Job Summary</h3>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--color-text-secondary)', fontWeight: 600, fontSize: '18px' }}>
                  {companyName.charAt(0).toUpperCase()}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>{job?.title}</span>
                  <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}><Building size={12} /> {companyName}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                  <MapPin size={14} /> {job?.location || 'Remote'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                  <Briefcase size={14} /> {job?.employmentType || job?.type || 'Full-time'}
                </div>
              </div>
            </div>

            {/* Application Checklist */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)', margin: 0 }}>Checklist</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--color-text)' }}>
                  <CheckCircle size={16} color="var(--color-success)" /> Profile Complete
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: selectedCvId ? 'var(--color-text)' : 'var(--color-error)' }}>
                  <CheckCircle size={16} color={selectedCvId ? 'var(--color-success)' : 'var(--color-border)'} /> Resume / CV Selected
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--color-text)' }}>
                  <CheckCircle size={16} color={coverLetter.trim().length > 0 ? 'var(--color-success)' : 'var(--color-border)'} /> Cover Letter (Optional)
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
      
      <style>{`
        .apply-main-grid {
          display: grid;
          grid-template-columns: minmax(0, 2fr) minmax(280px, 0.9fr);
          gap: 24px;
        }
        @media (max-width: 1024px) {
          .apply-main-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
