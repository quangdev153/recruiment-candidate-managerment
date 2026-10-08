import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import { ChevronRight, Edit2, MapPin, DollarSign, Clock, Users } from 'lucide-react';

export default function RecruiterJobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobService.getJobById(id).then(data => {
      setJob(data);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <div style={{ padding: '24px', color: 'var(--color-text-muted)' }}>Loading job details...</div>;
  if (!job) return <div style={{ padding: '24px', color: 'var(--color-error)' }}>Job not found.</div>;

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
        <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 12px 0' }}>{job.title}</h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '14px', color: 'var(--color-text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={16} color="var(--color-text-muted)" /> {job.location || 'Remote'}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Clock size={16} color="var(--color-text-muted)" /> {job.type || 'Full-time'}</span>
              {(job.salaryMin || job.salary?.min) && <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><DollarSign size={16} color="var(--color-text-muted)" /> {job.salaryMin || job.salary?.min} - {job.salaryMax || job.salary?.max} {job.currency || job.salary?.currency}</span>}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
            <span className="badge" style={{ backgroundColor: job.status === 'PUBLISHED' ? 'var(--color-success-bg)' : 'var(--color-primary-soft)', color: job.status === 'PUBLISHED' ? 'var(--color-success)' : 'var(--color-text-secondary)', padding: '6px 12px' }}>
              {job.status}
            </span>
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
