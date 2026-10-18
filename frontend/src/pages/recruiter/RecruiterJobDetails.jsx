import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { recruiterService } from '../../services/recruiterService';
import { ChevronRight, Edit2, MapPin, DollarSign, Clock, Users, Building } from 'lucide-react';

export default function RecruiterJobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await recruiterService.getJobById(id);
      setJob(data);
    } catch (err) {
      console.error(err);
      setError('Job not found or access denied.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!job || job.status === newStatus) return;
    setUpdatingStatus(true);
    try {
      const updated = await recruiterService.updateJobStatus(job.id, newStatus);
      setJob(prev => ({ ...prev, status: updated.status }));
    } catch (err) {
      alert(err.message || 'Failed to update job status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) return <div style={{ padding: '24px', color: 'var(--color-text-muted)' }}>Loading job details...</div>;
  if (error || !job) {
    return (
      <div className="recruiter-workspace">
        <div style={{ padding: '24px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>{error || 'Job not found.'}</span>
          <button onClick={() => navigate('/recruiter/jobs')} className="btn" style={{ padding: '6px 12px', backgroundColor: 'transparent', border: '1px solid currentColor', color: 'inherit', borderRadius: 'var(--radius-sm)' }}>Back to Jobs</button>
        </div>
      </div>
    );
  }

  const isPublished = job.status === 'PUBLISHED';
  const minSal = job.salaryMin !== null && job.salaryMin !== undefined ? job.salaryMin : job.salary?.min;
  const maxSal = job.salaryMax !== null && job.salaryMax !== undefined ? job.salaryMax : job.salary?.max;
  const currency = job.currency || job.salary?.currency || 'USD';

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
            Job Detail
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Header Card */}
        <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 12px 0' }}>{job.title}</h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '14px', color: 'var(--color-text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={16} color="var(--color-text-muted)" /> {job.location || 'Remote'}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Clock size={16} color="var(--color-text-muted)" /> {job.type || 'Full-time'}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Building size={16} color="var(--color-text-muted)" /> {job.department || 'General'}</span>
              {(minSal || maxSal) && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><DollarSign size={16} color="var(--color-text-muted)" /> {minSal || 0} - {maxSal || 'Open'} {currency}</span>
              )}
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Users size={16} color="var(--color-text-muted)" /> {job.applicantCount || job.applicationCount || 0} applicants</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <select
                value={job.status}
                disabled={updatingStatus}
                onChange={(e) => handleStatusChange(e.target.value)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '12px',
                  fontWeight: 600,
                  backgroundColor: isPublished ? 'var(--color-success-bg)' : 'var(--color-primary-soft)',
                  color: isPublished ? 'var(--color-success)' : 'var(--color-text-secondary)',
                  border: '1px solid var(--color-border)',
                  cursor: 'pointer'
                }}
              >
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="DRAFT">DRAFT</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
            <Link to={`/recruiter/jobs/${job.id}/edit`} className="btn btn-secondary">
              <Edit2 size={16} /> Edit Job
            </Link>
          </div>
        </div>

        {/* Job Description */}
        <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, margin: '0 0 16px 0', color: 'var(--color-text)' }}>Job Description</h2>
          <div style={{ fontSize: '15px', color: 'var(--color-text-secondary)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
            {job.description || 'No description provided.'}
          </div>

          {Array.isArray(job.requirements) && job.requirements.length > 0 && (
            <div style={{ marginTop: '24px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 12px 0', color: 'var(--color-text)' }}>Requirements</h3>
              <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--color-text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
                {job.requirements.map((req, idx) => (
                  <li key={idx} style={{ marginBottom: '6px' }}>{req}</li>
                ))}
              </ul>
            </div>
          )}

          {Array.isArray(job.responsibilities) && job.responsibilities.length > 0 && (
            <div style={{ marginTop: '24px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 12px 0', color: 'var(--color-text)' }}>Responsibilities</h3>
              <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--color-text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
                {job.responsibilities.map((resp, idx) => (
                  <li key={idx} style={{ marginBottom: '6px' }}>{resp}</li>
                ))}
              </ul>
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
