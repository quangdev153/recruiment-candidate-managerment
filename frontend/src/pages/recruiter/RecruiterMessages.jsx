import React, { useState, useEffect, useRef } from 'react';
import { messageService } from '../../services/messageService';
import { useAuth } from '../../context/AuthContext';
import { Send, ChevronRight, ArrowLeft, Briefcase, ExternalLink, MessageSquare } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

export default function RecruiterMessages() {
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const queryConversationId = searchParams.get('conversationId');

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
  }, [queryConversationId]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeConv?.messages]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const convosData = await messageService.getConversations();
      let list = Array.isArray(convosData) ? convosData : [];

      const targetId = queryConversationId || activeConv?.id;
      let targetConv = null;

      if (targetId) {
        targetConv = list.find((c) => c.id === targetId || c._id === targetId);
        if (!targetConv && queryConversationId) {
          try {
            const fetched = await messageService.getConversationById(targetId);
            if (fetched) {
              targetConv = fetched;
              list = [fetched, ...list];
            }
          } catch (fetchErr) {
            console.error('Could not fetch target conversation:', fetchErr);
          }
        }
      }

      setConversations(list);

      if (targetConv) {
        handleSelectConv(targetConv);
      } else if (!queryConversationId && list.length > 0 && !activeConv && !isMobileView) {
        handleSelectConv(list[0]);
      }
    } catch (e) {
      console.error('Error fetching recruiter conversations:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectConv = async (conv) => {
    try {
      const convId = conv.id || conv._id;
      const msgs = await messageService.getMessages(convId);
      const convWithMsgs = {
        ...conv,
        id: convId,
        messages: Array.isArray(msgs) ? msgs : [],
      };
      setActiveConv(convWithMsgs);

      if (conv.unreadCount > 0) {
        await messageService.markConversationRead(convId);
        setConversations((prev) =>
          prev.map((c) => ((c.id === convId || c._id === convId) ? { ...c, unreadCount: 0 } : c))
        );
      }
    } catch (err) {
      console.error('Failed to load conversation messages:', err);
      setActiveConv({ ...conv, id: conv.id || conv._id, messages: [] });
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConv) return;

    const textToSend = newMessage.trim();
    setNewMessage('');

    try {
      const sentMsg = await messageService.sendMessage(activeConv.id, textToSend);

      const updatedMsgs = [...(activeConv.messages || []), sentMsg];
      const updatedConv = {
        ...activeConv,
        messages: updatedMsgs,
        lastMessage: sentMsg,
        lastMessageAt: sentMsg.sentAt || new Date().toISOString(),
      };
      setActiveConv(updatedConv);

      setConversations((prev) => {
        const filtered = prev.filter((c) => c.id !== activeConv.id);
        return [{ ...updatedConv, unreadCount: 0 }, ...filtered];
      });
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  if (loading) {
    return (
      <div className="recruiter-workspace" style={{ padding: '32px', color: 'var(--color-text-muted)' }}>
        Loading messages...
      </div>
    );
  }

  const renderConversationList = () => (
    <div style={{ display: isMobileView && activeConv ? 'none' : 'flex', flexDirection: 'column', width: isMobileView ? '100%' : '350px', borderRight: isMobileView ? 'none' : '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', overflow: 'hidden' }}>
      <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-subtle)' }}>
        <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: 'var(--color-text)' }}>Conversations</h2>
      </div>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {conversations.length === 0 ? (
          <p style={{ padding: '32px', color: 'var(--color-text-muted)', textAlign: 'center', fontSize: '14px' }}>No messages found.</p>
        ) : (
          conversations.map((c) => {
            const candidateName = c.otherUser ? `${c.otherUser.firstName} ${c.otherUser.lastName}`.trim() : 'Candidate';
            const lastMsgText = c.lastMessage?.content || c.lastMessage?.text || 'No messages yet';
            const lastMsgTime = c.lastMessage?.sentAt || c.lastMessage?.timestamp || c.lastMessageAt;
            const isMine = (c.lastMessage?.senderUserId === user?.id) || (c.lastMessage?.senderId === user?.id);

            return (
              <div 
                key={c.id} 
                onClick={() => handleSelectConv(c)}
                style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', cursor: 'pointer', backgroundColor: activeConv?.id === c.id ? 'var(--color-primary-soft)' : 'transparent', display: 'flex', gap: '16px', alignItems: 'flex-start', transition: 'background-color 0.2s ease' }}
                className="row-hover"
              >
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-bg-subtle)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, border: '1px solid var(--color-border)', flexShrink: 0 }}>
                  {candidateName.charAt(0) || 'C'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {candidateName}
                    </span>
                    {lastMsgTime && (
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                        {new Date(lastMsgTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {c.job?.title || 'General Inquiry'}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: c.unreadCount > 0 ? 'var(--color-text)' : 'var(--color-text-secondary)', fontWeight: c.unreadCount > 0 ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {isMine ? 'You: ' : ''}{lastMsgText}
                    </span>
                    {c.unreadCount > 0 && (
                      <span style={{ backgroundColor: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius-pill)', padding: '2px 6px', fontSize: '11px', fontWeight: 700, marginLeft: '8px' }}>
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  const renderActiveConversation = () => (
    <div style={{ display: isMobileView && !activeConv ? 'none' : 'flex', flexDirection: 'column', flex: 1, backgroundColor: 'var(--color-page-bg)', overflow: 'hidden' }}>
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
                {(activeConv.otherUser?.firstName || 'C').charAt(0)}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: 'var(--color-text)' }}>
                  {activeConv.otherUser ? `${activeConv.otherUser.firstName} ${activeConv.otherUser.lastName}`.trim() : 'Candidate'}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                  <Briefcase size={14} /> {activeConv.job?.title || 'General Inquiry'}
                </div>
              </div>
            </div>
            
            {/* Contextual Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {activeConv.otherUser?.id && (
                <Link to={`/recruiter/candidates/${activeConv.otherUser.id}`} className="btn btn-ghost" style={{ fontSize: '13px', padding: '6px 12px' }}>
                  Candidate Profile <ExternalLink size={14} />
                </Link>
              )}
              {activeConv.applicationId && (
                <Link to={`/recruiter/applications/${activeConv.applicationId?._id || activeConv.applicationId}`} className="btn btn-secondary" style={{ fontSize: '13px', padding: '6px 12px' }}>
                  Application <ExternalLink size={14} />
                </Link>
              )}
            </div>
          </div>
          
          {/* Chat Messages */}
          <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {(activeConv.messages || []).length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)', fontSize: '14px' }}>
                No messages yet. Send a message to start communicating.
              </div>
            ) : (
              activeConv.messages.map((m) => {
                const isMine = (m.senderUserId === user?.id) || (m.senderUserId?._id === user?.id) || (m.senderId === user?.id);
                const msgText = m.content || m.text || '';
                const msgTime = m.sentAt || m.timestamp || m.createdAt;

                return (
                  <div key={m.id || m._id} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '75%', display: 'flex', flexDirection: 'column', gap: '4px' }}>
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
                      {msgText}
                    </div>
                    {msgTime && (
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', textAlign: isMine ? 'right' : 'left', padding: '0 4px' }}>
                        {new Date(msgTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>
          
          {/* Chat Input */}
          <div style={{ padding: '20px 24px', backgroundColor: 'var(--color-card-bg)', borderTop: '1px solid var(--color-border)' }}>
            <form onSubmit={handleSend} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <input 
                type="text" 
                value={newMessage} 
                onChange={(e) => setNewMessage(e.target.value)} 
                placeholder="Type your message to the candidate..." 
                className="input"
                style={{ flex: 1, padding: '12px 16px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-page-bg)', fontSize: '14px' }}
              />
              <button type="submit" disabled={!newMessage.trim()} className="btn btn-primary" style={{ width: '48px', height: '48px', borderRadius: '50%', padding: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0, opacity: newMessage.trim() ? 1 : 0.5 }}>
                <Send size={18} />
              </button>
            </form>
          </div>
        </>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', gap: '16px' }}>
          <MessageSquare size={48} strokeWidth={1} />
          <p style={{ margin: 0, fontSize: '15px' }}>Select a candidate conversation to start messaging</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="recruiter-workspace" style={{ padding: 0, height: 'calc(100vh - 70px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 32px 0 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Link to="/recruiter/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Recruiter Space</Link> 
            <ChevronRight size={12} /> 
            Messages
          </span>
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text)', margin: '0 0 16px 0' }}>Messages</h1>
      </div>

      <div style={{ flex: 1, display: 'flex', margin: '0 32px 32px 32px', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
        {renderConversationList()}
        {renderActiveConversation()}
      </div>
    </div>
  );
}