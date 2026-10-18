import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { recruiterService } from '../../services/recruiterService';
import { ChevronRight, User, Building, MapPin, Upload, Mail, CheckCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RecruiterSettings() {
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    avatarUrl: '',
    position: '',
    department: '',
    phone: '',
    email: '',
    companyName: '',
    companyDescription: '',
    companyLocation: '',
    companyLogoUrl: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await recruiterService.getProfile();
      setFormData({
        firstName: data.firstName || user?.firstName || '',
        lastName: data.lastName || user?.lastName || '',
        avatarUrl: data.avatarUrl || user?.avatarUrl || '',
        position: data.position || '',
        department: data.department || '',
        phone: data.phone || '',
        email: data.email || user?.email || '',
        companyName: data.companyName || '',
        companyDescription: data.companyDescription || '',
        companyLocation: data.companyLocation || '',
        companyLogoUrl: data.companyLogoUrl || ''
      });
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    // Whitelist only accepted fields - strictly do not send email, userId, role, recruiterId
    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      avatarUrl: formData.avatarUrl || null,
      position: formData.position.trim(),
      department: formData.department.trim(),
      phone: formData.phone.trim(),
      companyName: formData.companyName.trim(),
      companyDescription: formData.companyDescription.trim(),
      companyLocation: formData.companyLocation.trim(),
      companyLogoUrl: formData.companyLogoUrl || null
    };

    try {
      const updated = await recruiterService.updateProfile(payload);
      setFormData(prev => ({
        ...prev,
        firstName: updated.firstName || prev.firstName,
        lastName: updated.lastName || prev.lastName,
        avatarUrl: updated.avatarUrl || prev.avatarUrl,
        position: updated.position || prev.position,
        department: updated.department || prev.department,
        phone: updated.phone || prev.phone,
        companyName: updated.companyName || prev.companyName,
        companyDescription: updated.companyDescription || prev.companyDescription,
        companyLocation: updated.companyLocation || prev.companyLocation,
        companyLogoUrl: updated.companyLogoUrl || prev.companyLogoUrl
      }));
      setSuccessMsg('Settings successfully updated.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to update settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: '24px', color: 'var(--color-text-muted)' }}>Loading recruiter profile...</div>;

  return (
    <div className="recruiter-workspace">
      {/* Breadcrumb */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/recruiter/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Recruiter Space</Link>
            <ChevronRight size={12} /> Settings
          </span>
        </div>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>Recruiter Settings</h1>
          <p style={{ margin: 0, fontSize: '15px', color: 'var(--color-text-muted)' }}>Manage your personal account and company profile.</p>
        </div>
      </div>

      {errorMsg && (
        <div style={{ padding: '16px 20px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderRadius: 'var(--radius-md)', marginBottom: '24px' }}>
          {errorMsg}
        </div>
      )}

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
                  <input required name="position" value={formData.position} onChange={handleChange} className="input-soft" placeholder="e.g. Talent Acquisition Lead" style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Department</label>
                  <input name="department" value={formData.department} onChange={handleChange} className="input-soft" placeholder="e.g. Human Resources" style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Phone Number</label>
                  <input name="phone" value={formData.phone} onChange={handleChange} className="input-soft" placeholder="e.g. +1 555-0199" style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Email Address (Account ID)</label>
                  <input readOnly disabled value={formData.email} className="input-soft" style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', opacity: 0.7, cursor: 'not-allowed' }} />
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
                  <input required name="companyName" value={formData.companyName} onChange={handleChange} className="input-soft" placeholder="e.g. Acme Corporation" style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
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
                    <input name="companyLogoUrl" value={formData.companyLogoUrl} onChange={handleChange} className="input-soft" placeholder="https://..." style={{ flex: 1, padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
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
                {formData.firstName?.charAt(0) || 'R'}
              </div>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '16px' }}>{formData.firstName} {formData.lastName}</div>
                <div style={{ color: 'var(--color-text-secondary)', fontSize: '14px' }}>{formData.position || 'Recruiter'}</div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)' }}>
                 <Mail size={16} color="var(--color-text-muted)" /> {formData.email || 'No Email'}
               </div>
               {formData.phone && (
                 <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)' }}>
                   <Phone size={16} color="var(--color-text-muted)" /> {formData.phone}
                 </div>
               )}
               <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)' }}>
                 <Building size={16} color="var(--color-text-muted)" /> {formData.companyName || 'No Company Added'}
               </div>
               {formData.companyLocation && (
                 <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)' }}>
                   <MapPin size={16} color="var(--color-text-muted)" /> {formData.companyLocation}
                 </div>
               )}
            </div>
            
            {formData.companyLogoUrl && (
               <div style={{ marginTop: '24px', borderTop: '1px dashed var(--color-border)', paddingTop: '16px' }}>
                 <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '8px' }}>Company Logo</div>
                 <img src={formData.companyLogoUrl} alt="Logo" style={{ maxWidth: '100px', maxHeight: '50px', objectFit: 'contain' }} />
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
