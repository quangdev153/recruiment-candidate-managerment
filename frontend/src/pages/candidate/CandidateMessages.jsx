import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { messageService } from '../../services/messageService';
import { useAuth } from '../../context/AuthContext';
import { Send, ChevronRight, Briefcase, ArrowLeft, MessageSquare } from 'lucide-react';

export default function CandidateMessages() {
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryConversationId = searchParams.get('conversationId');

  useEffect(() => {
    fetchConversations();
  }, [queryConversationId]);

  const fetchConversations = async (preserveActiveId = null) => {
    try {
      const data = await messageService.getConversations();
      let list = Array.isArray(data) ? data : [];

      const targetId = queryConversationId || preserveActiveId || activeConv?.id;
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
      } else if (!queryConversationId && list.length > 0 && !activeConv && window.innerWidth > 768) {
        handleSelectConv(list[0]);
      }
    } catch (e) {
      console.error('Error fetching conversations:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectConv = async (conv) => {
    setIsMobileChatOpen(true);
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
      <div className="dashboard-page" style={{ padding: '24px 32px', color: 'var(--color-text-muted)' }}>
        Loading messages...
      </div>
    );
  }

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
          <div className="messages-grid" style={{ width: '100%', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden', display: 'flex' }}>
            {/* LEFT: Conversation List */}
            <div className={`conversation-list ${isMobileChatOpen ? 'mobile-hidden' : ''}`} style={{ width: '360px', flexShrink: 0, borderRight: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-card-bg)', overflowY: 'auto' }}>
              <div style={{ padding: '20px', borderBottom: '1px solid var(--color-border)' }}>
                <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--color-text)' }}>Inbox</h2>
              </div>
              
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {conversations.map((c) => {
                  const isActive = activeConv?.id === c.id;
                  const isUnread = c.unreadCount > 0;
                  const companyName = c.otherUser?.companyName || c.job?.company || (c.otherUser ? `${c.otherUser.firstName} ${c.otherUser.lastName}`.trim() : 'Recruiter');
                  const jobContext = c.job?.title || 'Application Discussion';
                  const lastMsgText = c.lastMessage?.content || c.lastMessage?.text || 'No messages yet';
                  const lastMsgTime = c.lastMessage?.sentAt || c.lastMessage?.timestamp || c.lastMessageAt;

                  return (
                    <div 
                      key={c.id} 
                      onClick={() => handleSelectConv(c)}
                      className="row-hover"
                      style={{ 
                        padding: '18px 20px', 
                        borderBottom: '1px solid var(--color-border)', 
                        cursor: 'pointer', 
                        backgroundColor: isActive ? 'var(--color-primary-soft)' : 'transparent',
                        borderLeft: isActive ? '4px solid var(--color-text)' : '4px solid transparent',
                        display: 'flex',
                        gap: '14px',
                        alignItems: 'flex-start'
                      }}
                    >
                      {/* Avatar/Company Logo */}
                      <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-secondary)', fontWeight: 600, flexShrink: 0, fontSize: '15px' }}>
                        {companyName.charAt(0).toUpperCase()}
                      </div>

                      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <span style={{ fontWeight: isUnread ? 700 : 600, color: 'var(--color-text)', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {companyName}
                          </span>
                          {lastMsgTime && (
                            <span style={{ fontSize: '11px', color: isUnread ? 'var(--color-text)' : 'var(--color-text-muted)', fontWeight: isUnread ? 600 : 400, flexShrink: 0 }}>
                              {new Date(lastMsgTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </span>
                          )}
                        </div>
                        
                        <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Briefcase size={12} /> {jobContext}
                        </span>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
                          <span style={{ fontSize: '12px', color: isUnread ? 'var(--color-text)' : 'var(--color-text-muted)', fontWeight: isUnread ? 500 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1, paddingRight: '8px' }}>
                            {lastMsgText}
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
            <div className={`active-conversation ${!isMobileChatOpen ? 'mobile-hidden' : ''}`} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg)', overflow: 'hidden' }}>
              {activeConv ? (
                <>
                  {/* Header */}
                  <div style={{ padding: '18px 24px', backgroundColor: 'var(--color-card-bg)', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <button className="mobile-only-btn btn-ghost" onClick={() => setIsMobileChatOpen(false)} style={{ padding: '8px', marginLeft: '-8px' }}>
                        <ArrowLeft size={20} />
                      </button>
                      <div style={{ width: '44px', height: '44px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--color-text-secondary)', fontWeight: 600, fontSize: '17px' }}>
                        {(activeConv.otherUser?.companyName || activeConv.job?.company || activeConv.otherUser?.firstName || 'C').charAt(0).toUpperCase()}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>
                          {activeConv.otherUser?.companyName || activeConv.job?.company || (activeConv.otherUser ? `${activeConv.otherUser.firstName} ${activeConv.otherUser.lastName}`.trim() : 'Recruiter')}
                        </h3>
                        <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Briefcase size={12}/> {activeConv.job?.title || 'Application Discussion'}
                        </p>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      {activeConv.applicationId && (
                        <button onClick={() => navigate(`/candidate/applications/${activeConv.applicationId?._id || activeConv.applicationId}`)} className="btn btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>
                          View Application
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {/* Message History */}
                  <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {(activeConv.messages || []).length === 0 ? (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)', fontSize: '14px' }}>
                        No messages yet in this conversation.
                      </div>
                    ) : (
                      activeConv.messages.map((m) => {
                        const isMine = (m.senderUserId === user?.id) || (m.senderUserId?._id === user?.id) || (m.senderId === user?.id);
                        const msgContent = m.content || m.text || '';
                        const msgTime = m.sentAt || m.timestamp || m.createdAt;

                        return (
                          <div key={m.id || m._id} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '75%', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ 
                              backgroundColor: isMine ? 'var(--color-border)' : 'var(--color-card-bg)', 
                              color: 'var(--color-text)', 
                              padding: '12px 16px', 
                              borderRadius: '14px', 
                              border: '1px solid var(--color-border)', 
                              borderBottomRightRadius: isMine ? '4px' : '14px', 
                              borderBottomLeftRadius: isMine ? '14px' : '4px',
                              fontSize: '14px',
                              lineHeight: 1.5,
                              boxShadow: isMine ? 'none' : 'var(--shadow-sm)'
                            }}>
                              {msgContent}
                            </div>
                            {msgTime && (
                              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginTop: '4px', textAlign: isMine ? 'right' : 'left', padding: '0 4px', fontWeight: 500 }}>
                                {new Date(msgTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                  
                  {/* Composer */}
                  <div style={{ padding: '16px 24px', backgroundColor: 'var(--color-card-bg)', borderTop: '1px solid var(--color-border)' }}>
                    <form onSubmit={handleSend} style={{ display: 'flex', gap: '12px' }}>
                      <input 
                        type="text" 
                        value={newMessage} 
                        onChange={(e) => setNewMessage(e.target.value)} 
                        placeholder="Write a message..." 
                        className="input"
                        style={{ flex: 1, borderRadius: 'var(--radius-md)', padding: '10px 16px', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', fontSize: '14px' }} 
                      />
                      <button type="submit" disabled={!newMessage.trim()} className="btn btn-primary" style={{ borderRadius: 'var(--radius-md)', padding: '0 18px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: newMessage.trim() ? 1 : 0.6 }}>
                        <Send size={16} />
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
                  Select a conversation from the left to start chatting
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .conversation-list { width: 100% !important; }
          .mobile-hidden { display: none !important; }
          .mobile-only-btn { display: flex !important; }
        }
        @media (min-width: 769px) {
          .mobile-only-btn { display: none !important; }
        }
      `}</style>
    </div>
  );
}
