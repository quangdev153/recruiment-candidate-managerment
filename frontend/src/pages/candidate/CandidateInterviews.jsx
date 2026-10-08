import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { interviewService } from '../../services/interviewService';
import { jobService } from '../../services/jobService';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Clock, MapPin, Video, MonitorPlay, ChevronRight, Briefcase } from 'lucide-react';
import Modal from '../../components/Modal';

export default function CandidateInterviews() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('UPCOMING'); // UPCOMING, PAST, ALL
  const [cancelModal, setCancelModal] = useState({ isOpen: false, id: null });
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    setLoading(true);
    try {
      const ints = await interviewService.getMyInterviews(user.id);
      
      const intsWithJobs = await Promise.all(
        ints.map(async (i) => {
          try {
            const job = await jobService.getJobById(i.jobId);
            return { ...i, job };
          } catch (e) {
            return { ...i, job: { title: 'Unknown Job', company: 'Unknown Company', location: 'Unknown' } };
          }
        })
      );
      
      setInterviews(intsWithJobs.sort((a, b) => new Date(a.date) - new Date(b.date)));
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleCancel = async (e) => {
    e.preventDefault();
    try {
      await interviewService.cancelInterview(cancelModal.id, 'Candidate requested cancellation');
      setCancelModal({ isOpen: false, id: null });
      fetchInterviews();
    } catch (e) {
      alert(e.message);
    }
  };

  const isPast = (dateStr) => new Date(dateStr) < new Date();

  const filteredInterviews = useMemo(() => {
    if (filter === 'UPCOMING') {
      return interviews.filter(i => !isPast(i.date) && i.status !== 'CANCELLED');
    }
    if (filter === 'PAST') {
      return interviews.filter(i => isPast(i.date) || i.status === 'CANCELLED');
    }
    return interviews;
  }, [interviews, filter]);

  const upcomingInterviews = filteredInterviews.filter(i => !isPast(i.date) && i.status !== 'CANCELLED');
  const pastInterviews = filteredInterviews.filter(i => isPast(i.date) || i.status === 'CANCELLED');

  return (
    <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%' }}>
      
      {/* Top Banner Shell */}
      <section style={{ width: '100%', backgroundColor: 'transparent', padding: '24px 32px 16px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/candidate" style={{ color: 'inherit', textDecoration: 'none' }}>Candidate Space</Link> 
            <ChevronRight size={12} /> 
            Interviews
          </span>
        </div>
        
        <h1 style={{ fontSize: '28px', fontWeight: 600, margin: '4px 0 0 0', color: 'var(--color-text)' }}>
          My Interviews
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', margin: 0 }}>
          Manage your upcoming and past interview schedules.
        </p>
      </section>

      <div style={{ width: '100%', padding: '16px 32px 48px', minWidth: 0 }}>
        
        {/* Compact Filters */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', flexWrap: 'wrap' }}>
          <button 
            onClick={() => setFilter('UPCOMING')}
            className={`btn ${filter === 'UPCOMING' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding: '8px 16px', fontSize: '13px', height: '36px', borderRadius: 'var(--radius-md)', backgroundColor: filter === 'UPCOMING' ? 'var(--color-text)' : 'transparent', color: filter === 'UPCOMING' ? '#fff' : 'var(--color-text-muted)' }}
          >
            Upcoming
          </button>
          <button 
            onClick={() => setFilter('PAST')}
            className={`btn ${filter === 'PAST' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding: '8px 16px', fontSize: '13px', height: '36px', borderRadius: 'var(--radius-md)', backgroundColor: filter === 'PAST' ? 'var(--color-text)' : 'transparent', color: filter === 'PAST' ? '#fff' : 'var(--color-text-muted)' }}
          >
            Past
          </button>
          <button 
            onClick={() => setFilter('ALL')}
            className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding: '8px 16px', fontSize: '13px', height: '36px', borderRadius: 'var(--radius-md)', backgroundColor: filter === 'ALL' ? 'var(--color-text)' : 'transparent', color: filter === 'ALL' ? '#fff' : 'var(--color-text-muted)' }}
          >
            All Interviews
          </button>
        </div>

        {/* Content Area */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[1,2].map(i => (
              <div key={i} style={{ height: '140px', backgroundColor: 'var(--color-border)', borderRadius: 'var(--radius-lg)', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
            ))}
          </div>
        ) : filteredInterviews.length === 0 ? (
          <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '48px 24px', borderRadius: 'var(--radius-lg)', textAlign: 'center', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
            <MonitorPlay size={48} color="var(--color-border-hover)" style={{ marginBottom: '16px', opacity: 0.5 }} />
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>No {filter === 'ALL' ? '' : filter.toLowerCase()} interviews found</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', margin: 0 }}>You have no scheduled interviews at the moment.</p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '20px' }}>
              <button onClick={() => navigate('/candidate/applications')} className="btn btn-secondary">
                View My Applications
              </button>
              <button onClick={() => navigate('/candidate/jobs')} className="btn btn-ghost">
                Explore Jobs
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
            
            {/* UPCOMING SECTION */}
            {upcomingInterviews.length > 0 && (
              <div>
                {(filter === 'ALL') && <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0' }}>Upcoming</h2>}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {upcomingInterviews.map((interview, idx) => {
                    const isFirst = idx === 0;
                    return (
                      <div key={interview.id} style={{ 
                        padding: '24px', 
                        backgroundColor: 'var(--color-card-bg)', 
                        borderRadius: 'var(--radius-lg)', 
                        boxShadow: isFirst ? 'var(--shadow-md)' : 'var(--shadow-sm)', 
                        border: isFirst ? '1px solid var(--color-border-hover)' : '1px solid var(--color-border)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '20px'
                      }}>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 600, flexShrink: 0 }}>
                              {interview.job.company?.charAt(0) || 'C'}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--color-text)' }}>{interview.job.title}</h3>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Briefcase size={14}/> {interview.job.company}</span>
                                <span>•</span>
                                <span>{interview.round || 'Initial Interview'}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                             <span className="badge" style={{ backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)', fontSize: '12px', fontWeight: 600, padding: '4px 10px' }}>
                               Scheduled
                             </span>
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '24px', color: 'var(--color-text)', fontSize: '13px', flexWrap: 'wrap', backgroundColor: 'var(--color-bg)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <span style={{ color: 'var(--color-text-muted)', fontSize: '12px', fontWeight: 500 }}>Date & Time</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
                              <Calendar size={14} color="var(--color-text-secondary)"/> 
                              {new Date(interview.date).toLocaleDateString()} at {new Date(interview.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </div>
                          
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <span style={{ color: 'var(--color-text-muted)', fontSize: '12px', fontWeight: 500 }}>Location / Type</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
                              {interview.type === 'ONLINE' ? <Video size={14} color="var(--color-text-secondary)"/> : <MapPin size={14} color="var(--color-text-secondary)"/>} 
                              {interview.type === 'ONLINE' ? 'Online Video Call' : 'Onsite Meeting'}
                            </span>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <span style={{ color: 'var(--color-text-muted)', fontSize: '12px', fontWeight: 500 }}>Details</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
                              {interview.location}
                            </span>
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                          <div style={{ display: 'flex', gap: '12px' }}>
                            {interview.type === 'ONLINE' ? (
                              <button className="btn btn-primary" style={{ backgroundColor: 'var(--color-text)', color: '#fff', fontSize: '13px', padding: '8px 16px' }}>
                                Join Interview
                              </button>
                            ) : (
                              <button className="btn btn-primary" style={{ backgroundColor: 'var(--color-text)', color: '#fff', fontSize: '13px', padding: '8px 16px' }}>
                                View Location
                              </button>
                            )}
                            <button onClick={() => navigate(`/candidate/applications/${interview.applicationId}`)} className="btn btn-secondary" style={{ fontSize: '13px', padding: '8px 16px' }}>
                              View Application
                            </button>
                          </div>
                          
                          <button onClick={() => setCancelModal({ isOpen: true, id: interview.id })} className="btn-ghost" style={{ color: 'var(--color-error)', fontSize: '13px', fontWeight: 500, padding: 0, border: 'none', background: 'transparent' }}>
                            Cancel Interview
                          </button>
                        </div>
                        
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PAST SECTION */}
            {pastInterviews.length > 0 && (
              <div>
                {(filter === 'ALL') && <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0' }}>Past Interviews</h2>}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {pastInterviews.map(interview => (
                    <div key={interview.id} style={{ 
                      padding: '16px 20px', 
                      backgroundColor: 'transparent', 
                      borderRadius: 'var(--radius-md)', 
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '16px',
                      flexWrap: 'wrap',
                      opacity: 0.8
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                         <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 600, color: 'var(--color-text-secondary)', flexShrink: 0 }}>
                           {interview.job.company?.charAt(0) || 'C'}
                         </div>
                         <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                           <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text)' }}>{interview.job.title}</span>
                           <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>{interview.job.company} • {new Date(interview.date).toLocaleDateString()}</span>
                         </div>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <span className="badge" style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text-muted)', fontSize: '12px' }}>
                           {interview.status === 'CANCELLED' ? 'Cancelled' : 'Completed'}
                        </span>
                        <button onClick={() => navigate(`/candidate/applications/${interview.applicationId}`)} className="btn-ghost" style={{ fontSize: '13px', fontWeight: 500, padding: 0, border: 'none', background: 'transparent' }}>
                          View Application
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
          </div>
        )}
      </div>

      <Modal isOpen={cancelModal.isOpen} onClose={() => setCancelModal({ isOpen: false, id: null })} title="Cancel Interview">
        <form onSubmit={handleCancel}>
          <p style={{ margin: '0 0 24px 0', fontSize: '14px', color: 'var(--color-text)', lineHeight: 1.5 }}>
            Are you sure you want to cancel this interview? This action cannot be undone and may negatively impact your application.
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="button" onClick={() => setCancelModal({ isOpen: false, id: null })} className="btn btn-ghost">Go Back</button>
            <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--color-error)', color: '#fff' }}>Cancel Interview</button>
          </div>
        </form>
      </Modal>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }
      `}</style>
    </div>
  );
}
