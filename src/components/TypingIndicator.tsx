import React from 'react';

export const TypingIndicator: React.FC = () => {
  return (
    <div className="flex items-center gap-2 mb-4 animate-fade-in">
      <div className="w-8 h-8 rounded-full bg-black dark:bg-zinc-800 text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">
        CB
      </div>
      <div className="bg-black text-white dark:bg-[#1a1a1a] dark:text-white px-4 py-3 rounded-2xl rounded-bl-sm shadow-md flex items-center gap-1.5">
        <div className="w-2 h-2 rounded-full bg-white/70 animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 rounded-full bg-white/70 animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 rounded-full bg-white/70 animate-bounce"></div>
      </div>
    </div>
  );
};
