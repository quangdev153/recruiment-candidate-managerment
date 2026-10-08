import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { messageService } from '../../services/messageService';
import { jobService } from '../../services/jobService';
import { useAuth } from '../../context/AuthContext';
import { Send, User, ChevronRight, Briefcase, ArrowLeft, MessageSquare } from 'lucide-react';

export default function CandidateMessages() {
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const data = await messageService.getMyConversations(user.id);
      
      const convsWithJobs = await Promise.all(
        data.map(async (conv) => {
          try {
            // Attempt to load associated job context if available
            const job = conv.jobId ? await jobService.getJobById(conv.jobId) : null;
            return { ...conv, job };
          } catch (e) {
            return { ...conv, job: { title: 'Application', company: `Company ${conv.otherParticipantId}` } };
          }
        })
      );
      
      setConversations(convsWithJobs);
      
      // Auto-select first if not on mobile
      if (convsWithJobs.length > 0 && !activeConv && window.innerWidth > 768) {
        handleSelectConv(convsWithJobs[0]);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleSelectConv = async (conv) => {
    setActiveConv(conv);
    setIsMobileChatOpen(true);
    if (conv.unreadCount > 0) {
      await messageService.markAsRead(conv.id, user.id);
      fetchConversations();
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConv) return;
    
    await messageService.sendMessage(activeConv.id, user.id, activeConv.otherParticipantId, newMessage);
    setNewMessage('');
    fetchConversations();
    
    // Quick local update
    const updatedMsgs = [...activeConv.messages, {
      id: 'temp-' + Date.now(),
      senderId: user.id,
      text: newMessage,
      timestamp: new Date().toISOString()
    }];
    setActiveConv({...activeConv, messages: updatedMsgs});
  };

  if (loading) return <div className="dashboard-page" style={{ padding: '24px 32px', color: 'var(--color-text-muted)' }}>Loading messages...</div>;

  return (
    <div className="dashboard-page" style={{ width: '100%', maxWidth: '100%', display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      
      {/* Top Banner Shell */}
      <section style={{ width: '100%', backgroundColor: 'transparent', padding: '24px 32px 16px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0, flexShrink: 0 }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/candidate" style={{ color: 'inherit', textDecoration: 'none' }}>Candidate Space</Link> 
            <ChevronRight size={12} /> 
            Messages
          </span>
        </div>
        
        <h1 style={{ fontSize: '28px', fontWeight: 600, margin: '4px 0 0 0', color: 'var(--color-text)' }}>
          Messages
        </h1>
      </section>

      {/* Main Messaging Layout */}
      <div style={{ width: '100%', padding: '0 32px 32px', minWidth: 0, flex: 1, display: 'flex', overflow: 'hidden' }}>
        
        {conversations.length === 0 ? (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--color-border)', marginBottom: '20px' }}>
              <MessageSquare size={32} color="var(--color-text-muted)" />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>No active conversations</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', margin: '0 0 24px 0' }}>When employers contact you regarding your applications, messages will appear here.</p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button onClick={() => navigate('/candidate/applications')} className="btn btn-secondary">
                View My Applications
              </button>
              <button onClick={() => navigate('/candidate/jobs')} className="btn btn-ghost">
                Explore Jobs
              </button>
            </div>
          </div>
        ) : (
          <div className="messages-grid" style={{ width: '100%', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
            
            {/* LEFT: Conversation List */}
            <div className={`conversation-list ${isMobileChatOpen ? 'mobile-hidden' : ''}`} style={{ borderRight: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-card-bg)', overflowY: 'auto' }}>
              <div style={{ padding: '20px', borderBottom: '1px solid var(--color-border)' }}>
                <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--color-text)' }}>Inbox</h2>
              </div>
              
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {conversations.map(c => {
                  const isActive = activeConv?.id === c.id;
                  const isUnread = c.unreadCount > 0;
                  const jobContext = c.job?.title || 'Application Inquiry';
                  const companyName = c.job?.company || `Company ${c.otherParticipantId}`;
                  
                  return (
                    <div 
                      key={c.id} 
                      onClick={() => handleSelectConv(c)}
                      className="row-hover"
                      style={{ 
                        padding: '20px', 
                        borderBottom: '1px solid var(--color-border)', 
                        cursor: 'pointer', 
                        backgroundColor: isActive ? 'var(--color-primary-soft)' : 'transparent',
                        borderLeft: isActive ? '4px solid var(--color-text)' : '4px solid transparent',
                        display: 'flex',
                        gap: '16px',
                        alignItems: 'flex-start'
                      }}
                    >
                      {/* Avatar/Company Logo */}
                      <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-secondary)', fontWeight: 600, flexShrink: 0, fontSize: '15px' }}>
                        {companyName.charAt(0).toUpperCase()}
                      </div>

                      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <span style={{ fontWeight: isUnread ? 700 : 600, color: 'var(--color-text)', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {companyName}
                          </span>
                          <span style={{ fontSize: '12px', color: isUnread ? 'var(--color-text)' : 'var(--color-text-muted)', fontWeight: isUnread ? 600 : 400, flexShrink: 0 }}>
                            {new Date(c.lastMessage.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                        
                        <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Briefcase size={12} /> {jobContext}
                        </span>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                          <span style={{ fontSize: '13px', color: isUnread ? 'var(--color-text)' : 'var(--color-text-muted)', fontWeight: isUnread ? 500 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1, paddingRight: '12px' }}>
                            {c.lastMessage.text}
                          </span>
                          {isUnread && <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-text)' }} />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Active Conversation */}
            <div className={`active-conversation ${!isMobileChatOpen ? 'mobile-hidden' : ''}`} style={{ display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg)', overflow: 'hidden' }}>
              {activeConv ? (
                <>
                  {/* Header */}
                  <div style={{ padding: '20px 24px', backgroundColor: 'var(--color-card-bg)', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <button className="mobile-only-btn btn-ghost" onClick={() => setIsMobileChatOpen(false)} style={{ padding: '8px', marginLeft: '-8px' }}>
                        <ArrowLeft size={20} />
                      </button>
                      <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--color-text-secondary)', fontWeight: 600, fontSize: '18px' }}>
                        {(activeConv.job?.company || `C`).charAt(0).toUpperCase()}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--color-text)' }}>
                          {activeConv.job?.company || `Company ${activeConv.otherParticipantId}`}
                        </h3>
                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Briefcase size={12}/> {activeConv.job?.title || 'Application Inquiry'}
                        </p>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button onClick={() => navigate(activeConv.applicationId ? `/candidate/applications/${activeConv.applicationId}` : `/candidate/applications`)} className="btn btn-secondary" style={{ fontSize: '13px', padding: '6px 12px' }}>
                        View Application
                      </button>
                    </div>
                  </div>
                  
                  {/* Message History */}
                  <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {activeConv.messages.map(m => {
                      const isMine = m.senderId === user.id;
                      return (
                        <div key={m.id} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '75%', display: 'flex', flexDirection: 'column' }}>
                          <div style={{ 
                            backgroundColor: isMine ? 'var(--color-border)' : 'var(--color-card-bg)', 
                            color: 'var(--color-text)', 
                            padding: '14px 18px', 
                            borderRadius: '16px', 
                            border: isMine ? '1px solid var(--color-border)' : '1px solid var(--color-border)', 
                            borderBottomRightRadius: isMine ? '4px' : '16px', 
                            borderBottomLeftRadius: isMine ? '16px' : '4px',
                            fontSize: '14px',
                            lineHeight: 1.5,
                            boxShadow: isMine ? 'none' : 'var(--shadow-sm)'
                          }}>
                            {m.text}
                          </div>
                          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginTop: '6px', textAlign: isMine ? 'right' : 'left', padding: '0 4px', fontWeight: 500 }}>
                            {new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Composer */}
                  <div style={{ padding: '20px 24px', backgroundColor: 'var(--color-card-bg)', borderTop: '1px solid var(--color-border)' }}>
                    <form onSubmit={handleSend} style={{ display: 'flex', gap: '16px' }}>
                      <input 
                        type="text" 
                        value={newMessage} 
                        onChange={e => setNewMessage(e.target.value)} 
                        placeholder="Write a message..." 
                        className="input"
                        style={{ flex: 1, borderRadius: 'var(--radius-md)', padding: '12px 16px', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', fontSize: '14px' }} 
                      />
                      <button type="submit" className="btn btn-primary" style={{ borderRadius: 'var(--radius-md)', padding: '0 20px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-text)', color: '#fff', border: 'none' }}>
                        <Send size={16} />
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'var(--color-text-muted)', gap: '16px', backgroundColor: 'var(--color-card-bg)' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--color-border)' }}>
                    <MessageSquare size={24} color="var(--color-text-muted)" />
                  </div>
                  <p style={{ margin: 0, fontSize: '15px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Select a conversation to view details</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        .messages-grid {
          display: grid;
          grid-template-columns: 320px 1fr;
          height: 100%;
        }
        .mobile-only-btn {
          display: none;
        }
        @media (max-width: 768px) {
          .messages-grid {
            grid-template-columns: 1fr;
          }
          .mobile-hidden {
            display: none !important;
          }
          .mobile-only-btn {
            display: flex;
          }
        }
      `}</style>
    </div>
  );
}
