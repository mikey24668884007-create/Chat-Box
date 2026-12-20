import { Conversation, Settings } from './types';

const CONVERSATIONS_KEY = 'chatbox:conversations:v1';
const SETTINGS_KEY = 'chatbox:settings:v1';

export const DEFAULT_SYSTEM_PROMPT = 
  "You are Chat Box, a friendly, concise, and reliable AI assistant. You help with everyday questions, writing, planning, learning, and light technical tasks. You give clear, accurate answers in plain language. When a question is ambiguous, ask one short clarifying question. When you are unsure, say so and explain what you would need to know. You never claim to be human. You avoid unnecessary filler and keep answers focused. Format responses with Markdown when it improves readability, and use code blocks for code.";

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  model: 'gemini-3.5-flash-lite',
  temperature: 0.7,
  systemPrompt: DEFAULT_SYSTEM_PROMPT,
  apiKey: '',
};

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(CONVERSATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (e) {
    console.error('Failed to load conversations from localStorage', e);
  }
  return [];
}

export function saveConversations(conversations: Conversation[]): void {
  try {
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
  } catch (e) {
    console.warn('localStorage quota exceeded, attempting to prune attachments...', e);
    try {
      const pruned = conversations.map((c, idx) => {
        if (idx > 1) {
          return {
            ...c,
            messages: c.messages.map(m => ({
              ...m,
              attachments: undefined
            }))
          };
        }
        return c;
      });
      localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(pruned));
    } catch (err) {
      console.error('Failed to save conversations even after pruning', err);
    }
  }
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    const settings = { ...DEFAULT_SETTINGS, ...parsed };
    if (settings.model === 'gemini-2.5-flash-lite') {
      settings.model = 'gemini-3.5-flash-lite';
    }
    return settings;
  } catch (e) {
    console.error('Failed to load settings from localStorage', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings to localStorage', e);
  }
}

export function exportDataAsJSON(): void {
  try {
    const conversations = loadConversations();
    const settings = loadSettings();
    const data = {
      version: 1,
      exportDate: new Date().toISOString(),
      conversations,
      settings: { ...settings, apiKey: '' } // do not export API key for security
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chatbox-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error('Export failed', e);
  }
}

export function importDataFromJSON(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        if (parsed && Array.isArray(parsed.conversations)) {
          saveConversations(parsed.conversations);
          if (parsed.settings) {
            const current = loadSettings();
            saveSettings({ ...current, ...parsed.settings });
          }
          resolve(true);
          return;
        }
      } catch (err) {
        console.error('Import failed', err);
      }
      resolve(false);
    };
    reader.onerror = () => resolve(false);
    reader.readAsText(file);
  });
}

export function clearAllAppData(): void {
  try {
    localStorage.removeItem(CONVERSATIONS_KEY);
    localStorage.removeItem(SETTINGS_KEY);
  } catch (e) {
    console.error('Clear failed', e);
  }
}
