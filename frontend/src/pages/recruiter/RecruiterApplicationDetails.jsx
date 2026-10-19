import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { recruiterService } from '../../services/recruiterService';
import { messageService } from '../../services/messageService';
import {
  ArrowLeft,
  User,
  Briefcase,
  FileText,
  ChevronRight,
  Mail,
  MapPin,
  ExternalLink,
  MessageSquare,
  Calendar,
  History,
  Clock,
  Video,
  X,
} from 'lucide-react';

const getStatusColor = (status) => {
  switch (status) {
    case 'SUBMITTED':
      return { bg: 'var(--color-info-bg)', color: 'var(--color-info)' };
    case 'UNDER_REVIEW':
      return { bg: '#cffafe', color: '#0891b2' };
    case 'SHORTLISTED':
      return { bg: 'var(--color-indigo-bg)', color: 'var(--color-indigo)' };
    case 'INTERVIEW':
      return { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' };
    case 'OFFER':
      return { bg: '#ede9fe', color: '#7c3aed' };
    case 'HIRED':
      return { bg: 'var(--color-success-bg)', color: 'var(--color-success)' };
    case 'REJECTED':
      return { bg: 'var(--color-error-bg)', color: 'var(--color-error)' };
    case 'WITHDRAWN':
      return { bg: 'var(--color-primary-soft)', color: 'var(--color-text-muted)' };
    default:
      return { bg: 'var(--color-primary-soft)', color: 'var(--color-text-secondary)' };
  }
};

export default function RecruiterApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [openingChat, setOpeningChat] = useState(false);

  const handleOpenMessages = async () => {
    if (openingChat || !app?.id) return;
    setOpeningChat(true);
    try {
      const conv = await messageService.getOrCreateConversationByApplication(app.id);
      const convId = conv?.id || conv?._id;
      if (convId) {
        navigate(`/recruiter/messages?conversationId=${convId}`);
      } else {
        navigate('/recruiter/messages');
      }
    } catch (err) {
      console.error('Failed to open messages for application:', err);
      navigate('/recruiter/messages');
    } finally {
      setOpeningChat(false);
    }
  };

  // Schedule Interview modal state
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [scheduleError, setScheduleError] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({
    date: '',
    time: '10:00',
    durationMinutes: 60,
    type: 'ONLINE',
    meetingLink: '',
    location: '',
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await recruiterService.getApplicationById(id);
      if (data && (data.id || data._id)) {
        setApp(data);
      } else {
        setApp(null);
      }
    } catch (e) {
      console.error(e);
      setError('Failed to load application details.');
    } finally {
      setLoading(false);
    }
  };

  const moveApplication = async (newStage) => {
    if (newStage === 'WITHDRAWN') {
      alert('Recruiters are not allowed to set status to WITHDRAWN');
      return;
    }
    setUpdating(true);
    try {
      await recruiterService.updateApplicationStatus(app.id, newStage, `Moved to ${newStage}`);
      await fetchData();
    } catch (err) {
      alert(err.message || 'Failed to update application status');
    } finally {
      setUpdating(false);
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    setScheduleError(null);

    if (!scheduleForm.date || !scheduleForm.time) {
      setScheduleError('Please specify both interview date and time.');
      return;
    }

    const scheduledDate = new Date(`${scheduleForm.date}T${scheduleForm.time}:00`);
    if (isNaN(scheduledDate.getTime())) {
      setScheduleError('Invalid date or time.');
      return;
    }

    if (scheduledDate <= new Date()) {
      setScheduleError('Scheduled date and time must be in the future.');
      return;
    }

    if (scheduleForm.type === 'ONLINE' && !scheduleForm.meetingLink.trim()) {
      setScheduleError('Meeting link is required for ONLINE interviews.');
      return;
    }

    if (scheduleForm.type === 'ONSITE' && !scheduleForm.location.trim()) {
      setScheduleError('Location is required for ONSITE interviews.');
      return;
    }

    setScheduling(true);
    try {
      await recruiterService.scheduleInterview({
        applicationId: app.id,
        scheduledAt: scheduledDate.toISOString(),
        durationMinutes: Number(scheduleForm.durationMinutes),
        type: scheduleForm.type,
        meetingLink: scheduleForm.type === 'ONLINE' ? scheduleForm.meetingLink.trim() : '',
        location: scheduleForm.type === 'ONSITE' ? scheduleForm.location.trim() : (scheduleForm.location ? scheduleForm.location.trim() : ''),
        notes: scheduleForm.notes ? scheduleForm.notes.trim() : '',
      });
      setShowScheduleModal(false);
      setScheduleForm({
        date: '',
        time: '10:00',
        durationMinutes: 60,
        type: 'ONLINE',
        meetingLink: '',
        location: '',
        notes: '',
      });
      await fetchData();
    } catch (err) {
      setScheduleError(err.message || 'Failed to schedule interview');
    } finally {
      setScheduling(false);
    }
  };

  if (loading)
    return (
      <div className="recruiter-workspace" style={{ color: 'var(--color-text-muted)' }}>
        Loading application details...
      </div>
    );

  if (error)
    return (
      <div className="recruiter-workspace">
        <div
          style={{
            padding: '24px',
            backgroundColor: 'var(--color-error-bg)',
            color: 'var(--color-error)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>{error}</span>
          <button
            onClick={() => navigate('/recruiter/applications')}
            className="btn"
            style={{
              padding: '6px 12px',
              backgroundColor: 'transparent',
              border: '1px solid currentColor',
              color: 'inherit',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            Back to Applications
          </button>
        </div>
      </div>
    );

  if (!app)
    return (
      <div className="recruiter-workspace">
        <div
          style={{
            padding: '32px',
            textAlign: 'center',
            backgroundColor: 'var(--color-card-bg)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
          }}
        >
          <h2 style={{ color: 'var(--color-text)', marginBottom: '16px' }}>Application not found</h2>
          <button
            onClick={() => navigate('/recruiter/applications')}
            className="btn btn-primary"
            style={{ display: 'inline-flex', padding: '8px 16px' }}
          >
            Return to Applications
          </button>
        </div>
      </div>
    );

  const statusColor = getStatusColor(app.status);
  // Ensure WITHDRAWN is never offered to recruiter
  const availableTransitions = recruiterService.getAvailableTransitions(app.status).filter((s) => s !== 'WITHDRAWN');
  const candidate = app.candidate || {};
  const job = app.job || {};
  const candidateProfile = app.candidateProfile || {};
  const displayCv = app.cv || app.primaryCv;

  return (
    <div className="recruiter-workspace">
      {/* Breadcrumb */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontSize: '12px',
              color: 'var(--color-text-muted)',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Link to="/recruiter/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>
              Recruiter Space
            </Link>
            <ChevronRight size={12} />
            <Link to="/recruiter/applications" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }} className="hover-text-primary">
              Applications
            </Link>
            <ChevronRight size={12} /> Application Detail
          </span>
        </div>
      </div>

      {/* Top Summary Header */}
      <div
        style={{
          backgroundColor: 'var(--color-card-bg)',
          padding: '32px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '24px',
          marginBottom: '32px',
        }}
      >
        <div>
          <span
            style={{
              fontSize: '12px',
              color: 'var(--color-text-muted)',
              fontWeight: 600,
              letterSpacing: '0.5px',
              textTransform: 'uppercase',
              marginBottom: '8px',
              display: 'block',
            }}
          >
            Application #{String(app.id).substring(0, 8)}
          </span>
          <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>
            {candidate.firstName} {candidate.lastName}
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: '16px',
              color: 'var(--color-text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Briefcase size={18} /> Applying for: <strong style={{ color: 'var(--color-text)' }}>{job.title}</strong>
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
          <span
            style={{
              backgroundColor: statusColor.bg,
              color: statusColor.color,
              padding: '6px 16px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '13px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            {app.status ? app.status.replace('_', ' ') : 'SUBMITTED'}
          </span>
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
            Applied {new Date(app.appliedAt || app.createdAt || new Date()).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="app-detail-grid">
        {/* Left Column (Main Review Area) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Submitted CV */}
          <div
            style={{
              backgroundColor: 'var(--color-card-bg)',
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <h2
              style={{
                fontSize: '18px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                margin: '0 0 20px 0',
                color: 'var(--color-text)',
              }}
            >
              <FileText size={20} color="var(--color-text-secondary)" /> Submitted Documents
            </h2>
            {displayCv ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px',
                  backgroundColor: 'var(--color-bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-card-bg)',
                      color: 'var(--color-error)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: 'var(--shadow-sm)',
                      flexShrink: 0,
                    }}
                  >
                    <FileText size={24} />
                  </div>
                  <div>
                    <p style={{ margin: '0 0 4px 0', fontWeight: 600, fontSize: '15px', color: 'var(--color-text)' }}>
                      {displayCv.fileName || displayCv.filename || 'Resume.pdf'}
                    </p>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-muted)' }}>Uploaded document</p>
                  </div>
                </div>
                {displayCv.fileUrl && (
                  <a
                    href={displayCv.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                    style={{ padding: '8px 16px', fontSize: '13px', textDecoration: 'none' }}
                  >
                    View File
                  </a>
                )}
              </div>
            ) : (
              <div
                style={{
                  padding: '24px',
                  textAlign: 'center',
                  backgroundColor: 'var(--color-bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px dashed var(--color-border)',
                  color: 'var(--color-text-muted)',
                }}
              >
                <p style={{ margin: 0, fontSize: '14px' }}>No CV attached with this application.</p>
              </div>
            )}

            {app.coverLetter && (
              <div style={{ marginTop: '24px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)', marginBottom: '12px' }}>Cover Letter</h3>
                <div
                  style={{
                    padding: '20px',
                    backgroundColor: 'var(--color-bg-subtle)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '14px',
                    lineHeight: 1.6,
                    color: 'var(--color-text-secondary)',
                    border: '1px solid var(--color-border)',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {app.coverLetter}
                </div>
              </div>
            )}
          </div>

          {/* Candidate Profile Summary */}
          {(candidateProfile.summary || candidate.summary || (candidateProfile.skills && candidateProfile.skills.length > 0)) && (
            <div
              style={{
                backgroundColor: 'var(--color-card-bg)',
                padding: '24px',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <h2
                style={{
                  fontSize: '18px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  margin: '0 0 20px 0',
                  color: 'var(--color-text)',
                }}
              >
                <User size={20} color="var(--color-text-secondary)" /> Profile Snapshot
              </h2>

              {(candidateProfile.summary || candidate.summary) && (
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '13px', textTransform: 'uppercase', color: 'var(--color-text-muted)', letterSpacing: '0.5px', marginBottom: '8px' }}>
                    Professional Summary
                  </h3>
                  <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>
                    {candidateProfile.summary || candidate.summary}
                  </p>
                </div>
              )}

              {candidateProfile.skills && candidateProfile.skills.length > 0 && (
                <div>
                  <h3 style={{ fontSize: '13px', textTransform: 'uppercase', color: 'var(--color-text-muted)', letterSpacing: '0.5px', marginBottom: '12px' }}>
                    Skills
                  </h3>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {candidateProfile.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        style={{
                          fontSize: '13px',
                          padding: '6px 12px',
                          borderRadius: 'var(--radius-pill)',
                          backgroundColor: 'var(--color-primary-soft)',
                          color: 'var(--color-primary)',
                          fontWeight: 500,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Interview Details Section */}
          {app.interview && (
            <div
              style={{
                backgroundColor: 'var(--color-card-bg)',
                padding: '24px',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2
                  style={{
                    fontSize: '18px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    margin: 0,
                    color: 'var(--color-text)',
                  }}
                >
                  <Calendar size={20} color="var(--color-text-secondary)" /> Interview Details
                </h2>
                <span
                  style={{
                    backgroundColor:
                      app.interview.status === 'SCHEDULED'
                        ? 'var(--color-info-bg)'
                        : app.interview.status === 'COMPLETED'
                        ? 'var(--color-success-bg)'
                        : 'var(--color-error-bg)',
                    color:
                      app.interview.status === 'SCHEDULED'
                        ? 'var(--color-info)'
                        : app.interview.status === 'COMPLETED'
                        ? 'var(--color-success)'
                        : 'var(--color-error)',
                    padding: '4px 12px',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                >
                  {app.interview.status}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                <div style={{ padding: '12px 16px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={13} /> Date
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text)' }}>
                    {new Date(app.interview.scheduledAt || app.interview.date).toLocaleDateString()}
                  </div>
                </div>

                <div style={{ padding: '12px 16px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Clock size={13} /> Time
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text)' }}>
                    {new Date(app.interview.scheduledAt || app.interview.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>

                <div style={{ padding: '12px 16px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
                    Duration
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text)' }}>
                    {app.interview.durationMinutes || 60} mins
                  </div>
                </div>

                <div style={{ padding: '12px 16px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
                    Type
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text)' }}>
                    {app.interview.type}
                  </div>
                </div>
              </div>

              {/* Location or Meeting Link */}
              <div
                style={{
                  padding: '14px 16px',
                  backgroundColor: 'var(--color-bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  marginBottom: app.interview.notes ? '16px' : 0,
                }}
              >
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                  {app.interview.type === 'ONLINE' ? 'Meeting Link' : app.interview.type === 'ONSITE' ? 'Location' : 'Phone / Contact'}
                </div>
                {app.interview.type === 'ONLINE' && app.interview.meetingLink ? (
                  <a
                    href={app.interview.meetingLink.startsWith('http') ? app.interview.meetingLink : `https://${app.interview.meetingLink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: 'var(--color-primary)',
                      textDecoration: 'underline',
                      fontSize: '14px',
                      fontWeight: 500,
                      wordBreak: 'break-all',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Video size={16} /> {app.interview.meetingLink}
                  </a>
                ) : (
                  <div style={{ fontSize: '14px', color: 'var(--color-text)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={16} color="var(--color-text-muted)" /> {app.interview.location || app.interview.meetingLink || 'N/A'}
                  </div>
                )}
              </div>

              {/* Notes */}
              {app.interview.notes && (
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Notes</div>
                  <div
                    style={{
                      fontSize: '14px',
                      color: 'var(--color-text-secondary)',
                      lineHeight: 1.5,
                      backgroundColor: 'var(--color-bg-subtle)',
                      padding: '12px 16px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    {app.interview.notes}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Status History */}
          {Array.isArray(app.history) && app.history.length > 0 && (
            <div
              style={{
                backgroundColor: 'var(--color-card-bg)',
                padding: '24px',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <h2
                style={{
                  fontSize: '18px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  margin: '0 0 20px 0',
                  color: 'var(--color-text)',
                }}
              >
                <History size={20} color="var(--color-text-secondary)" /> Status History
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {app.history.map((h, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 16px',
                      backgroundColor: 'var(--color-bg-subtle)',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text)' }}>
                        {h.fromStatus ? `${h.fromStatus.replace('_', ' ')} → ` : ''}
                        {h.toStatus ? h.toStatus.replace('_', ' ') : ''}
                      </div>
                      {h.note && <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>{h.note}</div>}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      {new Date(h.changedAt || new Date()).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column (Supporting Operational Panels) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Status Panel */}
          <div
            style={{
              backgroundColor: 'var(--color-card-bg)',
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0' }}>Manage Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Current Stage:</div>
              <div style={{ fontWeight: 600, color: statusColor.color, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: statusColor.color }}></span>
                {app.status.replace('_', ' ')}
              </div>

              <div style={{ marginTop: '12px', paddingTop: '16px', borderTop: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '12px' }}>Move to next stage:</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {app.status === 'SHORTLISTED' && (
                    <button
                      disabled={updating || scheduling}
                      onClick={() => setShowScheduleModal(true)}
                      className="btn btn-primary"
                      style={{
                        width: '100%',
                        justifyContent: 'center',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        backgroundColor: 'var(--color-warning)',
                        borderColor: 'var(--color-warning)',
                        color: '#fff',
                      }}
                    >
                      <Calendar size={16} /> Schedule Interview
                    </button>
                  )}
                  {availableTransitions.length > 0 ? (
                    availableTransitions.map((s) => (
                      <button
                        key={s}
                        disabled={updating || scheduling}
                        onClick={() => moveApplication(s)}
                        className="btn btn-secondary"
                        style={{
                          width: '100%',
                          justifyContent: 'center',
                          backgroundColor: getStatusColor(s).bg,
                          color: getStatusColor(s).color,
                          borderColor: getStatusColor(s).color,
                        }}
                      >
                        {updating ? 'Updating...' : s.replace('_', ' ')}
                      </button>
                    ))
                  ) : app.status === 'OFFER' ? (
                    <div
                      style={{
                        padding: '12px 14px',
                        backgroundColor: 'var(--color-bg-subtle)',
                        borderRadius: 'var(--radius-md)',
                        textAlign: 'center',
                        fontSize: '13px',
                        fontWeight: 500,
                        color: 'var(--color-text-secondary)',
                        border: '1px solid var(--color-border)',
                      }}
                    >
                      Waiting for Candidate Response
                    </div>
                  ) : app.status !== 'SHORTLISTED' ? (
                    <div
                      style={{
                        padding: '12px',
                        backgroundColor: 'var(--color-bg-subtle)',
                        borderRadius: 'var(--radius-md)',
                        textAlign: 'center',
                        fontSize: '13px',
                        color: 'var(--color-text-muted)',
                      }}
                    >
                      Application is in a terminal state.
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Candidate Contact Panel */}
          <div
            style={{
              backgroundColor: 'var(--color-card-bg)',
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User size={18} color="var(--color-text-secondary)" /> Candidate
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Email</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)', fontWeight: 500 }}>
                  <Mail size={14} color="var(--color-text-muted)" /> {candidate.email || 'Not provided'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Location</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)', fontWeight: 500 }}>
                  <MapPin size={14} color="var(--color-text-muted)" /> {candidateProfile.location || candidate.location || 'Not provided'}
                </div>
              </div>
              <button
                onClick={handleOpenMessages}
                disabled={openingChat}
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <MessageSquare size={14} /> {openingChat ? 'Opening...' : 'Open Messages'}
              </button>
              <Link
                to={`/recruiter/candidates/${app.candidateId || candidate.id}`}
                className="btn btn-ghost"
                style={{ width: '100%', justifyContent: 'center', marginTop: '4px' }}
              >
                View Full Profile <ExternalLink size={14} />
              </Link>
            </div>
          </div>

          {/* Job Details Panel */}
          <div
            style={{
              backgroundColor: 'var(--color-card-bg)',
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Briefcase size={18} color="var(--color-text-secondary)" /> Job Details
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Title</div>
                <div style={{ fontSize: '14px', color: 'var(--color-text)', fontWeight: 500 }}>{job.title || 'Unknown Job'}</div>
              </div>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>Location</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-text)', fontWeight: 500 }}>
                  <MapPin size={14} color="var(--color-text-muted)" /> {job.location || 'Remote'}
                </div>
              </div>
              <Link
                to={`/recruiter/jobs/${app.jobId || job.id}`}
                className="btn btn-ghost"
                style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
              >
                View Job <ExternalLink size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Interview Modal */}
      {showScheduleModal && (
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
              maxWidth: '520px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={20} color="var(--color-warning)" /> Schedule Interview
              </h3>
              <button
                onClick={() => {
                  setShowScheduleModal(false);
                  setScheduleError(null);
                }}
                className="btn btn-ghost btn-icon"
                style={{ padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>

            {scheduleError && (
              <div
                style={{
                  padding: '12px 16px',
                  backgroundColor: 'var(--color-error-bg)',
                  color: 'var(--color-error)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '16px',
                  fontSize: '13px',
                }}
              >
                {scheduleError}
              </div>
            )}

            <form onSubmit={handleScheduleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
                    Interview Date <span style={{ color: 'var(--color-error)' }}>*</span>
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={scheduleForm.date}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                    className="input-soft"
                    style={{ width: '100%' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
                    Interview Time <span style={{ color: 'var(--color-error)' }}>*</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={scheduleForm.time}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, time: e.target.value })}
                    className="input-soft"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
                    Duration <span style={{ color: 'var(--color-error)' }}>*</span>
                  </label>
                  <select
                    value={scheduleForm.durationMinutes}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, durationMinutes: Number(e.target.value) })}
                    className="input-soft"
                    style={{ width: '100%' }}
                  >
                    <option value={30}>30 minutes</option>
                    <option value={45}>45 minutes</option>
                    <option value={60}>60 minutes</option>
                    <option value={90}>90 minutes</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
                    Interview Type <span style={{ color: 'var(--color-error)' }}>*</span>
                  </label>
                  <select
                    value={scheduleForm.type}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, type: e.target.value })}
                    className="input-soft"
                    style={{ width: '100%' }}
                  >
                    <option value="ONLINE">ONLINE</option>
                    <option value="ONSITE">ONSITE</option>
                    <option value="PHONE">PHONE</option>
                  </select>
                </div>
              </div>

              {scheduleForm.type === 'ONLINE' && (
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
                    Meeting Link <span style={{ color: 'var(--color-error)' }}>*</span>
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://meet.google.com/... or Zoom link"
                    value={scheduleForm.meetingLink}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, meetingLink: e.target.value })}
                    className="input-soft"
                    style={{ width: '100%' }}
                  />
                </div>
              )}

              {scheduleForm.type === 'ONSITE' && (
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
                    Location <span style={{ color: 'var(--color-error)' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Room 402, Building B, 123 Tech Park"
                    value={scheduleForm.location}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, location: e.target.value })}
                    className="input-soft"
                    style={{ width: '100%' }}
                  />
                </div>
              )}

              {scheduleForm.type === 'PHONE' && (
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
                    Phone Details (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Recruiter will call Candidate's phone"
                    value={scheduleForm.location}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, location: e.target.value })}
                    className="input-soft"
                    style={{ width: '100%' }}
                  />
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
                  Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Technical interview notes, topics, interviewers..."
                  value={scheduleForm.notes}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, notes: e.target.value })}
                  className="input-soft"
                  style={{ width: '100%', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowScheduleModal(false);
                    setScheduleError(null);
                  }}
                  className="btn btn-secondary"
                  disabled={scheduling}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={scheduling}
                  style={{ backgroundColor: 'var(--color-warning)', borderColor: 'var(--color-warning)', color: '#fff' }}
                >
                  {scheduling ? 'Scheduling...' : 'Confirm Schedule'}
                </button>
              </div>
            </form>
          </div>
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

        .app-detail-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }

        @media (max-width: 992px) {
          .app-detail-grid {
            grid-template-columns: 1fr;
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
