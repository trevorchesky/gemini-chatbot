import React, { useState, useRef, useEffect } from 'react';
import { Plus, Send, X, FileText, Image as ImageIcon, Smile, Mic } from 'lucide-react';
import { Attachment } from '../types';
import { processFile } from '../utils/fileHelpers';

interface InputAreaProps {
  onSendMessage: (text: string, attachments: Attachment[]) => void;
  isLoading: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSendMessage, isLoading }) => {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      // Fix: Cast Array.from result to File[] to resolve type error
      const files = Array.from(e.target.files) as File[];
      await processFiles(files);
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const processFiles = async (files: File[]) => {
    const newAttachments: Attachment[] = [];
    for (const file of files) {
      try {
        const processed = await processFile(file);
        newAttachments.push(processed);
      } catch (err) {
        console.error("Error processing file:", err);
      }
    }
    setAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = () => {
    if ((text.trim() || attachments.length > 0) && !isLoading) {
      onSendMessage(text, attachments);
      setText('');
      setAttachments([]);
      // Reset textarea height
      if (textAreaRef.current) textAreaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textAreaRef.current) {
        textAreaRef.current.style.height = 'auto';
        textAreaRef.current.style.height = textAreaRef.current.scrollHeight + 'px';
    }
  }, [text]);

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    const files: File[] = [];
    for (let i = 0; i < items.length; i++) {
        if (items[i].kind === 'file') {
            const file = items[i].getAsFile();
            if (file) files.push(file);
        }
    }
    if (files.length > 0) {
        e.preventDefault();
        await processFiles(files);
    }
  };

  return (
    <div className="bg-[#f0f2f5] px-4 py-3 flex flex-col gap-2 relative">
      {/* File Preview Area */}
      {attachments.length > 0 && (
        <div className="flex gap-4 overflow-x-auto pb-2 px-2">
          {attachments.map((att, idx) => (
            <div key={idx} className="relative group shrink-0 w-24 h-24 bg-white rounded-lg border border-gray-200 p-2 flex flex-col items-center justify-center">
              <button 
                onClick={() => removeAttachment(idx)}
                className="absolute -top-2 -right-2 bg-gray-600 text-white rounded-full p-1 shadow-md hover:bg-gray-800 z-10"
              >
                <X size={12} />
              </button>
              
              {att.mimeType.startsWith('image/') ? (
                <img src={att.previewUrl} alt="preview" className="w-full h-16 object-cover rounded" />
              ) : (
                <FileText size={32} className="text-gray-500 mb-1" />
              )}
              <span className="text-[10px] text-gray-500 w-full truncate text-center">{att.name}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-end gap-2">
        {/* Buttons */}
        <div className="flex gap-2 pb-2 text-[#54656f]">
           <button className="p-1 hover:bg-gray-200 rounded-full transition-colors">
             <Smile size={24} />
           </button>
           <button 
             onClick={() => fileInputRef.current?.click()}
             className="p-1 hover:bg-gray-200 rounded-full transition-colors relative"
             title="Attach File"
           >
             <Plus size={24} />
             <input 
                type="file" 
                multiple 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleFileSelect}
                accept="image/*,application/pdf,text/plain,.doc,.docx"
             />
           </button>
        </div>

        {/* Text Input */}
        <div className="flex-1 bg-white rounded-lg px-4 py-2 flex items-center shadow-sm">
          <textarea
            ref={textAreaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder="Type a message"
            className="w-full bg-transparent border-none outline-none resize-none max-h-32 text-sm text-[#111b21] placeholder:text-[#54656f] py-2"
            rows={1}
          />
        </div>

        {/* Send Button */}
        <div className="pb-1">
          {text.trim() || attachments.length > 0 ? (
            <button 
              onClick={handleSend}
              disabled={isLoading}
              className={`p-3 rounded-full shadow-sm transition-all duration-200 ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#00a884] hover:bg-[#008f6f] text-white'}`}
            >
              <Send size={20} className={isLoading ? 'opacity-50' : ''} />
            </button>
          ) : (
             <button className="p-3 text-[#54656f] hover:bg-gray-200 rounded-full transition-colors">
                <Mic size={24} />
             </button>
          )}
        </div>
      </div>
    </div>
  );
};