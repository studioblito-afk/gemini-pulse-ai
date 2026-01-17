
import React, { useState, useRef } from 'react';
import { FileAttachment } from '../types';

interface ChatInputProps {
  onSendMessage: (text: string, attachment?: FileAttachment) => void;
  disabled: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, disabled }) => {
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState<FileAttachment | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      setAttachment({
        name: file.name,
        mimeType: file.type,
        data: base64,
        previewUrl: URL.createObjectURL(file),
        originalFile: file // Armazena o arquivo original
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSend = () => {
    if ((!text.trim() && !attachment) || disabled) return;
    onSendMessage(text, attachment || undefined);
    setText('');
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = () => {
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="relative border-t border-slate-700 bg-slate-800/50 backdrop-blur-xl p-4 md:p-6 transition-all">
      {attachment && (
        <div className="absolute bottom-full left-0 right-0 p-4 bg-slate-900/90 border-t border-slate-700 flex items-center gap-3 animate-slideUp">
          <div className="relative group">
            {attachment.mimeType.startsWith('image/') ? (
              <img src={attachment.previewUrl} className="h-16 w-16 object-cover rounded-lg border border-indigo-500/50" alt="preview" />
            ) : (
              <div className="h-16 w-16 bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-center">
                <i className="fas fa-file text-indigo-400"></i>
              </div>
            )}
            <button 
              onClick={removeAttachment}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-[10px] flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-sm font-medium text-slate-200 truncate">{attachment.name}</span>
            <span className="text-xs text-slate-500 uppercase">{attachment.mimeType}</span>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto flex items-end gap-3">
        <div className="flex-1 relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Digite sua mensagem ou pergunte sobre um arquivo..."
            rows={1}
            disabled={disabled}
            className="w-full bg-slate-900 text-slate-100 rounded-2xl px-5 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 border border-slate-700 resize-none max-h-32 disabled:opacity-50 transition-all placeholder:text-slate-500"
            style={{ minHeight: '52px' }}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            title="Anexar arquivo"
            className="absolute right-3 bottom-3 text-slate-400 hover:text-indigo-400 transition-colors disabled:opacity-30"
          >
            <i className="fas fa-paperclip text-lg"></i>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*,application/pdf,text/*"
          />
        </div>

        <button
          onClick={handleSend}
          disabled={(!text.trim() && !attachment) || disabled}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white rounded-2xl p-4 h-[52px] w-[52px] flex items-center justify-center transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
        >
          {disabled ? (
             <i className="fas fa-circle-notch fa-spin"></i>
          ) : (
            <i className="fas fa-paper-plane"></i>
          )}
        </button>
      </div>
    </div>
  );
};

export default ChatInput;
