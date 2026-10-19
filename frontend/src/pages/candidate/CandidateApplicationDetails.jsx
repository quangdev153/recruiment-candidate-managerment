import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { candidateService } from '../../services/candidateService';
import { messageService } from '../../services/messageService';
import { Calendar, FileText, Clock, ChevronRight, Building, MapPin, MessageSquare, Briefcase, CheckCircle, X, AlertCircle } from 'lucide-react';

export default function CandidateApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openingChat, setOpeningChat] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ open: false, decision: null });
  const [respondingOffer, setRespondingOffer] = useState(false);
  const [offerError, setOfferError] = useState(null);

  const handleOfferResponse = async (decision) => {
    if (respondingOffer || !app?.id) return;
    setRespondingOffer(true);
    setOfferError(null);
    try {
      await candidateService.respondToOffer(app.id, decision);
      setConfirmModal({ open: false, decision: null });
      await fetchApplicationDetails();
    } catch (err) {
      console.error('Failed to respond to offer:', err);
      setOfferError(err.message || 'Failed to submit response. Please try again.');
    } finally {
      setRespondingOffer(false);
    }
  };

  const handleOpenMessages = async () => {
    if (openingChat || !app?.id) return;
    setOpeningChat(true);
    try {
      const conv = await messageService.getOrCreateConversationByApplication(app.id);
      const convId = conv?.id || conv?._id;
      if (convId) {
        navigate(`/candidate/messages?conversationId=${convId}`);
      } else {
        navigate('/candidate/messages');
      }
    } catch (err) {
      console.error('Failed to open messages for application:', err);
      navigate('/candidate/messages');
    } finally {
      setOpeningChat(false);
    }
  };

  useEffect(() => {
    fetchApplicationDetails();
  }, [id]);

  const fetchApplicationDetails = async () => {
    setLoading(true);
    try {
      const applicationData = await candidateService.getApplicationById(id);
      setApp(applicationData);
    } catch (e) {
      console.error('Error fetching application details:', e);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'SUBMITTED': return { bg: 'var(--color-info-bg)', color: 'var(--color-info)' };
      case 'UNDER_REVIEW': return { bg: 'var(--color-info-bg)', color: 'var(--color-info)' };
      case 'SHORTLISTED': return { bg: 'var(--color-indigo-bg)', color: 'var(--color-indigo)' };
      case 'INTERVIEW': return { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' };
      case 'OFFER': return { bg: 'var(--color-success-bg)', color: 'var(--color-success)' };
      case 'HIRED': return { bg: 'var(--color-success-bg)', color: 'var(--color-success)' };
      case 'REJECTED': return { bg: 'var(--color-error-bg)', color: 'var(--color-error)' };
      case 'WITHDRAWN': return { bg: 'var(--color-bg)', color: 'var(--color-text-muted)' };
      default: return { bg: 'var(--color-primary-soft)', color: 'var(--color-text-secondary)' };
    }
  };

  const formatStatus = (status) => {
    if (!status) return 'Submitted';
    return status.replace('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  };

  if (loading) return <div className="dashboard-page" style={{ padding: '24px 32px', color: 'var(--color-text-muted)' }}>Loading details...</div>;
  if (!app) return <div className="dashboard-page" style={{ padding: '24px 32px' }}>Application not found or access denied.</div>;

  const statusColors = getStatusColor(app.status);
  const job = app.job || {};
  const companyName = app.company || job.company?.name || (typeof job.company === 'string' ? job.company : '') || 'Company';
  const historyList = Array.isArray(app.statusHistory) && app.statusHistory.length > 0
    ? app.statusHistory
    : (Array.isArray(app.history) ? app.history : []);

  return (
    <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%' }}>
      
      {/* Top Banner Shell */}
      <section style={{ width: '100%', backgroundColor: 'transparent', padding: '24px 32px 16px', display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
        
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/candidate" style={{ color: 'inherit', textDecoration: 'none' }}>Candidate Space</Link> 
            <ChevronRight size={12} /> 
            <Link to="/candidate/applications" style={{ color: 'inherit', textDecoration: 'none' }}>My Applications</Link> 
            <ChevronRight size={12} /> 
            Application Detail
          </span>
        </div>

        {/* Top Application Summary */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '24px' }}>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--color-text-secondary)', fontWeight: 600, fontSize: '24px', boxShadow: 'var(--shadow-sm)' }}>
              {companyName.charAt(0).toUpperCase()}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>
                {job.title || 'Job Application'}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', marginTop: '2px' }}>
                <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
                  <Building size={14} /> {companyName}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MapPin size={14} /> {job.location || 'Remote'}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Calendar size={14} /> Applied: {new Date(app.appliedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
             <span className="badge" style={{ backgroundColor: statusColors.bg, color: statusColors.color, padding: '6px 16px', fontSize: '14px', fontWeight: 600 }}>
               {formatStatus(app.status)}
             </span>
          </div>
        </div>
      </section>

      <div style={{ width: '100%', padding: '16px 32px 48px', minWidth: 0 }}>
        
        {/* Two-Column Layout */}
        <div className="app-detail-main-grid" style={{ minWidth: 0 }}>
          
          {/* LEFT: MAIN CONTENT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 }}>
            
            {/* Application Progress from statusHistory DTO */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '24px', margin: '0 0 24px 0', color: 'var(--color-text)' }}>Application Progress</h2>
              
              {historyList.length === 0 ? (
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--color-accent-teal)', marginTop: '4px' }} />
                  <div>
                    <p style={{ margin: '0 0 4px 0', fontWeight: 600, color: 'var(--color-text)', fontSize: '14px' }}>{formatStatus(app.status)}</p>
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-muted)' }}>
                      Applied on {new Date(app.appliedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                  {historyList.map((h, i) => (
                    <div key={i} style={{ display: 'flex', gap: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '24px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: i === historyList.length - 1 ? 'var(--color-accent-teal)' : 'var(--color-border)', marginTop: '4px', border: '2px solid var(--color-card-bg)', outline: `2px solid ${i === historyList.length - 1 ? 'var(--color-accent-soft)' : 'transparent'}` }} />
                        {i !== historyList.length - 1 && <div style={{ width: '2px', flex: 1, backgroundColor: 'var(--color-border)', margin: '4px 0' }} />}
                      </div>
                      <div style={{ paddingBottom: '24px', flex: 1 }}>
                        <p style={{ margin: '0 0 4px 0', fontWeight: 600, color: 'var(--color-text)', fontSize: '14px' }}>{formatStatus(h.toStatus || h.status)}</p>
                        <p style={{ margin: '0 0 6px 0', fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                          {h.note || h.description || `Status changed to ${formatStatus(h.toStatus || h.status)}`}
                        </p>
                        <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={12}/> {new Date(h.changedAt || h.timestamp || h.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submitted Application */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', margin: '0 0 20px 0', color: 'var(--color-text)' }}>Submitted Content</h2>
              
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-secondary)', margin: '0 0 12px 0' }}>Submitted Resume / CV</h3>
              <div style={{ padding: '16px', backgroundColor: 'var(--color-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-card-bg)', color: 'var(--color-error)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)', flexShrink: 0 }}>
                  <FileText size={20} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text)' }}>
                    {app.submittedCvName || app.cvId?.fileName || 'Attached_Resume.pdf'}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Attached at submission</span>
                </div>
              </div>

              {app.coverLetter && (
                <div style={{ marginTop: '24px' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-secondary)', margin: '0 0 12px 0' }}>Cover Letter</h3>
                  <div style={{ padding: '16px', backgroundColor: 'var(--color-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px', color: 'var(--color-text)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                    {app.coverLetter}
                  </div>
                </div>
              )}
            </div>

            {/* Job Information Summary */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '32px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>{job.title}</h3>
                <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                  {companyName} • {job.location || 'Remote'} • {job.employmentType || 'Full-time'}
                </span>
              </div>
              {app.jobId && (
                <Link to={`/candidate/jobs/${app.jobId?._id || app.jobId?.id || app.jobId}`} className="btn btn-secondary" style={{ textDecoration: 'none', fontSize: '13px', padding: '8px 16px' }}>
                  View Job
                </Link>
              )}
            </div>

          </div>

          {/* RIGHT: SUPPORTING COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
            
            {/* Next Action Panel */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)', margin: 0 }}>Status Update</h3>
              
              {app.status === 'INTERVIEW' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ padding: '12px', backgroundColor: 'var(--color-warning-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warning)' }}>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text)', fontWeight: 500 }}>Interview Scheduled</p>
                    <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--color-text-secondary)' }}>Check your interviews tab for upcoming meeting details.</p>
                  </div>
                  <button onClick={() => navigate('/candidate/interviews')} className="btn btn-primary" style={{ width: '100%' }}>
                    View Interviews
                  </button>
                </div>
              ) : app.status === 'OFFER' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ padding: '14px', backgroundColor: 'var(--color-indigo-bg, #eef2ff)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-indigo, #6366f1)' }}>
                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text)', fontWeight: 600 }}>Job Offer Received</p>
                    <p style={{ margin: '6px 0 0 0', fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                      Congratulations! The recruiter has sent you a job offer.
                    </p>
                  </div>
                  {offerError && (
                    <div style={{ padding: '10px 12px', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderRadius: 'var(--radius-sm)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <AlertCircle size={14} /> {offerError}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={() => setConfirmModal({ open: true, decision: 'ACCEPT' })}
                      disabled={respondingOffer}
                      className="btn btn-primary"
                      style={{
                        flex: 1,
                        justifyContent: 'center',
                        backgroundColor: 'var(--color-success, #10b981)',
                        borderColor: 'var(--color-success, #10b981)',
                        color: '#fff',
                        fontWeight: 600,
                        fontSize: '13px',
                        padding: '10px 12px',
                      }}
                    >
                      Accept Offer
                    </button>
                    <button
                      onClick={() => setConfirmModal({ open: true, decision: 'DECLINE' })}
                      disabled={respondingOffer}
                      className="btn btn-secondary"
                      style={{
                        flex: 1,
                        justifyContent: 'center',
                        backgroundColor: 'var(--color-error-bg, #fef2f2)',
                        borderColor: 'var(--color-error, #ef4444)',
                        color: 'var(--color-error, #ef4444)',
                        fontWeight: 600,
                        fontSize: '13px',
                        padding: '10px 12px',
                      }}
                    >
                      Decline Offer
                    </button>
                  </div>
                </div>
              ) : app.status === 'HIRED' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ padding: '14px', backgroundColor: 'var(--color-success-bg, #ecfdf5)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-success, #10b981)' }}>
                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-success, #059669)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle size={16} /> Offer Accepted
                    </p>
                    <p style={{ margin: '6px 0 0 0', fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                      Congratulations! You have accepted the job offer for this position.
                    </p>
                  </div>
                </div>
              ) : app.status === 'REJECTED' ? (
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  The application has been closed. Thank you for your interest.
                </p>
              ) : (
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  Your application is currently being processed. No action is required from your side at this moment.
                </p>
              )}
            </div>

            {/* Contact / Messages */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '12px', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)', margin: 0 }}>Communication</h3>
              <button 
                onClick={handleOpenMessages} 
                disabled={openingChat}
                className="btn btn-secondary" 
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <MessageSquare size={16} /> {openingChat ? 'Opening...' : 'Open Messages'}
              </button>
            </div>

            {/* Application Metadata */}
            <div style={{ backgroundColor: 'var(--color-card-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)', margin: 0 }}>Details</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Application ID</span>
                  <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>#{app.id.substring(0, 8)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Submitted</span>
                  <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>{new Date(app.appliedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmModal.open && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: 'var(--color-card-bg)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-lg)',
              width: '100%',
              maxWidth: '440px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: 'var(--color-text)' }}>
                {confirmModal.decision === 'ACCEPT' ? 'Accept Job Offer' : 'Decline Job Offer'}
              </h3>
              <button
                onClick={() => setConfirmModal({ open: false, decision: null })}
                className="btn btn-ghost btn-icon"
                style={{ padding: '6px' }}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              {confirmModal.decision === 'ACCEPT'
                ? 'Are you sure you want to accept this job offer?'
                : 'Are you sure you want to decline this job offer?'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                onClick={() => setConfirmModal({ open: false, decision: null })}
                disabled={respondingOffer}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => handleOfferResponse(confirmModal.decision)}
                disabled={respondingOffer}
                className="btn btn-primary"
                style={{
                  backgroundColor:
                    confirmModal.decision === 'ACCEPT' ? 'var(--color-success, #10b981)' : 'var(--color-error, #ef4444)',
                  borderColor:
                    confirmModal.decision === 'ACCEPT' ? 'var(--color-success, #10b981)' : 'var(--color-error, #ef4444)',
                  color: '#fff',
                }}
              >
                {respondingOffer ? 'Processing...' : confirmModal.decision === 'ACCEPT' ? 'Confirm Accept' : 'Confirm Decline'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .app-detail-main-grid {
          display: grid;
          grid-template-columns: minmax(0, 2fr) minmax(280px, 0.9fr);
          gap: 24px;
        }
        @media (max-width: 1024px) {
          .app-detail-main-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
