import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { candidateService } from '../../services/candidateService';
import { Link } from 'react-router-dom';
import { 
  FileText, UploadCloud, ChevronRight, Trash2, CheckCircle2 
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function CandidateManageCV() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cvs, setCvs] = useState([]);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await candidateService.getProfile(user.id);
      setProfile(data);
      
      // Initialize CVs list. If cvs array exists, use it. 
      // If not, but legacy single CV exists, migrate it to the array format.
      let initialCvs = data?.cvs || [];
      if (initialCvs.length === 0 && data?.cv) {
        initialCvs = [{ ...data.cv, id: uuidv4(), isPrimary: true }];
      }
      setCvs(initialCvs);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const newCv = {
      id: uuidv4(),
      filename: file.name,
      type: file.type || 'application/pdf',
      size: file.size,
      uploadedAt: new Date().toISOString(),
      isPrimary: cvs.length === 0 // Make primary if it's the first one
    };

    const updatedCvs = [newCv, ...cvs];
    setCvs(updatedCvs);
    const updatedProfile = await candidateService.updateCVsList(user.id, updatedCvs);
    setProfile(updatedProfile);
  };

  const handleSetPrimary = async (cvId) => {
    const updatedCvs = cvs.map(cv => ({
      ...cv,
      isPrimary: cv.id === cvId
    }));
    setCvs(updatedCvs);
    const updatedProfile = await candidateService.updateCVsList(user.id, updatedCvs);
    setProfile(updatedProfile);
  };

  const handleRemove = async (cvId) => {
    const cvToRemove = cvs.find(c => c.id === cvId);
    let updatedCvs = cvs.filter(c => c.id !== cvId);

    // If we removed the primary, and there are others left, auto-assign primary
    if (cvToRemove.isPrimary && updatedCvs.length > 0) {
      updatedCvs[0].isPrimary = true;
    }

    setCvs(updatedCvs);
    const updatedProfile = await candidateService.updateCVsList(user.id, updatedCvs);
    setProfile(updatedProfile);
  };

  const formatSize = (bytes) => {
    if (!bytes) return '';
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  if (loading) return <div className="dashboard-page" style={{ padding: '24px 32px', color: 'var(--color-text-muted)' }}>Loading...</div>;

  return (
    <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%' }}>
      
      {/* Top Banner Shell */}
      <section style={{ width: '100%', backgroundColor: 'transparent', padding: '24px 32px 16px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/candidate" style={{ color: 'inherit', textDecoration: 'none' }}>Candidate Space</Link> 
            <ChevronRight size={12} /> 
            <Link to="/candidate/profile" style={{ color: 'inherit', textDecoration: 'none' }}>Profile</Link>
            <ChevronRight size={12} /> 
            Manage CV
          </span>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginTop: '4px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>
              Manage CV
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', margin: '4px 0 0 0' }}>
              Upload and manage your resumes to use for job applications.
            </p>
          </div>
          <div>
            <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
              <UploadCloud size={16} /> Upload CV
              <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} style={{ display: 'none' }} />
            </label>
          </div>
        </div>
      </section>

      <div style={{ width: '100%', padding: '16px 32px 48px', minWidth: 0 }}>
        <div className="dashboard-main-grid" style={{ width: '100%', minWidth: 0 }}>
          
          {/* MAIN COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 }}>
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 20px 0', color: 'var(--color-text)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={18} color="var(--color-text-secondary)" /> Your Resumes
              </h2>

              {cvs.length === 0 ? (
                <div style={{ border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-md)', padding: '48px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                  <UploadCloud size={32} color="var(--color-text-muted)" />
                  <div>
                    <p style={{ margin: '0 0 4px 0', fontWeight: 500, color: 'var(--color-text)' }}>No CV uploaded yet</p>
                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-muted)' }}>Upload your primary resume to quickly apply for jobs.</p>
                  </div>
                  <label className="btn btn-secondary" style={{ marginTop: '8px', cursor: 'pointer' }}>
                    <UploadCloud size={16} /> Select File
                    <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} style={{ display: 'none' }} />
                  </label>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {cvs.map(cv => (
                    <div key={cv.id} className="row-hover" style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '20px', border: '1px solid', borderColor: cv.isPrimary ? 'var(--color-accent-teal)' : 'var(--color-border)', borderRadius: 'var(--radius-md)', backgroundColor: cv.isPrimary ? 'var(--color-primary-soft)' : 'var(--color-bg)' }}>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                        
                        {/* File Identity */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0 }}>
                          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-card-bg)', color: 'var(--color-error)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: 'var(--shadow-sm)' }}>
                            <FileText size={24} />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, gap: '4px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {cv.filename}
                              </span>
                              {cv.isPrimary && (
                                <span className="badge" style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '4px', padding: '2px 8px' }}>
                                  <CheckCircle2 size={12} /> Primary CV
                                </span>
                              )}
                            </div>
                            <span style={{ fontSize: '13px', color: 'var(--color-text-muted)', display: 'flex', gap: '8px' }}>
                              <span>Uploaded {new Date(cv.uploadedAt).toLocaleDateString()}</span>
                              {cv.size && <span>• {formatSize(cv.size)}</span>}
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {!cv.isPrimary && (
                            <button onClick={() => handleSetPrimary(cv.id)} className="btn btn-ghost" style={{ fontSize: '13px', height: '32px' }}>
                              Set as Primary
                            </button>
                          )}
                          <button onClick={() => handleRemove(cv.id)} className="btn btn-ghost btn-icon" style={{ color: 'var(--color-error)' }} title="Delete CV">
                            <Trash2 size={18} />
                          </button>
                        </div>

                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* SUPPORTING COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '12px', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>About Primary CVs</h3>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                Your Primary CV is the default document attached when applying for jobs via Quick Apply. 
              </p>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                You can change your Primary CV at any time. Old applications will retain the CV that was active when you applied.
              </p>
            </div>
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
