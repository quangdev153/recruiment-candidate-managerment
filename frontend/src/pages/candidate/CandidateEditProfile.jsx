import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { candidateService } from '../../services/candidateService';
import { Link, useNavigate } from 'react-router-dom';
import { 
  User, Briefcase, GraduationCap, Code, 
  ChevronRight, Save, X, Plus, Trash2, Globe
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function CandidateEditProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completionWidth, setCompletionWidth] = useState(0);

  // Local state for editing
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    headline: '',
    location: '',
    phone: '',
    summary: '',
    linkedIn: '',
    github: '',
    portfolio: '',
  });
  const [experiences, setExperiences] = useState([]);
  const [educations, setEducations] = useState([]);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await candidateService.getProfile();
      setProfile(data);
      
      setFormData({
        firstName: data?.firstName || '',
        lastName: data?.lastName || '',
        headline: data?.headline || '',
        location: data?.location || '',
        phone: data?.phone || '',
        summary: data?.summary || '',
        linkedIn: data?.linkedIn || '',
        github: data?.github || '',
        portfolio: data?.portfolio || '',
      });
      setExperiences((data?.workExperiences || []).map(w => ({
        ...w,
        id: w._id || w.id || uuidv4(),
      })));
      setEducations((data?.educations || []).map(e => ({
        ...e,
        major: e.fieldOfStudy || e.major || '',
        id: e._id || e.id || uuidv4(),
      })));
      setSkills(Array.isArray(data?.skills) ? data.skills : []);
    } catch (e) {
      console.error('Error loading candidate profile:', e);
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

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        headline: formData.headline.trim(),
        location: formData.location.trim(),
        phone: formData.phone.trim(),
        summary: formData.summary.trim(),
        linkedIn: formData.linkedIn.trim(),
        github: formData.github.trim(),
        portfolio: formData.portfolio.trim(),
        skills: skills.map(s => (typeof s === 'string' ? s.trim() : (s.name || String(s)).trim())).filter(Boolean),
        educations: educations.map(edu => ({
          school: edu.school.trim(),
          degree: edu.degree.trim(),
          fieldOfStudy: (edu.major || edu.fieldOfStudy || '').trim(),
          startDate: edu.startDate || undefined,
          endDate: edu.endDate || undefined,
          current: Boolean(edu.current),
        })),
        workExperiences: experiences.map(exp => ({
          company: exp.company.trim(),
          position: exp.position.trim(),
          description: (exp.description || '').trim(),
          startDate: exp.startDate || undefined,
          endDate: exp.endDate || undefined,
          current: Boolean(exp.current),
        })),
      };

      await candidateService.updateProfile(payload);
      navigate('/candidate/profile');
    } catch (e) {
      console.error('Error saving profile:', e);
      alert(e.message || 'Failed to save profile');
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/candidate/profile');
  };

  // --- Array Handlers ---
  const addExperience = () => {
    setExperiences([{ id: uuidv4(), company: '', position: '', description: '', startDate: '', endDate: '' }, ...experiences]);
  };
  const updateExperience = (id, field, value) => {
    setExperiences(experiences.map(exp => exp.id === id ? { ...exp, [field]: value } : exp));
  };
  const removeExperience = (id) => {
    setExperiences(experiences.filter(exp => exp.id !== id));
  };

  const addEducation = () => {
    setEducations([{ id: uuidv4(), school: '', degree: '', major: '', startDate: '', endDate: '' }, ...educations]);
  };
  const updateEducation = (id, field, value) => {
    setEducations(educations.map(edu => edu.id === id ? { ...edu, [field]: value } : edu));
  };
  const removeEducation = (id) => {
    setEducations(educations.filter(edu => edu.id !== id));
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
    }
    setNewSkill('');
  };
  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  if (loading) return <div className="dashboard-page" style={{ padding: '24px 32px', color: 'var(--color-text-muted)' }}>Loading profile...</div>;

  const completionScore = candidateService.calculateCompletion(profile);

  return (
    <form onSubmit={handleSave} className="dashboard-page" style={{ width: '100%', maxWidth: '100%' }}>
      
      {/* Top Banner Shell */}
      <section style={{ width: '100%', backgroundColor: 'transparent', padding: '24px 32px 16px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/candidate" style={{ color: 'inherit', textDecoration: 'none' }}>Candidate Space</Link> 
            <ChevronRight size={12} /> 
            <Link to="/candidate/profile" style={{ color: 'inherit', textDecoration: 'none' }}>Profile</Link>
            <ChevronRight size={12} /> 
            Edit Profile
          </span>
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 600, margin: '4px 0 0 0', color: 'var(--color-text)' }}>
          Edit Profile
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', margin: 0 }}>
          Update your professional information and credentials.
        </p>
      </section>

      <div style={{ width: '100%', padding: '0 32px 48px', minWidth: 0 }}>
        <div className="dashboard-main-grid" style={{ width: '100%', minWidth: 0 }}>
          
          {/* MAIN EDIT FORM COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 }}>
            
            {/* Personal Details */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0', color: 'var(--color-text)' }}>
                <User size={18} color="var(--color-text-secondary)" /> Personal Details
              </h2>
              
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '16px' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>First Name</label>
                  <input 
                    type="text" 
                    className="input-soft" 
                    value={formData.firstName} 
                    onChange={e => setFormData({...formData, firstName: e.target.value})} 
                    required 
                  />
                </div>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Last Name</label>
                  <input 
                    type="text" 
                    className="input-soft" 
                    value={formData.lastName} 
                    onChange={e => setFormData({...formData, lastName: e.target.value})} 
                    required 
                  />
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Professional Headline</label>
                <input 
                  type="text" 
                  className="input-soft" 
                  placeholder="e.g. Senior Frontend Engineer" 
                  value={formData.headline} 
                  onChange={e => setFormData({...formData, headline: e.target.value})} 
                />
              </div>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '16px' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Location</label>
                  <input 
                    type="text" 
                    className="input-soft" 
                    placeholder="e.g. Hà Nội, Vietnam" 
                    value={formData.location} 
                    onChange={e => setFormData({...formData, location: e.target.value})} 
                  />
                </div>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Phone Number</label>
                  <input 
                    type="text" 
                    className="input-soft" 
                    placeholder="+84 ..." 
                    value={formData.phone} 
                    onChange={e => setFormData({...formData, phone: e.target.value})} 
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Professional Summary</label>
                <textarea 
                  rows={4} 
                  className="input-soft" 
                  placeholder="Highlight your career achievements and key skillsets..." 
                  value={formData.summary} 
                  onChange={e => setFormData({...formData, summary: e.target.value})} 
                />
              </div>
            </div>

            {/* Online Links */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0', color: 'var(--color-text)' }}>
                <Globe size={18} color="var(--color-text-secondary)" /> Online Links
              </h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>LinkedIn Profile URL</label>
                  <input 
                    type="text" 
                    className="input-soft" 
                    placeholder="https://linkedin.com/in/..." 
                    value={formData.linkedIn} 
                    onChange={e => setFormData({...formData, linkedIn: e.target.value})} 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>GitHub Profile URL</label>
                  <input 
                    type="text" 
                    className="input-soft" 
                    placeholder="https://github.com/..." 
                    value={formData.github} 
                    onChange={e => setFormData({...formData, github: e.target.value})} 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Portfolio Website URL</label>
                  <input 
                    type="text" 
                    className="input-soft" 
                    placeholder="https://myportfolio.dev" 
                    value={formData.portfolio} 
                    onChange={e => setFormData({...formData, portfolio: e.target.value})} 
                  />
                </div>
              </div>
            </div>

            {/* Work Experience */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: 0, color: 'var(--color-text)' }}>
                  <Briefcase size={18} color="var(--color-text-secondary)" /> Work Experience
                </h2>
                <button type="button" onClick={addExperience} className="btn btn-ghost" style={{ height: '32px', color: 'var(--color-accent-teal)' }}>
                  <Plus size={16} /> Add Experience
                </button>
              </div>

              {experiences.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', backgroundColor: 'var(--color-primary-soft)', borderRadius: 'var(--radius-md)' }}>
                  <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-muted)' }}>No experience entries added.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {experiences.map((exp, idx) => (
                    <div key={exp.id || idx} style={{ padding: '20px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Entry {idx + 1}</h4>
                        <button type="button" onClick={() => removeExperience(exp.id)} className="btn-ghost" style={{ padding: '4px', border: 'none', background: 'transparent', color: 'var(--color-error)' }}><Trash2 size={16}/></button>
                      </div>

                      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Job Title</label>
                          <input type="text" className="input-soft" value={exp.position} onChange={e => updateExperience(exp.id, 'position', e.target.value)} required />
                        </div>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Company</label>
                          <input type="text" className="input-soft" value={exp.company} onChange={e => updateExperience(exp.id, 'company', e.target.value)} required />
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '150px' }}>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Start Date</label>
                          <input type="text" placeholder="YYYY-MM or YYYY" className="input-soft" value={exp.startDate || ''} onChange={e => updateExperience(exp.id, 'startDate', e.target.value)} />
                        </div>
                        <div style={{ flex: 1, minWidth: '150px' }}>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>End Date (or Present)</label>
                          <input type="text" placeholder="YYYY-MM or Present" className="input-soft" value={exp.endDate || ''} onChange={e => updateExperience(exp.id, 'endDate', e.target.value)} />
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Description</label>
                        <textarea rows={2} className="input-soft" value={exp.description || ''} onChange={e => updateExperience(exp.id, 'description', e.target.value)} />
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Education */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: 0, color: 'var(--color-text)' }}>
                  <GraduationCap size={18} color="var(--color-text-secondary)" /> Education
                </h2>
                <button type="button" onClick={addEducation} className="btn btn-ghost" style={{ height: '32px', color: 'var(--color-accent-teal)' }}>
                  <Plus size={16} /> Add Education
                </button>
              </div>

              {educations.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', backgroundColor: 'var(--color-primary-soft)', borderRadius: 'var(--radius-md)' }}>
                  <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-muted)' }}>No education entries added.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {educations.map((edu, idx) => (
                    <div key={edu.id || idx} style={{ padding: '20px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Entry {idx + 1}</h4>
                        <button type="button" onClick={() => removeEducation(edu.id)} className="btn-ghost" style={{ padding: '4px', border: 'none', background: 'transparent', color: 'var(--color-error)' }}><Trash2 size={16}/></button>
                      </div>

                      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '100%' }}>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Institution / University</label>
                          <input type="text" className="input-soft" value={edu.school} onChange={e => updateEducation(edu.id, 'school', e.target.value)} required />
                        </div>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Degree</label>
                          <input type="text" className="input-soft" value={edu.degree} onChange={e => updateEducation(edu.id, 'degree', e.target.value)} required />
                        </div>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Field of Study</label>
                          <input type="text" className="input-soft" value={edu.major} onChange={e => updateEducation(edu.id, 'major', e.target.value)} />
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '150px' }}>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Start Year</label>
                          <input type="text" placeholder="YYYY" className="input-soft" value={edu.startDate || ''} onChange={e => updateEducation(edu.id, 'startDate', e.target.value)} />
                        </div>
                        <div style={{ flex: 1, minWidth: '150px' }}>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>End Year</label>
                          <input type="text" placeholder="YYYY" className="input-soft" value={edu.endDate || ''} onChange={e => updateEducation(edu.id, 'endDate', e.target.value)} />
                        </div>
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
              
              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                <input 
                  type="text" 
                  className="input-soft" 
                  placeholder="e.g. React, Node.js, Python" 
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                />
                <button type="button" onClick={addSkill} className="btn btn-secondary" style={{ flexShrink: 0 }}>Add Skill</button>
              </div>

              {skills.length === 0 ? (
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-muted)' }}>No skills added.</p>
              ) : (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {skills.map((skill, idx) => (
                    <div key={idx} className="badge" style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text-secondary)', fontSize: '13px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {typeof skill === 'string' ? skill : (skill.name || String(skill))}
                      <button type="button" onClick={() => removeSkill(skill)} className="btn-ghost" style={{ border: 'none', padding: 0, display: 'flex', alignItems: 'center', color: 'var(--color-text-muted)', cursor: 'pointer' }}>
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* RIGHT / SUPPORTING COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
            
            {/* Actions Panel (Sticky) */}
            <div style={{ position: 'sticky', top: '24px', backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>Save Changes</h3>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                Ensure your information is up to date before applying to jobs.
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" disabled={saving} style={{ width: '100%', justifyContent: 'center' }}>
                  {saving ? 'Saving...' : <><Save size={16} /> Save Changes</>}
                </button>
                <button type="button" onClick={handleCancel} className="btn btn-ghost" disabled={saving} style={{ width: '100%', justifyContent: 'center' }}>
                  Cancel
                </button>
              </div>
            </div>

            {/* Profile Strength context */}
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
    </form>
  );
}
