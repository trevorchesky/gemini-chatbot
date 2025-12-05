import React from 'react';
import { MessageSquarePlus, MoreVertical, CircleDashed, Search } from 'lucide-react';
import { ChatSession } from '../types';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ sessions, activeSessionId, onSelectSession }) => {
  return (
    <div className="w-full md:w-[400px] h-full flex flex-col border-r border-gray-200 bg-white">
      {/* Header */}
      <div className="h-16 bg-[#f0f2f5] flex items-center justify-between px-4 border-b border-gray-200 shrink-0">
        <div className="w-10 h-10 rounded-full bg-gray-300 overflow-hidden cursor-pointer">
           <img src="https://picsum.photos/100/100" alt="User" className="w-full h-full object-cover" />
        </div>
        <div className="flex gap-6 text-[#54656f]">
          <button className="hover:bg-gray-200 p-2 rounded-full transition-colors">
            <CircleDashed size={20} />
          </button>
          <button className="hover:bg-gray-200 p-2 rounded-full transition-colors">
            <MessageSquarePlus size={20} />
          </button>
          <button className="hover:bg-gray-200 p-2 rounded-full transition-colors">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-3 bg-white border-b border-gray-100">
        <div className="bg-[#f0f2f5] rounded-lg h-9 flex items-center px-4 gap-4">
          <Search size={18} className="text-[#54656f]" />
          <input 
            type="text" 
            placeholder="Search or start new chat" 
            className="bg-transparent border-none outline-none w-full text-sm placeholder:text-[#54656f]"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {sessions.map((session) => (
          <div 
            key={session.id}
            onClick={() => onSelectSession(session.id)}
            className={`flex items-center gap-3 p-3 cursor-pointer transition-colors border-b border-gray-100 hover:bg-[#f5f6f6] ${activeSessionId === session.id ? 'bg-[#f0f2f5]' : ''}`}
          >
            <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
              <img src={session.avatar} alt={session.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="text-[#111b21] font-medium truncate">{session.name}</h3>
                <span className={`text-xs ${session.unreadCount > 0 ? 'text-[#00a884] font-medium' : 'text-[#667781]'}`}>
                  {session.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-sm text-[#667781] truncate pr-2">{session.lastMessage}</p>
                {session.unreadCount > 0 && (
                  <div className="w-5 h-5 bg-[#00a884] rounded-full flex items-center justify-center">
                    <span className="text-xs text-white font-medium">{session.unreadCount}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="p-4 text-center text-xs text-gray-400 border-t border-gray-100 bg-[#f0f2f5]">
        <p>Your personal messages are end-to-end encrypted (mock)</p>
      </div>
    </div>
  );
};
