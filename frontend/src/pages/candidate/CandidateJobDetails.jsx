import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import { candidateService } from '../../services/candidateService';
import { MapPin, DollarSign, Building, Clock, Bookmark, ChevronRight, Briefcase, Calendar, Star } from 'lucide-react';

export default function CandidateJobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    setLoading(true);
    try {
      const [jobData, savedJobs, myApplications] = await Promise.all([
        jobService.getJobById(id),
        candidateService.getSavedJobs().catch(() => []),
        candidateService.getApplications().catch(() => []),
      ]);

      setJob(jobData);
      const savedMatch = (savedJobs || []).some(s => s.id === id || s.jobId?._id === id || s.jobId === id);
      setIsSaved(savedMatch);

      const appliedMatch = (myApplications || []).some(a => a.jobId === id || a.job?.id === id || a.job?._id === id);
      setHasApplied(appliedMatch);
    } catch (e) {
      console.error('Error fetching job details:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToggle = async () => {
    try {
      if (isSaved) {
        await candidateService.removeSavedJob(id);
        setIsSaved(false);
      } else {
        await candidateService.saveJob(id);
        setIsSaved(true);
      }
    } catch (e) {
      console.error('Error saving job:', e);
    }
  };

  const handleApply = () => {
    if (hasApplied) {
      navigate('/candidate/applications');
    } else {
      navigate(`/candidate/apply/${id}`);
    }
  };

  const formatEmploymentType = (type) => {
    if (!type) return 'Full-time';
    return type.replace('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  };

  const formatWorkplaceType = (type) => {
    if (!type) return 'Remote';
    return type.replace('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  };

  const formatExperienceLevel = (level) => {
    if (!level) return 'Mid-level';
    return level.replace('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  };

  if (loading) return <div className="dashboard-page" style={{ padding: '24px 32px', color: 'var(--color-text-muted)' }}>Loading job details...</div>;
  if (!job) return <div className="dashboard-page" style={{ padding: '24px 32px' }}>Job not found or no longer available.</div>;

  const companyName = job.company?.name || (typeof job.company === 'string' ? job.company : '') || 'Company';
  const companyDesc = job.companyInfo?.description || job.company?.description || 'A growing team looking for passionate professionals to make an impact.';
  const initial = companyName.charAt(0).toUpperCase();

  return (
    <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%' }}>
      
      {/* Top Banner Shell */}
      <section style={{ width: '100%', backgroundColor: 'transparent', padding: '24px 32px 24px', display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
        
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/candidate" style={{ color: 'inherit', textDecoration: 'none' }}>Candidate Space</Link> 
            <ChevronRight size={12} /> 
            <Link to="/candidate/jobs" style={{ color: 'inherit', textDecoration: 'none' }}>Find Jobs</Link> 
            <ChevronRight size={12} /> 
            Job Detail
          </span>
        </div>

        {/* Job Identity */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '24px' }}>
          
          <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--color-text-secondary)', fontWeight: 600, fontSize: '24px', boxShadow: 'var(--shadow-sm)' }}>
              {initial}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h1 style={{ fontSize: '28px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>
                {job.title}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary)', fontSize: '15px', fontWeight: 500 }}>
                <Building size={15}/> {companyName} {job.department && <span>• {job.department}</span>}
              </div>
              <div style={{ display: 'flex', gap: '16px', color: 'var(--color-text-muted)', fontSize: '14px', flexWrap: 'wrap', marginTop: '4px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={14}/> {job.location || 'Remote'}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Briefcase size={14}/> {formatEmploymentType(job.employmentType || job.type)}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-success)', fontWeight: 500 }}>
                  <DollarSign size={14}/> {job.salaryMin ? `${job.salaryMin.toLocaleString()} - ${job.salaryMax ? job.salaryMax.toLocaleString() : ''} ${job.currency || 'USD'}` : 'Competitive'}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            <button 
              onClick={handleSaveToggle} 
              className="btn btn-secondary" 
              style={{ padding: '10px 16px', color: isSaved ? 'var(--color-accent-teal)' : 'var(--color-text)' }}
            >
              <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved' : 'Save Job'}
            </button>
            <button 
              onClick={handleApply}
              className={hasApplied ? "btn btn-secondary" : "btn btn-primary"}
              style={{ padding: '10px 24px', fontSize: '14px', fontWeight: 500 }}
            >
              {hasApplied ? 'View Application' : 'Apply Now'}
            </button>
          </div>

        </div>
      </section>

      <div style={{ width: '100%', padding: '0 32px 48px', minWidth: 0 }}>
        
        {/* Two-Column Layout */}
        <div className="job-detail-main-grid" style={{ minWidth: 0 }}>
          
          {/* LEFT: MAIN CONTENT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 }}>
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0' }}>Job Description</h2>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '32px', fontSize: '14px', whiteSpace: 'pre-wrap' }}>
                {job.description || 'No detailed description provided.'}
              </p>

              {job.responsibilities && job.responsibilities.length > 0 && (
                <>
                  <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-border)', margin: '32px 0' }}></div>
                  <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0' }}>Responsibilities</h2>
                  <ul style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, paddingLeft: '20px', fontSize: '14px', margin: 0 }}>
                    {job.responsibilities.map((resp, i) => <li key={i} style={{ marginBottom: '8px' }}>{resp}</li>)}
                  </ul>
                </>
              )}
              
              {job.requirements && job.requirements.length > 0 && (
                <>
                  <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-border)', margin: '32px 0' }}></div>
                  <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0' }}>Requirements</h2>
                  <ul style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, paddingLeft: '20px', fontSize: '14px', margin: 0 }}>
                    {job.requirements.map((req, i) => <li key={i} style={{ marginBottom: '8px' }}>{req}</li>)}
                  </ul>
                </>
              )}
              
            </div>
          </div>

          {/* RIGHT: SUPPORTING COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
            
            {/* Job Overview Panel */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)', margin: 0 }}>Job Overview</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ color: 'var(--color-text-muted)', marginTop: '2px' }}><Calendar size={16} /></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Date Posted</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>{job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'Recently'}</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ color: 'var(--color-text-muted)', marginTop: '2px' }}><Briefcase size={16} /></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Employment Type</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>{formatEmploymentType(job.employmentType || job.type)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ color: 'var(--color-text-muted)', marginTop: '2px' }}><Building size={16} /></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Workplace Type</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>{formatWorkplaceType(job.workplaceType)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ color: 'var(--color-text-muted)', marginTop: '2px' }}><Star size={16} /></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Experience Level</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>{formatExperienceLevel(job.experienceLevel)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ color: 'var(--color-text-muted)', marginTop: '2px' }}><MapPin size={16} /></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Location</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>{job.location || 'Remote'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Company Summary Panel */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)', margin: 0 }}>About the Company</h3>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--color-text-secondary)', fontWeight: 600, fontSize: '16px' }}>
                  {initial}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text)' }}>{companyName}</span>
                  {job.companyInfo?.location && (
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{job.companyInfo.location}</span>
                  )}
                </div>
              </div>
              
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                {companyDesc}
              </p>
            </div>

          </div>

        </div>
      </div>
      
      <style>{`
        .job-detail-main-grid {
          display: grid;
          grid-template-columns: minmax(0, 2fr) minmax(280px, 0.9fr);
          gap: 24px;
        }
        @media (max-width: 1024px) {
          .job-detail-main-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
