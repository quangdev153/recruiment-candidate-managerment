import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../../context/AuthContext';
import { ChevronRight, Save } from 'lucide-react';

export default function RecruiterJobsCreate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(!!id);
  
  const [formData, setFormData] = useState({
    title: '',
    department: '',
    location: '',
    type: 'Full-time',
    salaryMin: '',
    salaryMax: '',
    currency: 'USD',
    experienceLevel: 'Mid-level',
    description: '',
    deadline: ''
  });

  useEffect(() => {
    if (id) {
      jobService.getJobById(id).then(job => {
        setFormData({
          title: job.title || '',
          department: job.department || '',
          location: job.location || '',
          type: job.type || 'Full-time',
          salaryMin: job.salary?.min || '',
          salaryMax: job.salary?.max || '',
          currency: job.salary?.currency || 'USD',
          experienceLevel: job.experienceLevel || 'Mid-level',
          description: job.description || '',
          deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : ''
        });
        setLoading(false);
      }).catch(err => {
        alert("Failed to load job.");
        navigate('/recruiter/jobs');
      });
    }
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Number(formData.salaryMin) > Number(formData.salaryMax)) {
      alert("Min salary cannot be greater than Max salary");
      return;
    }
    if (new Date(formData.deadline) <= new Date()) {
      alert("Deadline must be in the future");
      return;
    }

    const newJob = {
      id: id || uuidv4(),
      ...formData,
      salary: { min: Number(formData.salaryMin), max: Number(formData.salaryMax), currency: formData.currency },
      status: 'PUBLISHED',
      postedAt: new Date().toISOString(),
      createdBy: user.id
    };

    try {
      if (id) {
        await jobService.updateJob(id, newJob);
      } else {
        await jobService.createJob(newJob);
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      alert(err.message);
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

      <form onSubmit={handleSubmit} style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Job Title</label>
          <input required type="text" className="input-soft" placeholder="e.g. Senior Frontend Developer" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} style={{ width: '100%' }} />
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Location</label>
            <input required type="text" className="input-soft" placeholder="e.g. Remote, or New York, NY" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} style={{ width: '100%' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Employment Type</label>
            <select className="input-soft" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} style={{ width: '100%' }}>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Experience Level</label>
            <select className="input-soft" value={formData.experienceLevel} onChange={e => setFormData({...formData, experienceLevel: e.target.value})} style={{ width: '100%' }}>
              <option value="Entry-level">Entry-level</option>
              <option value="Mid-level">Mid-level</option>
              <option value="Senior">Senior</option>
              <option value="Lead">Lead</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Salary Min</label>
            <input required type="number" className="input-soft" placeholder="e.g. 80000" value={formData.salaryMin} onChange={e => setFormData({...formData, salaryMin: e.target.value})} style={{ width: '100%' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Salary Max</label>
            <input required type="number" className="input-soft" placeholder="e.g. 120000" value={formData.salaryMax} onChange={e => setFormData({...formData, salaryMax: e.target.value})} style={{ width: '100%' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Currency</label>
            <select className="input-soft" value={formData.currency} onChange={e => setFormData({...formData, currency: e.target.value})} style={{ width: '100%' }}>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Deadline</label>
          <input required type="date" className="input-soft" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} style={{ width: '100%' }} />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>Job Description</label>
          <textarea required className="input-soft" rows={6} placeholder="Describe the responsibilities, requirements, and benefits..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} style={{ width: '100%', paddingTop: '12px', height: 'auto', lineHeight: 1.5 }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '8px', paddingTop: '24px', borderTop: '1px solid var(--color-border)' }}>
          <button type="button" onClick={() => navigate(id ? `/recruiter/jobs/${id}` : '/recruiter/jobs')} className="btn btn-ghost">Cancel</button>
          <button type="submit" className="btn btn-primary"><Save size={16} /> Save Job</button>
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
