import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { ChatSession, Message, Role, Attachment } from './types';
import { geminiService } from './services/geminiService';

const App: React.FC = () => {
  // Mock initial session
  const [sessions, setSessions] = useState<ChatSession[]>([
    {
      id: '1',
      name: 'Hacktiv8 Chatbot 🦊',
      lastMessage: 'Welcome! I am Hacktiv8 Chatbot...',
      timestamp: new Date(),
      unreadCount: 0,
      avatar: 'https://img.icons8.com/color/96/fox.png'
    },
    {
      id: '2',
      name: 'Project Ideas',
      lastMessage: 'Here is a list of potential topics...',
      timestamp: new Date(Date.now() - 3600000),
      unreadCount: 2,
      avatar: 'https://picsum.photos/200/200?random=2'
    }
  ]);

  const [activeSessionId, setActiveSessionId] = useState<string>('1');
  const [messages, setMessages] = useState<Record<string, Message[]>>({
    '1': [
      {
        id: 'init-1',
        role: Role.MODEL,
        text: 'Welcome! I am **Hacktiv8 Chatbot** 🦊. Developed by **Muhammad Zahid Abdillah** as part of the Hacktiv8 Final Project. Send me a message or a file to get started!',
        attachments: [],
        timestamp: new Date()
      }
    ],
    '2': [
         {
            id: 'init-2',
            role: Role.MODEL,
            text: 'Let\'s brainstorm some project ideas.',
            attachments: [],
            timestamp: new Date(Date.now() - 3600000)
         }
    ]
  });
  
  const [isLoading, setIsLoading] = useState(false);

  // Auto-initialize Gemini chat when active session changes or on mount
  useEffect(() => {
    const currentMsgs = messages[activeSessionId] || [];
    // We only restart the chat service session context when switching for this simple demo.
    // In a real app, you might maintain multiple chat service instances or serialize context.
    geminiService.startChat(currentMsgs);
  }, [activeSessionId]); // Note: dependency on 'messages' is omitted to avoid reset loop, only sync when session ID changes

  const handleSendMessage = async (text: string, attachments: Attachment[]) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      text,
      attachments,
      timestamp: new Date()
    };

    // 1. Update UI immediately
    setMessages(prev => ({
      ...prev,
      [activeSessionId]: [...(prev[activeSessionId] || []), newMessage]
    }));
    
    // Update sidebar preview
    setSessions(prev => prev.map(s => 
        s.id === activeSessionId 
            ? { ...s, lastMessage: text || (attachments.length ? 'Sent an attachment' : ''), timestamp: new Date() } 
            : s
    ));

    setIsLoading(true);

    try {
      // 2. Call Gemini
      const responseText = await geminiService.sendMessage(text, attachments);

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: responseText,
        attachments: [],
        timestamp: new Date()
      };

      setMessages(prev => ({
        ...prev,
        [activeSessionId]: [...(prev[activeSessionId] || []), botMessage]
      }));

      // Update sidebar preview for bot
      setSessions(prev => prev.map(s => 
        s.id === activeSessionId 
            ? { ...s, lastMessage: responseText, timestamp: new Date() } 
            : s
      ));

    } catch (error) {
      console.error("Failed to send message", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: "Sorry, I encountered an error processing your request.",
        attachments: [],
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => ({
        ...prev,
        [activeSessionId]: [...(prev[activeSessionId] || []), errorMessage]
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
  const activeMessages = messages[activeSessionId] || [];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#d1d7db]">
      {/* Background container that restricts max width on ultra-wide screens if desired, 
          but keeping full width to match typical web messenger apps */}
      <div className="flex w-full h-full max-w-[1700px] mx-auto shadow-2xl overflow-hidden relative">
        {/* Sidebar - hidden on mobile if chat is active, visible on desktop */}
        <div className={`${activeSessionId ? 'hidden md:flex' : 'flex'} w-full md:w-auto h-full z-20`}>
             <Sidebar 
                sessions={sessions} 
                activeSessionId={activeSessionId} 
                onSelectSession={setActiveSessionId} 
             />
        </div>
        
        {/* Chat Window */}
        <div className={`flex-1 h-full ${!activeSessionId ? 'hidden' : 'flex'} flex-col bg-[#efeae2]`}>
             {/* Back button for mobile logic could go here, omitting for simplicity in this specific layout */}
             <ChatWindow 
                session={activeSession} 
                messages={activeMessages} 
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
             />
        </div>
      </div>
    </div>
  );
};

export default App;