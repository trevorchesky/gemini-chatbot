import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Role, Message } from '../types';
import { FileText, Image as ImageIcon, Download } from 'lucide-react';
import { formatTime } from '../utils/fileHelpers';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      <div 
        className={`
          max-w-[85%] md:max-w-[65%] rounded-lg p-2 shadow-sm relative
          ${isUser ? 'bg-[#d9fdd3] rounded-tr-none' : 'bg-white rounded-tl-none'}
        `}
      >
        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="mb-2 flex flex-col gap-2">
            {message.attachments.map((att, idx) => (
              <div key={idx} className="bg-black/5 rounded-md overflow-hidden">
                {att.mimeType.startsWith('image/') ? (
                  <div className="relative">
                    <img 
                      src={att.previewUrl || `data:${att.mimeType};base64,${att.data}`} 
                      alt={att.name} 
                      className="w-full h-auto max-h-[300px] object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-3 bg-white/50 border border-gray-100 rounded-md">
                    <div className="p-2 bg-red-100 text-red-600 rounded">
                      <FileText size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate text-gray-800">{att.name}</p>
                      <p className="text-xs text-gray-500 uppercase">{att.mimeType.split('/')[1]}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Text Content */}
        {message.text && (
            <div className={`text-sm text-[#111b21] leading-relaxed markdown-content px-1 ${message.isError ? 'text-red-500' : ''}`}>
             <ReactMarkdown 
                components={{
                    // Style links to look nice but not break layout
                    a: ({node, ...props}) => <a {...props} className="text-blue-500 hover:underline" target="_blank" rel="noopener noreferrer" />,
                    // Style code blocks
                    code: ({node, inline, className, children, ...props}: any) => {
                        return inline ? (
                           <code className="bg-gray-200 px-1 py-0.5 rounded text-xs font-mono text-gray-800" {...props}>{children}</code>
                        ) : (
                           <code className="block bg-gray-100 p-2 rounded text-xs font-mono text-gray-800 overflow-x-auto my-2" {...props}>{children}</code>
                        )
                    }
                }}
             >
                {message.text}
             </ReactMarkdown>
            </div>
        )}

        {/* Timestamp */}
        <div className="flex justify-end items-center gap-1 mt-1 select-none">
          <span className="text-[11px] text-[#667781] min-w-[50px] text-right">
            {formatTime(message.timestamp)}
          </span>
          {isUser && (
             <svg viewBox="0 0 16 15" width="16" height="15" className="text-[#53bdeb]">
                <path fill="currentColor" d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"></path>
             </svg>
          )}
        </div>

        {/* Triangle Decor for bubbles */}
        {isUser ? (
          <div className="absolute top-0 -right-[8px] w-0 h-0 border-t-[10px] border-t-[#d9fdd3] border-r-[10px] border-r-transparent"></div>
        ) : (
          <div className="absolute top-0 -left-[8px] w-0 h-0 border-t-[10px] border-t-white border-l-[10px] border-l-transparent"></div>
        )}
      </div>
    </div>
  );
};
