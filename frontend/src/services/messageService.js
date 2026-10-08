import { v4 as uuidv4 } from 'uuid';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getMessages = () => {
  const data = localStorage.getItem('messages');
  if (data) return JSON.parse(data);
  const seed = [
    {
      id: 'm1',
      conversationId: 'conv1',
      senderId: '2', // Matches mock Recruiter ID
      receiverId: '1', // Matches mock Candidate ID
      text: 'Hi, we received your application. Could you provide a portfolio link?',
      timestamp: new Date().toISOString(),
      isRead: false
    }
  ];
  localStorage.setItem('messages', JSON.stringify(seed));
  return seed;
};

const saveMessages = (msgs) => {
  localStorage.setItem('messages', JSON.stringify(msgs));
};

export const messageService = {
  getMyConversations: async (userId) => {
    await delay(300);
    const msgs = getMessages();
    const userMsgs = msgs.filter(m => m.senderId === userId || m.receiverId === userId);
    
    // Group by conversation
    const convos = {};
    userMsgs.forEach(m => {
      if (!convos[m.conversationId]) {
        convos[m.conversationId] = {
          id: m.conversationId,
          messages: [],
          otherParticipantId: m.senderId === userId ? m.receiverId : m.senderId,
          unreadCount: 0
        };
      }
      convos[m.conversationId].messages.push(m);
      if (m.receiverId === userId && !m.isRead) convos[m.conversationId].unreadCount++;
    });

    return Object.values(convos).map(c => {
      c.messages.sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));
      c.lastMessage = c.messages[c.messages.length - 1];
      return c;
    });
  },

  sendMessage: async (conversationId, senderId, receiverId, text) => {
    await delay(200);
    const msgs = getMessages();
    const newMsg = {
      id: uuidv4(),
      conversationId,
      senderId,
      receiverId,
      text,
      timestamp: new Date().toISOString(),
      isRead: false
    };
    msgs.push(newMsg);
    saveMessages(msgs);
    return newMsg;
  },
  
  markAsRead: async (conversationId, userId) => {
    const msgs = getMessages();
    msgs.forEach(m => {
      if (m.conversationId === conversationId && m.receiverId === userId) m.isRead = true;
    });
    saveMessages(msgs);
  }
};
