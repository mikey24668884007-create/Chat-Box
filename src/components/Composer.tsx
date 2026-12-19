import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Mic, MicOff, Square, X } from 'lucide-react';
import { Attachment } from '../lib/types';

interface ComposerProps {
  onSendMessage: (content: string, attachments: Attachment[]) => void;
  isStreaming: boolean;
  onStopStreaming: () => void;
  placeholder?: string;
}

export const Composer: React.FC<ComposerProps> = ({
  onSendMessage,
  isStreaming,
  onStopStreaming,
  placeholder = "Ask Chat Box anything...",
}) => {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [text]);

  // Voice recording setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          setAttachments((prev) => [
            ...prev,
            {
              id: Math.random().toString(36).substring(2, 9),
              type: 'image',
              data: result,
              name: file.name,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSend = () => {
    if ((!text.trim() && attachments.length === 0) || isStreaming) return;
    onSendMessage(text.trim(), attachments);
    setText('');
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const hasContent = text.trim().length > 0 || attachments.length > 0;

  return (
    <div className="p-3 sm:p-4 max-w-4xl mx-auto w-full">
      <div className="bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-3xl shadow-lg p-2 sm:p-3 relative transition-all focus-within:ring-2 focus-within:ring-[#25D366]">
        
        {/* Attachment Preview */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2 p-2 bg-black/5 dark:bg-white/5 rounded-2xl">
            {attachments.map((att) => (
              <div key={att.id} className="relative group w-16 h-16 rounded-xl overflow-hidden border border-black/10 dark:border-white/10">
                <img src={att.data} alt={att.name} className="w-full h-full object-cover" />
                <button
                  onClick={() => removeAttachment(att.id)}
                  className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-0.5 hover:bg-red-500 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Recording active banner */}
        {isRecording && (
          <div className="flex items-center justify-between px-3 py-1.5 mb-2 bg-red-500/10 text-red-500 rounded-xl text-xs font-medium animate-pulse">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              Listening... Speak now.
            </span>
            <button onClick={toggleRecording} className="underline hover:opacity-80">Stop</button>
          </div>
        )}

        {/* Input area */}
        <div className="flex items-end gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept="image/*"
            multiple
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400 transition-colors flex-shrink-0"
            title="Attach image (max 5MB)"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          <button
            onClick={toggleRecording}
            className={`p-2.5 rounded-full transition-colors flex-shrink-0 ${
              isRecording
                ? 'bg-red-500 text-white animate-bounce'
                : 'hover:bg-black/5 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400'
            }`}
            title="Voice input"
          >
            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={1}
            className="flex-1 bg-transparent text-slate-900 dark:text-white placeholder-gray-400 text-sm sm:text-base focus:outline-none resize-none py-2 max-h-40"
          />

          {isStreaming ? (
            <button
              onClick={onStopStreaming}
              className="p-3 rounded-full bg-red-500 hover:bg-red-600 text-white transition-all shadow-md flex-shrink-0 flex items-center justify-center"
              title="Stop generating (Esc)"
            >
              <Square className="w-4 h-4 fill-current" />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!hasContent}
              className={`p-3 rounded-full transition-all shadow-md flex-shrink-0 flex items-center justify-center ${
                hasContent
                  ? 'bg-[#25D366] hover:bg-[#20ba59] text-white hover:scale-105 active:scale-95'
                  : 'bg-black text-white dark:bg-zinc-800 opacity-40 cursor-not-allowed'
              }`}
              title="Send message (Enter)"
            >
              <Send className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="text-center mt-2">
        <p className="text-[11px] text-gray-500 dark:text-gray-400">
          Chat Box can make mistakes. Check important information.
        </p>
      </div>
    </div>
  );
};
