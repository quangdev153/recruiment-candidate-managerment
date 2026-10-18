import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { recruiterService } from '../../services/recruiterService';
import { useAuth } from '../../context/AuthContext';
import { ChevronRight, Save } from 'lucide-react';

export default function RecruiterJobsCreate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    department: 'Engineering',
    location: '',
    employmentType: 'FULL_TIME',
    workplaceType: 'HYBRID',
    experienceLevel: 'MID_LEVEL',
    salaryMin: '',
    salaryMax: '',
    currency: 'USD',
    status: 'PUBLISHED',
    description: '',
    requirements: '',
    responsibilities: ''
  });

  useEffect(() => {
    if (id) {
      recruiterService.getJobById(id).then(job => {
        setFormData({
          title: job.title || '',
          department: job.department || 'General',
          location: job.location || '',
          employmentType: job.employmentType || 'FULL_TIME',
          workplaceType: job.workplaceType || 'HYBRID',
          experienceLevel: job.experienceLevel || 'MID_LEVEL',
          salaryMin: job.salaryMin !== null && job.salaryMin !== undefined ? String(job.salaryMin) : (job.salary?.min ? String(job.salary.min) : ''),
          salaryMax: job.salaryMax !== null && job.salaryMax !== undefined ? String(job.salaryMax) : (job.salary?.max ? String(job.salary.max) : ''),
          currency: job.currency || job.salary?.currency || 'USD',
          status: job.status || 'PUBLISHED',
          description: job.description || '',
          requirements: Array.isArray(job.requirements) ? job.requirements.join('\n') : (job.requirements || ''),
          responsibilities: Array.isArray(job.responsibilities) ? job.responsibilities.join('\n') : (job.responsibilities || '')
        });
        setLoading(false);
      }).catch(err => {
        console.error(err);
        alert("Failed to load job.");
        navigate('/recruiter/jobs');
      });
    }
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (formData.salaryMin && formData.salaryMax && Number(formData.salaryMin) > Number(formData.salaryMax)) {
      setError("Minimum salary cannot be greater than maximum salary.");
      return;
    }

    const payload = {
      title: formData.title.trim(),
      department: (formData.department || 'General').trim(),
      location: formData.location.trim(),
      employmentType: formData.employmentType,
      workplaceType: formData.workplaceType,
      experienceLevel: formData.experienceLevel,
      salaryMin: formData.salaryMin !== '' ? Number(formData.salaryMin) : null,
      salaryMax: formData.salaryMax !== '' ? Number(formData.salaryMax) : null,
      currency: formData.currency || 'USD',
      status: formData.status || 'PUBLISHED',
      description: formData.description,
      requirements: formData.requirements
        ? formData.requirements.split('\n').map(s => s.trim()).filter(Boolean)
        : [],
      responsibilities: formData.responsibilities
        ? formData.responsibilities.split('\n').map(s => s.trim()).filter(Boolean)
        : []
    };

    setSaving(true);
    try {
      if (id) {
        await recruiterService.updateJob(id, payload);
      } else {
        await recruiterService.createJob(payload);
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to save job.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: '24px', color: 'var(--color-text-muted)' }}>Loading job data...</div>;

  return (
    <div className="recruiter-workspace">
      <div style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/recruiter/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Recruiter Space</Link>
            <ChevronRight size={12} /> 
            <Link to="/recruiter/jobs" style={{ color: 'inherit', textDecoration: 'none' }}>Jobs</Link>
            <ChevronRight size={12} /> 
            {id ? 'Edit Job' : 'Create Job'}
          </span>
        </div>
      </div>

      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>{id ? 'Edit Job' : 'Create Job'}</h1>
        <p style={{ margin: 0, fontSize: '15px', color: 'var(--color-text-muted)' }}>{id ? 'Update the details for this position.' : 'Fill out the details to post a new position.'}</p>
      </div>

      {error && (
        <div style={{ padding: '16px 20px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderRadius: 'var(--radius-md)', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Job Title</label>
          <input required type="text" className="input-soft" placeholder="e.g. Senior Frontend Developer" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} style={{ width: '100%' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Department</label>
            <input required type="text" className="input-soft" placeholder="e.g. Engineering, Sales, Marketing" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} style={{ width: '100%' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Location</label>
            <input required type="text" className="input-soft" placeholder="e.g. Remote, or New York, NY" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} style={{ width: '100%' }} />
          </div>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Employment Type</label>
            <select className="input-soft" value={formData.employmentType} onChange={e => setFormData({...formData, employmentType: e.target.value})} style={{ width: '100%' }}>
              <option value="FULL_TIME">Full-time</option>
              <option value="PART_TIME">Part-time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="FREELANCE">Freelance</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Workplace Type</label>
            <select className="input-soft" value={formData.workplaceType} onChange={e => setFormData({...formData, workplaceType: e.target.value})} style={{ width: '100%' }}>
              <option value="ONSITE">On-site</option>
              <option value="HYBRID">Hybrid</option>
              <option value="REMOTE">Remote</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Experience Level</label>
            <select className="input-soft" value={formData.experienceLevel} onChange={e => setFormData({...formData, experienceLevel: e.target.value})} style={{ width: '100%' }}>
              <option value="ENTRY_LEVEL">Entry-level</option>
              <option value="MID_LEVEL">Mid-level</option>
              <option value="SENIOR">Senior</option>
              <option value="LEAD">Lead</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Salary Min</label>
            <input type="number" className="input-soft" placeholder="e.g. 80000" value={formData.salaryMin} onChange={e => setFormData({...formData, salaryMin: e.target.value})} style={{ width: '100%' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Salary Max</label>
            <input type="number" className="input-soft" placeholder="e.g. 120000" value={formData.salaryMax} onChange={e => setFormData({...formData, salaryMax: e.target.value})} style={{ width: '100%' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Currency</label>
            <select className="input-soft" value={formData.currency} onChange={e => setFormData({...formData, currency: e.target.value})} style={{ width: '100%' }}>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="VND">VND</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Status</label>
            <select className="input-soft" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} style={{ width: '100%' }}>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Job Description</label>
          <textarea required className="input-soft" rows={5} placeholder="Describe the overview of the role..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} style={{ width: '100%', paddingTop: '12px', height: 'auto', lineHeight: 1.5 }} />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Requirements (One per line)</label>
          <textarea className="input-soft" rows={4} placeholder="e.g. 3+ years React experience&#10;Strong communication skills" value={formData.requirements} onChange={e => setFormData({...formData, requirements: e.target.value})} style={{ width: '100%', paddingTop: '12px', height: 'auto', lineHeight: 1.5 }} />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Responsibilities (One per line)</label>
          <textarea className="input-soft" rows={4} placeholder="e.g. Develop frontend applications&#10;Participate in code reviews" value={formData.responsibilities} onChange={e => setFormData({...formData, responsibilities: e.target.value})} style={{ width: '100%', paddingTop: '12px', height: 'auto', lineHeight: 1.5 }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '8px', paddingTop: '24px', borderTop: '1px solid var(--color-border)' }}>
          <button type="button" onClick={() => navigate(id ? `/recruiter/jobs/${id}` : '/recruiter/jobs')} className="btn btn-ghost">Cancel</button>
          <button type="submit" disabled={saving} className="btn btn-primary"><Save size={16} /> {saving ? 'Saving...' : 'Save Job'}</button>
        </div>
      </form>
      </div>

      <style>{`
        .recruiter-workspace {
          width: 100%;
          max-width: 100%;
          margin: 0 auto;
          padding: 32px 40px;
          box-sizing: border-box;
        }

        @media (max-width: 992px) {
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
