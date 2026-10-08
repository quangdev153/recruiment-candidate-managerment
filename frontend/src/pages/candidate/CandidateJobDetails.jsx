import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { useAuth } from '../../context/AuthContext';
import { MapPin, DollarSign, Building, Clock, Bookmark, ChevronRight, Briefcase, Calendar, Star, Info } from 'lucide-react';

export default function CandidateJobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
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
      const jobData = await jobService.getJobById(id);
      setJob(jobData);
      
      setIsSaved(jobService.isJobSaved(id));
      
      const apps = await applicationService.getMyApplications(user.id);
      setHasApplied(apps.some(a => a.jobId === id));
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleSaveToggle = async () => {
    if (isSaved) {
      await jobService.unsaveJob(id);
      setIsSaved(false);
    } else {
      await jobService.saveJob(id);
      setIsSaved(true);
    }
  };

  const handleApply = () => {
    if (hasApplied) {
      navigate('/candidate/applications');
    } else {
      navigate(`/candidate/apply/${id}`);
    }
  };

  if (loading) return <div className="dashboard-page" style={{ padding: '24px 32px', color: 'var(--color-text-muted)' }}>Loading job details...</div>;
  if (!job) return <div className="dashboard-page" style={{ padding: '24px 32px' }}>Job not found.</div>;

  return (
    <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%' }}>
      
      {/* Top Banner Shell - Restrained, no massive hero */}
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
              {job.company?.charAt(0) || 'C'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h1 style={{ fontSize: '28px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>
                {job.title}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary)', fontSize: '15px', fontWeight: 500 }}>
                <Building size={15}/> {job.company || 'Unknown Company'}
              </div>
              <div style={{ display: 'flex', gap: '16px', color: 'var(--color-text-muted)', fontSize: '14px', flexWrap: 'wrap', marginTop: '4px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={14}/> {job.location || 'Remote'}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Briefcase size={14}/> {job.type || 'Full-time'}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-success)', fontWeight: 500 }}>
                  <DollarSign size={14}/> {job.salary?.min ? `$${job.salary.min.toLocaleString()} - $${job.salary.max.toLocaleString()}` : 'Competitive'}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            <button 
              onClick={handleSaveToggle} 
              className="btn btn-secondary" 
              style={{ padding: '10px 16px', color: isSaved ? 'var(--color-info)' : 'var(--color-text)' }}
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
              
              {job.requirements && job.requirements.length > 0 && (
                <>
                  <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-border)', margin: '32px 0' }}></div>
                  <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0' }}>Requirements</h2>
                  <ul style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, paddingLeft: '20px', fontSize: '14px', margin: 0 }}>
                    {job.requirements.map((req, i) => <li key={i} style={{ marginBottom: '8px' }}>{req}</li>)}
                  </ul>
                </>
              )}

              {/* Mocking additional sections to fulfill natural grouping layout request */}
              <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--color-border)', margin: '32px 0' }}></div>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0' }}>Benefits & Perks</h2>
              <ul style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, paddingLeft: '20px', fontSize: '14px', margin: 0 }}>
                <li style={{ marginBottom: '8px' }}>Comprehensive health, dental, and vision coverage</li>
                <li style={{ marginBottom: '8px' }}>Flexible work arrangements and remote options</li>
                <li style={{ marginBottom: '8px' }}>Professional development budget</li>
              </ul>
              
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
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>{job.postedAt ? new Date(job.postedAt).toLocaleDateString() : 'Recently'}</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ color: 'var(--color-text-muted)', marginTop: '2px' }}><Briefcase size={16} /></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Employment Type</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>{job.type || 'Full-time'}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ color: 'var(--color-text-muted)', marginTop: '2px' }}><Star size={16} /></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Experience Level</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>{job.experienceLevel || 'Mid-Senior level'}</span>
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
                  {job.company?.charAt(0) || 'C'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text)' }}>{job.company || 'Unknown Company'}</span>
                  <Link to="#" style={{ fontSize: '12px', color: 'var(--color-accent-teal)', textDecoration: 'none' }}>View Company Profile</Link>
                </div>
              </div>
              
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                A leading technology company focused on delivering innovative solutions to complex problems in the modern digital landscape.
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
