import React, { useState, useEffect, useRef } from 'react';
import { messageService } from '../../services/messageService';
import { recruiterService } from '../../services/recruiterService';
import { useAuth } from '../../context/AuthContext';
import { Send, User, ChevronRight, ArrowLeft, Briefcase, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RecruiterMessages() {
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  
  // Mobile responsive state
  const [isMobileView, setIsMobileView] = useState(window.innerWidth <= 992);

  const chatEndRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setIsMobileView(window.innerWidth <= 992);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeConv?.messages]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [convosData, appsData] = await Promise.all([
        messageService.getMyConversations(user.id),
        recruiterService.getAllApplications()
      ]);
      
      // Enrich conversations with candidate and application context
      const enriched = convosData.map(c => {
        const app = appsData.find(a => a.candidateId === c.otherParticipantId || a.candidate?.id === c.otherParticipantId);
        return {
          ...c,
          candidate: app?.candidate || { id: c.otherParticipantId, firstName: 'Candidate', lastName: c.otherParticipantId.substring(0, 4) },
          application: app || null
        };
      });

      // Sort by latest message
      enriched.sort((a, b) => new Date(b.lastMessage.timestamp) - new Date(a.lastMessage.timestamp));
      setConversations(enriched);
      
      if (enriched.length > 0 && !activeConv && !isMobileView) {
        handleSelectConv(enriched[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectConv = async (conv) => {
    setActiveConv(conv);
    if (conv.unreadCount > 0) {
      await messageService.markAsRead(conv.id, user.id);
      // Update local state without refetching everything
      setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, unreadCount: 0 } : c));
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConv) return;
    
    const sentMsg = await messageService.sendMessage(activeConv.id, user.id, activeConv.otherParticipantId, newMessage);
    setNewMessage('');
    
    // Update local state for immediate feedback
    const updatedMsgs = [...activeConv.messages, sentMsg];
    const updatedConv = { ...activeConv, messages: updatedMsgs, lastMessage: sentMsg };
    setActiveConv(updatedConv);
    
    setConversations(prev => {
      const filtered = prev.filter(c => c.id !== activeConv.id);
      return [updatedConv, ...filtered];
    });
  };

  if (loading) return <div className="recruiter-workspace" style={{ color: 'var(--color-text-muted)' }}>Loading messages...</div>;

  const renderConversationList = () => (
    <div style={{ display: (isMobileView && activeConv) ? 'none' : 'flex', flexDirection: 'column', width: isMobileView ? '100%' : '350px', borderRight: isMobileView ? 'none' : '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', overflow: 'hidden' }}>
      <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-subtle)' }}>
        <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: 'var(--color-text)' }}>Conversations</h2>
      </div>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {conversations.length === 0 ? (
          <p style={{ padding: '32px', color: 'var(--color-text-muted)', textAlign: 'center', fontSize: '14px' }}>No messages found.</p>
        ) : (
          conversations.map(c => (
            <div 
              key={c.id} 
              onClick={() => handleSelectConv(c)}
              style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', cursor: 'pointer', backgroundColor: activeConv?.id === c.id ? 'var(--color-primary-soft)' : 'transparent', display: 'flex', gap: '16px', alignItems: 'flex-start', transition: 'background-color 0.2s ease' }}
              className="row-hover"
            >
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-bg-subtle)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, border: '1px solid var(--color-border)', flexShrink: 0 }}>
                {c.candidate?.firstName?.charAt(0) || 'C'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {c.candidate?.firstName} {c.candidate?.lastName}
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                    {new Date(c.lastMessage.timestamp).toLocaleDateString() === new Date().toLocaleDateString() 
                      ? new Date(c.lastMessage.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
                      : new Date(c.lastMessage.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '8px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {c.application?.job?.title || 'General Inquiry'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: c.unreadCount > 0 ? 'var(--color-text)' : 'var(--color-text-secondary)', fontWeight: c.unreadCount > 0 ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {c.lastMessage.senderId === user.id ? 'You: ' : ''}{c.lastMessage.text}
                  </span>
                  {c.unreadCount > 0 && (
                    <span style={{ backgroundColor: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius-pill)', padding: '2px 6px', fontSize: '11px', fontWeight: 700, marginLeft: '8px' }}>
                      {c.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderActiveConversation = () => (
    <div style={{ display: (isMobileView && !activeConv) ? 'none' : 'flex', flexDirection: 'column', flex: 1, backgroundColor: 'var(--color-page-bg)', overflow: 'hidden' }}>
      {activeConv ? (
        <>
          {/* Chat Header */}
          <div style={{ padding: '20px 24px', backgroundColor: 'var(--color-card-bg)', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {isMobileView && (
                <button onClick={() => setActiveConv(null)} className="btn btn-ghost btn-icon" style={{ padding: '8px', marginLeft: '-8px' }}>
                  <ArrowLeft size={20} />
                </button>
              )}
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '18px', fontWeight: 600 }}>
                {activeConv.candidate?.firstName?.charAt(0) || 'C'}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: 'var(--color-text)' }}>
                  {activeConv.candidate?.firstName} {activeConv.candidate?.lastName}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                  <Briefcase size={14} /> {activeConv.application?.job?.title || 'General Inquiry'}
                </div>
              </div>
            </div>
            
            {/* Contextual Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
               <Link to={`/recruiter/candidates/${activeConv.candidate?.id || activeConv.otherParticipantId}`} className="btn btn-ghost" style={{ fontSize: '13px', padding: '6px 12px' }}>
                 Profile <ExternalLink size={14} />
               </Link>
               {activeConv.application && (
                 <Link to={`/recruiter/applications/${activeConv.application.id}`} className="btn btn-secondary" style={{ fontSize: '13px', padding: '6px 12px' }}>
                   Application <ExternalLink size={14} />
                 </Link>
               )}
            </div>
          </div>
          
          {/* Chat Messages */}
          <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {activeConv.messages.map(m => {
              const isMine = m.senderId === user.id;
              return (
                <div key={m.id} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '75%', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ 
                    backgroundColor: isMine ? 'var(--color-primary)' : 'var(--color-card-bg)', 
                    color: isMine ? '#fff' : 'var(--color-text)', 
                    padding: '12px 16px', 
                    borderRadius: 'var(--radius-lg)',
                    border: isMine ? 'none' : '1px solid var(--color-border)',
                    borderBottomRightRadius: isMine ? '4px' : 'var(--radius-lg)',
                    borderBottomLeftRadius: !isMine ? '4px' : 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-sm)',
                    fontSize: '14px',
                    lineHeight: 1.5
                  }}>
                    {m.text}
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', textAlign: isMine ? 'right' : 'left', padding: '0 4px' }}>
                    {new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>
          
          {/* Chat Input */}
          <div style={{ padding: '20px 24px', backgroundColor: 'var(--color-card-bg)', borderTop: '1px solid var(--color-border)' }}>
            <form onSubmit={handleSend} style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <input 
                type="text" 
                value={newMessage} 
                onChange={e => setNewMessage(e.target.value)} 
                placeholder="Type your message to the candidate..." 
                className="input-soft"
                style={{ flex: 1, borderRadius: 'var(--radius-pill)', padding: '14px 20px', fontSize: '14px' }} 
              />
              <button type="submit" disabled={!newMessage.trim()} className="btn btn-primary" style={{ width: '48px', height: '48px', borderRadius: '50%', padding: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0, opacity: newMessage.trim() ? 1 : 0.5 }}>
                <Send size={20} />
              </button>
            </form>
          </div>
        </>
      ) : (
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--color-text-muted)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', padding: '32px', textAlign: 'center' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--color-bg-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-border)' }}>
              <User size={32} />
            </div>
            <p style={{ margin: 0, fontSize: '15px' }}>Select a candidate conversation to start messaging</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="recruiter-workspace" style={{ height: 'calc(100vh - 60px)', display: 'flex', flexDirection: 'column' }}>
      
      {/* Breadcrumb & Header */}
      {!isMobileView && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
              Recruiter Space <ChevronRight size={12} /> Messages
            </span>
          </div>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 8px 0' }}>Messages</h1>
            <p style={{ margin: 0, fontSize: '15px', color: 'var(--color-text-muted)' }}>Communicate with candidates securely.</p>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div style={{ flex: 1, display: 'flex', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--color-border)', overflow: 'hidden', minHeight: 0 }}>
        {renderConversationList()}
        {renderActiveConversation()}
      </div>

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

        /* Webkit scrollbar styling for chat */
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background-color: var(--color-border);
          border-radius: 4px;
        }

        @media (max-width: 992px) {
          .recruiter-workspace {
            padding: 0 !important; /* Full bleed on mobile */
          }
        }
      `}</style>
    </div>
  );
}