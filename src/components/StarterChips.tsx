import React from 'react';
import { Sparkles, Brain, Compass, FileText } from 'lucide-react';

interface StarterChipsProps {
  onSelectPrompt: (prompt: string) => void;
}

const STARTER_PROMPTS = [
  {
    icon: Brain,
    label: "Explain quantum computing simply",
    prompt: "Explain quantum computing simply in 3 short paragraphs for a beginner."
  },
  {
    icon: FileText,
    label: "Write a professional cover letter",
    prompt: "Write a professional cover letter template for a Software Engineer position."
  },
  {
    icon: Compass,
    label: "Plan a 3-day trip to Lagos",
    prompt: "Plan a wonderful 3-day travel itinerary for Lagos, Nigeria with top food and cultural spots."
  },
  {
    icon: Sparkles,
    label: "Brainstorm app ideas",
    prompt: "Brainstorm 5 creative and practical AI-powered mobile app ideas for everyday productivity."
  }
];

export const StarterChips: React.FC<StarterChipsProps> = ({ onSelectPrompt }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl mx-auto px-4 my-6">
      {STARTER_PROMPTS.map((item, idx) => {
        const Icon = item.icon;
        return (
          <button
            key={idx}
            onClick={() => onSelectPrompt(item.prompt)}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-white/80 dark:bg-zinc-900/80 hover:bg-white dark:hover:bg-zinc-800 border border-black/8 dark:border-white/8 shadow-sm hover:shadow transition-all text-left group"
          >
            <div className="p-2 rounded-lg bg-[#25D366]/10 text-[#25D366] group-hover:bg-[#25D366] group-hover:text-white transition-colors flex-shrink-0">
              <Icon className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200 line-clamp-2">
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
