import React from 'react';
import { Menu, Settings, Plus, Sun, Moon, Sparkles, Share2 } from 'lucide-react';

interface HeaderProps {
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
  onNewChat: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onOpenSettings,
  onNewChat,
  theme,
  onToggleTheme,
}) => {
  return (
    <header className="h-16 px-4 border-b border-black/8 dark:border-white/8 bg-white/80 dark:bg-[#0f0f10]/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 transition-colors md:hidden"
          title="Toggle sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-black to-slate-800 dark:from-zinc-800 dark:to-zinc-900 text-white flex items-center justify-center font-bold text-sm shadow-md">
            CB
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base text-slate-900 dark:text-white tracking-tight">Chat Box</h1>
              <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Online
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">Your everyday AI assistant</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          onClick={onNewChat}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-medium text-xs sm:text-sm shadow-sm transition-all hover:scale-[1.02] active:scale-95"
          title="New chat (Ctrl/Cmd + N)"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Chat</span>
        </button>

        <button
          onClick={() => {
            const shareUrl = "https://ais-pre-z4s4ue4exkevlvfjv5ltbv-612361828981.europe-west3.run.app";
            navigator.clipboard.writeText(shareUrl);
            alert("Share link copied to clipboard! Anyone with this link can use Chat Box.");
          }}
          className="p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1.5"
          title="Share app link with others"
        >
          <Share2 className="w-4 h-4 text-[#25D366]" />
          <span className="hidden lg:inline text-xs font-medium">Share</span>
        </button>

        <button
          onClick={onToggleTheme}
          className="p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 transition-colors"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          onClick={onOpenSettings}
          className="p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
