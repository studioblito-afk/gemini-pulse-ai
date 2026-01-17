
import React from 'react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`flex-shrink-0 h-9 w-9 md:h-10 md:w-10 rounded-full flex items-center justify-center text-white ${isUser ? 'bg-indigo-600 ml-3' : 'bg-slate-700 mr-3 shadow-lg shadow-black/20'}`}>
          <i className={`fas ${isUser ? 'fa-user text-xs md:text-sm' : 'fa-robot text-xs md:text-sm'}`}></i>
        </div>
        
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`px-4 py-3 rounded-2xl shadow-sm ${
            isUser 
              ? 'bg-indigo-600 text-white rounded-tr-none' 
              : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-tl-none'
          }`}>
            {message.attachment && (
              <div className="mb-3 overflow-hidden rounded-lg border border-slate-500/30">
                {message.attachment.mimeType.startsWith('image/') ? (
                  <img 
                    src={message.attachment.previewUrl} 
                    alt="attachment" 
                    className="max-h-60 w-auto object-contain bg-black/20"
                  />
                ) : (
                  <div className="bg-slate-900 p-3 flex items-center gap-2">
                    <i className="fas fa-file-alt text-indigo-400"></i>
                    <span className="text-xs truncate">{message.attachment.name}</span>
                  </div>
                )}
              </div>
            )}
            
            {/* Texto Principal (Orientação da Fernanda) */}
            <p className="whitespace-pre-wrap leading-relaxed text-sm md:text-base font-medium">
              {message.text}
            </p>

            {/* Seção de Key Insights */}
            {message.insights && message.insights.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-700/50">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-5 h-5 bg-indigo-500/20 rounded-full flex items-center justify-center">
                    <i className="fas fa-lightbulb text-[10px] text-indigo-400"></i>
                  </div>
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
                    Key Insights
                  </span>
                </div>
                <ul className="space-y-2">
                  {message.insights.map((insight, idx) => (
                    <li key={idx} className="flex gap-2 text-sm text-slate-300 items-start group">
                      <span className="text-indigo-500 mt-1.5 h-1 w-1 rounded-full flex-shrink-0 bg-indigo-500 group-hover:scale-125 transition-transform"></span>
                      <span className="leading-tight">{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <span className="text-[10px] text-slate-500 mt-1.5 uppercase tracking-wider font-bold opacity-60">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
