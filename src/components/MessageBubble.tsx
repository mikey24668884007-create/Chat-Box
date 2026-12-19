import React, { useState } from 'react';
import { Message } from '../lib/types';
import { Markdown } from './Markdown';
import { Copy, Check, RotateCw, Edit2, Volume2, Sparkles } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
  isLastAI: boolean;
  onRegenerate?: () => void;
  onEditAndResend?: (newText: string) => void;
  onFollowUpClick?: (prompt: string) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isLastAI,
  onRegenerate,
  onEditAndResend,
  onFollowUpClick,
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.content);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(message.content);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const timeString = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleSaveEdit = () => {
    if (editText.trim() && onEditAndResend) {
      onEditAndResend(editText.trim());
      setIsEditing(false);
    }
  };

  // Follow-up suggestion chips if AI message
  const followUpSuggestions = !isUser && message.status === 'done' ? [
    "Can you explain this in simpler terms?",
    "Give me practical examples of this",
    "What are the main pros and cons?"
  ] : [];

  return (
    <div className={`flex gap-3 mb-6 animate-fade-in ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0 ${
          isUser
            ? 'bg-[#25D366] text-white'
            : 'bg-black text-white dark:bg-zinc-800 dark:text-white'
        }`}
      >
        {isUser ? 'You' : 'CB'}
      </div>

      {/* Bubble Container */}
      <div className={`max-w-[78%] sm:max-w-[70%] group`}>
        <div
          className={`px-4 py-3 shadow-md relative ${
            isUser
              ? 'bg-[#25D366] text-white rounded-2xl rounded-br-sm dark:bg-[#128C4A]'
              : 'bg-black text-white rounded-2xl rounded-bl-sm dark:bg-[#1a1a1a]'
          }`}
        >
          {/* Attachments if any */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {message.attachments.map((att) => (
                <div key={att.id} className="relative rounded-lg overflow-hidden border border-white/20 max-w-[200px]">
                  <img src={att.data} alt={att.name} className="w-full h-auto object-cover max-h-[150px]" />
                </div>
              ))}
            </div>
          )}

          {/* Content / Editing mode */}
          {isEditing ? (
            <div className="space-y-2">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full bg-black/20 text-white p-2 rounded text-sm focus:outline-none resize-none"
                rows={3}
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-2.5 py-1 text-xs rounded bg-white/20 hover:bg-white/30 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-2.5 py-1 text-xs rounded bg-white text-black font-semibold hover:bg-white/90 transition-colors"
                >
                  Save & Send
                </button>
              </div>
            </div>
          ) : (
            <Markdown content={message.content} />
          )}

          {/* Streaming cursor if streaming */}
          {message.status === 'streaming' && (
            <span className="inline-block w-2 h-4 ml-1 bg-white animate-pulse align-middle"></span>
          )}
        </div>

        {/* Footer info & Actions */}
        <div className={`flex items-center gap-2 mt-1 px-1 text-[11px] text-gray-500 dark:text-gray-400 ${isUser ? 'justify-end' : 'justify-start'}`}>
          <span>{timeString}</span>

          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 ml-1">
            <button
              onClick={handleCopy}
              className="p-1 hover:text-gray-800 dark:hover:text-white transition-colors"
              title="Copy message"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            </button>

            {!isUser && (
              <button
                onClick={handleSpeak}
                className={`p-1 hover:text-gray-800 dark:hover:text-white transition-colors ${isSpeaking ? 'text-emerald-500 animate-pulse' : ''}`}
                title="Read aloud"
              >
                <Volume2 className="w-3 h-3" />
              </button>
            )}

            {isUser && onEditAndResend && !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="p-1 hover:text-gray-800 dark:hover:text-white transition-colors"
                title="Edit message"
              >
                <Edit2 className="w-3 h-3" />
              </button>
            )}

            {!isUser && isLastAI && onRegenerate && message.status === 'done' && (
              <button
                onClick={onRegenerate}
                className="p-1 hover:text-gray-800 dark:hover:text-white transition-colors flex items-center gap-0.5"
                title="Regenerate response"
              >
                <RotateCw className="w-3 h-3" />
                <span>Regenerate</span>
              </button>
            )}
          </div>
        </div>

        {/* Follow-up suggestion chips */}
        {followUpSuggestions.length > 0 && onFollowUpClick && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {followUpSuggestions.map((suggestion, sIdx) => (
              <button
                key={sIdx}
                onClick={() => onFollowUpClick(suggestion)}
                className="flex items-center gap-1 px-3 py-1 text-xs rounded-full bg-white/70 dark:bg-zinc-800/80 hover:bg-white dark:hover:bg-zinc-700 border border-black/8 dark:border-white/8 text-slate-700 dark:text-slate-300 shadow-xs transition-all"
              >
                <Sparkles className="w-3 h-3 text-[#25D366]" />
                <span>{suggestion}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
