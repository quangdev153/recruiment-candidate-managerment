import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { recruiterService } from '../../services/recruiterService';
import { Calendar, Clock, Video, Check, X, ChevronRight, Briefcase, FileText, Filter } from 'lucide-react';

export default function RecruiterInterviews() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await recruiterService.getInterviews();
      const list = Array.isArray(data) ? data : [];
      // Sort by date ascending
      list.sort((a, b) => new Date(a.scheduledAt || a.date || 0) - new Date(b.scheduledAt || b.date || 0));
      setInterviews(list);
    } catch (e) {
      console.error(e);
      setError('Failed to load interviews.');
    } finally {
      setLoading(false);
    }
  };

  const markCompleted = async (id) => {
    try {
      await recruiterService.updateInterviewStatus(id, 'COMPLETED');
      fetchInterviews();
    } catch (e) {
      console.error(e);
      alert(e.message || 'Failed to complete interview');
    }
  };

  const cancelInterview = async (id) => {
    const reason = window.prompt('Enter reason for cancellation (optional):', 'Cancelled by Recruiter');
    if (reason === null) return; // user clicked Cancel on prompt
    try {
      await recruiterService.updateInterviewStatus(id, 'CANCELLED', reason || 'Cancelled by Recruiter');
      fetchInterviews();
    } catch (e) {
      console.error(e);
      alert(e.message || 'Failed to cancel interview');
    }
  };

  if (loading) return <div className="recruiter-workspace" style={{ color: 'var(--color-text-muted)' }}>Loading interviews...</div>;

  const upcoming = interviews.filter(i => i.status === 'SCHEDULED');
  const past = interviews.filter(i => i.status !== 'SCHEDULED');
  
  const showUpcoming = filter === 'All' || filter === 'Upcoming';
  const showPast = filter === 'All' || filter === 'Past';

  const renderInterviewRow = (interview, isPast) => {
    const candidateInitial = interview.candidate?.firstName?.charAt(0) || 'C';
    const statusColor = interview.status === 'SCHEDULED' 
      ? { bg: 'var(--color-info-bg)', color: 'var(--color-info)' } 
      : interview.status === 'COMPLETED' 
        ? { bg: 'var(--color-success-bg)', color: 'var(--color-success)' } 
        : { bg: 'var(--color-error-bg)', color: 'var(--color-error)' };

    const interviewDate = new Date(interview.scheduledAt || interview.date || new Date());

    return (
      <div key={interview.id} className="interview-row" style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1.5fr 1fr auto', gap: '16px', padding: '16px 24px', borderBottom: '1px solid var(--color-border)', alignItems: 'center' }}>
        {/* Candidate & App */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
          <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 600, flexShrink: 0 }}>
            {candidateInitial}
          </div>
          <div style={{ minWidth: 0 }}>
            <Link to={`/recruiter/candidates/${interview.candidateId || interview.candidate?.id}`} style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '14px', textDecoration: 'none', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} className="hover-text-primary">
              {interview.candidate?.firstName} {interview.candidate?.lastName}
            </Link>
            {interview.applicationId && (
              <Link to={`/recruiter/applications/${interview.applicationId || interview.application?.id}`} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px', textDecoration: 'none' }} className="hover-text-primary">
                <FileText size={12} /> View Application
              </Link>
            )}
          </div>
        </div>

        {/* Job */}
        <div style={{ minWidth: 0 }}>
          <Link to={`/recruiter/jobs/${interview.jobId || interview.job?.id}`} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-secondary)', fontSize: '14px', textDecoration: 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} className="hover-text-primary">
            <Briefcase size={14} style={{ flexShrink: 0 }} /> 
            {interview.job?.title || 'Unknown Job'}
          </Link>
        </div>

        {/* Date & Time */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>
            <Calendar size={14} /> {interviewDate.toLocaleDateString()}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            <Clock size={14} /> {interviewDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>

        {/* Status */}
        <div>
          <span style={{ backgroundColor: statusColor.bg, color: statusColor.color, padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {interview.status}
          </span>
          {!isPast && (
             <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '6px' }}>
               <Video size={11} /> {interview.type || 'ONLINE'}
             </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end' }}>
           {!isPast && interview.status === 'SCHEDULED' && (
             <>
               <button onClick={() => markCompleted(interview.id)} className="btn btn-ghost" style={{ color: 'var(--color-success)', padding: '6px', borderRadius: 'var(--radius-sm)' }} title="Mark Completed">
                 <Check size={16} />
               </button>
               <button onClick={() => cancelInterview(interview.id)} className="btn btn-ghost" style={{ color: 'var(--color-error)', padding: '6px', borderRadius: 'var(--radius-sm)' }} title="Cancel Interview">
                 <X size={16} />
               </button>
             </>
           )}
        </div>
      </div>
    );
  };

  return (
    <div className="recruiter-workspace">
      {/* Breadcrumb */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/recruiter/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Recruiter Space</Link>
            <ChevronRight size={12} /> Interviews
          </span>
        </div>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>Interviews</h1>
          <p style={{ margin: 0, fontSize: '15px', color: 'var(--color-text-muted)' }}>Manage scheduled meetings with candidates.</p>
        </div>
      </div>

      {error && (
        <div style={{ padding: '16px 20px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderRadius: 'var(--radius-md)', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>{error}</span>
          <button onClick={fetchInterviews} className="btn" style={{ padding: '4px 10px', fontSize: '12px', border: '1px solid currentColor', background: 'transparent', color: 'inherit' }}>Retry</button>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '0 12px', width: '200px' }}>
          <Filter size={16} color="var(--color-text-muted)" />
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ border: 'none', background: 'transparent', padding: '10px 12px', width: '100%', outline: 'none', fontSize: '14px', color: 'var(--color-text)', cursor: 'pointer' }}
          >
            <option value="All">All Interviews</option>
            <option value="Upcoming">Upcoming Only</option>
            <option value="Past">Past Only</option>
          </select>
        </div>
      </div>

      {interviews.length === 0 ? (
        <div style={{ padding: '64px 32px', textAlign: 'center', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
          <p style={{ fontSize: '15px', marginBottom: '16px' }}>No interviews found.</p>
          <Link to="/recruiter/applications" className="btn btn-primary" style={{ padding: '8px 16px', display: 'inline-flex' }}>
            View Applications
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {showUpcoming && (
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                 Upcoming Interviews <span className="badge" style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>{upcoming.length}</span>
              </h2>
              {upcoming.length > 0 ? (
                <div className="panel" style={{ backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
                  {/* Header Row */}
                  <div className="interview-list-header" style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1.5fr 1fr auto', gap: '16px', padding: '12px 24px', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-subtle)', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <div>Candidate</div>
                    <div>Job</div>
                    <div>Schedule</div>
                    <div>Status</div>
                    <div style={{ textAlign: 'right' }}>Actions</div>
                  </div>
                  {upcoming.map(i => renderInterviewRow(i, false))}
                </div>
              ) : (
                <p style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>No upcoming interviews scheduled.</p>
              )}
            </div>
          )}

          {showPast && (
            <div style={{ opacity: showUpcoming ? 0.8 : 1 }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                 Past Interviews <span className="badge" style={{ backgroundColor: 'var(--color-bg-subtle)', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)' }}>{past.length}</span>
              </h2>
              {past.length > 0 ? (
                <div className="panel" style={{ backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
                  <div className="interview-list-header" style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1.5fr 1fr auto', gap: '16px', padding: '12px 24px', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-subtle)', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <div>Candidate</div>
                    <div>Job</div>
                    <div>Schedule</div>
                    <div>Final Status</div>
                    <div></div>
                  </div>
                  {past.map(i => renderInterviewRow(i, true))}
                </div>
              ) : (
                <p style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>No past interviews.</p>
              )}
            </div>
          )}

        </div>
      )}

      <style>{`
        .recruiter-workspace {
          width: 100%;
          max-width: 100%;
          margin: 0 auto;
          padding: 32px 40px;
          box-sizing: border-box;
        }

        .hover-text-primary:hover {
          color: var(--color-primary) !important;
        }

        .interview-row:last-child {
          border-bottom: none !important;
        }

        @media (max-width: 992px) {
          .interview-list-header {
            display: none !important;
          }
          
          .interview-row {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
            padding: 20px !important;
          }

          .interview-row > div:last-child {
             justify-content: flex-start !important;
             margin-top: 8px;
          }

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