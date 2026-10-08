import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ChevronRight, User, Building, MapPin, Upload, Mail, CheckCircle } from 'lucide-react';

export default function RecruiterSettings() {
  const { user, updateProfile } = useAuth();
  
  const [formData, setFormData] = useState({
    firstName: user?.profile?.firstName || '',
    lastName: user?.profile?.lastName || '',
    position: user?.profile?.position || '',
    email: user?.email || '',
    company: user?.profile?.company || '',
    companyDescription: user?.profile?.companyDescription || '',
    companyLocation: user?.profile?.companyLocation || '',
    companyLogo: user?.profile?.companyLogo || ''
  });

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    try {
      await updateProfile({
        email: formData.email,
        profile: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          position: formData.position,
          company: formData.company,
          companyDescription: formData.companyDescription,
          companyLocation: formData.companyLocation,
          companyLogo: formData.companyLogo
        }
      });
      setSuccessMsg('Settings successfully updated.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="recruiter-workspace">
      {/* Breadcrumb */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            Recruiter Space <ChevronRight size={12} /> Settings
          </span>
        </div>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>Recruiter Settings</h1>
          <p style={{ margin: 0, fontSize: '15px', color: 'var(--color-text-muted)' }}>Manage your personal account and company profile.</p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            {/* Personal Info */}
            <div className="panel" style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 24px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <User size={20} color="var(--color-primary)" /> Personal Information
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>First Name</label>
                  <input required name="firstName" value={formData.firstName} onChange={handleChange} className="input-soft" style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Last Name</label>
                  <input required name="lastName" value={formData.lastName} onChange={handleChange} className="input-soft" style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Job Title / Position</label>
                  <input required name="position" value={formData.position} onChange={handleChange} className="input-soft" style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Email Address</label>
                  <input required type="email" name="email" value={formData.email} onChange={handleChange} className="input-soft" style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
                </div>
              </div>
            </div>

            {/* Company Info */}
            <div className="panel" style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 24px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Building size={20} color="var(--color-primary)" /> Company Information
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Company Name</label>
                  <input required name="company" value={formData.company} onChange={handleChange} className="input-soft" style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Company Location / HQ</label>
                  <input name="companyLocation" value={formData.companyLocation} onChange={handleChange} className="input-soft" placeholder="e.g. San Francisco, CA" style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Company Description</label>
                  <textarea name="companyDescription" value={formData.companyDescription} onChange={handleChange} className="input-soft" rows={4} placeholder="Brief description of the company..." style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', resize: 'vertical' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Company Logo URL (Optional)</label>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <input name="companyLogo" value={formData.companyLogo} onChange={handleChange} className="input-soft" placeholder="https://..." style={{ flex: 1, padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
                    <button type="button" className="btn btn-secondary" style={{ padding: '0 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Upload size={16} /> Upload
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '10px 24px', minWidth: '120px' }}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              {successMsg && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-success)', fontSize: '14px', fontWeight: 500 }}>
                  <CheckCircle size={16} /> {successMsg}
                </span>
              )}
            </div>

          </form>

        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>Account Summary</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 600 }}>
                {user?.profile?.firstName?.charAt(0) || 'R'}
              </div>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '16px' }}>{user?.profile?.firstName} {user?.profile?.lastName}</div>
                <div style={{ color: 'var(--color-text-secondary)', fontSize: '14px' }}>{user?.profile?.position || 'Recruiter'}</div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)' }}>
                 <Mail size={16} color="var(--color-text-muted)" /> {user?.email}
               </div>
               <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)' }}>
                 <Building size={16} color="var(--color-text-muted)" /> {user?.profile?.company || 'No Company Added'}
               </div>
               {user?.profile?.companyLocation && (
                 <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)' }}>
                   <MapPin size={16} color="var(--color-text-muted)" /> {user?.profile?.companyLocation}
                 </div>
               )}
            </div>
            
            {user?.profile?.companyLogo && (
               <div style={{ marginTop: '24px', borderTop: '1px dashed var(--color-border)', paddingTop: '16px' }}>
                 <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '8px' }}>Company Logo</div>
                 <img src={user.profile.companyLogo} alt="Logo" style={{ maxWidth: '100px', maxHeight: '50px', objectFit: 'contain' }} />
               </div>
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

        .settings-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 32px;
        }

        @media (max-width: 992px) {
          .settings-grid {
            grid-template-columns: 1fr;
          }
          .recruiter-workspace {
            padding: 24px 20px;
          }
          .settings-grid .panel > div[style*="grid-template-columns"] {
             grid-template-columns: 1fr !important;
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
