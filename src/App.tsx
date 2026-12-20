import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Conversation, Message, Settings, Attachment } from './lib/types';
import { 
  loadConversations, saveConversations, loadSettings, saveSettings, 
  exportDataAsJSON, importDataFromJSON, clearAllAppData 
} from './lib/storage';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MessageBubble } from './components/MessageBubble';
import { TypingIndicator } from './components/TypingIndicator';
import { StarterChips } from './components/StarterChips';
import { Composer } from './components/Composer';
import { SettingsPanel } from './components/SettingsPanel';
import { AlertCircle, RefreshCw, Sparkles, MessageSquare } from 'lucide-react';

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [currentId, setCurrentId] = useState<string | null>(() => {
    const list = loadConversations();
    return list.length > 0 ? list[0].id : null;
  });
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const userScrolledUpRef = useRef(false);

  // Theme application
  useEffect(() => {
    const root = document.documentElement;
    const isDark = 
      settings.theme === 'dark' || 
      (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist conversations
  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  // Persist settings
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Current active conversation
  const currentConversation = conversations.find((c) => c.id === currentId) || null;

  // Auto scroll
  const scrollToBottom = useCallback((smooth = true) => {
    if (!userScrolledUpRef.current && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    }
  }, []);

  useEffect(() => {
    scrollToBottom(false);
  }, [currentId, scrollToBottom]);

  useEffect(() => {
    if (isStreaming) {
      scrollToBottom(true);
    }
  }, [currentConversation?.messages, isStreaming, scrollToBottom]);

  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    userScrolledUpRef.current = !isNearBottom;
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNewChat();
      } else if (e.key === 'Escape') {
        if (isStreaming) {
          handleStopStreaming();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isStreaming]);

  const handleNewChat = () => {
    const newConv: Conversation = {
      id: Math.random().toString(36).substring(2, 11),
      title: 'New Conversation',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setConversations((prev) => [newConv, ...prev]);
    setCurrentId(newConv.id);
    setErrorMsg(null);
    userScrolledUpRef.current = false;
  };

  const handleSelectConversation = (id: string) => {
    setCurrentId(id);
    setErrorMsg(null);
    userScrolledUpRef.current = false;
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      if (currentId === id) {
        setCurrentId(updated.length > 0 ? updated[0].id : null);
      }
      return updated;
    });
  };

  const handleRenameConversation = (id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle, updatedAt: Date.now() } : c))
    );
  };

  const handleTogglePin = (id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned, updatedAt: Date.now() } : c))
    );
  };

  const handleStopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    // Mark last streaming message as done
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== currentId) return c;
        const msgs = [...c.messages];
        const last = msgs[msgs.length - 1];
        if (last && last.role === 'assistant' && last.status === 'streaming') {
          last.status = 'done';
        }
        return { ...c, messages: msgs };
      })
    );
  };

  const sendMessageToAPI = async (messagesToSend: Message[], convId: string) => {
    setIsStreaming(true);
    setErrorMsg(null);
    userScrolledUpRef.current = false;

    // Add placeholder assistant message
    const assistantMsgId = Math.random().toString(36).substring(2, 11);
    const assistantMessage: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      createdAt: Date.now(),
      status: 'streaming',
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c;
        return {
          ...c,
          messages: [...c.messages, assistantMessage],
          updatedAt: Date.now(),
        };
      })
    );

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messagesToSend.map((m) => ({
            role: m.role,
            content: m.content,
            attachments: m.attachments,
          })),
          model: settings.model,
          temperature: settings.temperature,
          systemPrompt: settings.systemPrompt,
          apiKey: settings.apiKey,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server error: ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No response body received.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data:')) {
            try {
              const data = JSON.parse(trimmed.replace(/^data:\s*/, ''));
              if (data.text) {
                setConversations((prev) =>
                  prev.map((c) => {
                    if (c.id !== convId) return c;
                    const msgs = [...c.messages];
                    const target = msgs.find((m) => m.id === assistantMsgId);
                    if (target) {
                      target.content += data.text;
                    }
                    return { ...c, messages: msgs };
                  })
                );
              }
              if (data.error) {
                throw new Error(data.error);
              }
            } catch (parseErr: any) {
              if (parseErr.message && parseErr.message !== 'Unexpected end of JSON input') {
                throw parseErr;
              }
            }
          }
        }
      }

      // Mark done
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          const msgs = [...c.messages];
          const target = msgs.find((m) => m.id === assistantMsgId);
          if (target) {
            target.status = 'done';
            if (!target.content) {
              target.content = "I'm sorry, I didn't receive a response. Please try again.";
            }
          }
          return { ...c, messages: msgs };
        })
      );

    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('Stream aborted by user.');
        return;
      }
      console.error('Chat error:', err);
      setErrorMsg(err.message || 'Network error occurred.');

      // Mark assistant message error
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          const msgs = [...c.messages];
          const target = msgs.find((m) => m.id === assistantMsgId);
          if (target) {
            target.status = 'error';
            target.content = `⚠️ Error: ${err.message || 'Failed to complete response.'}`;
          }
          return { ...c, messages: msgs };
        })
      );
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleSendMessage = async (content: string, attachments: Attachment[]) => {
    let activeConvId = currentId;
    let updatedConversations = [...conversations];

    // If no active conversation, create one
    if (!activeConvId || !updatedConversations.some((c) => c.id === activeConvId)) {
      const newConv: Conversation = {
        id: Math.random().toString(36).substring(2, 11),
        title: content.slice(0, 30) || 'New Conversation',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      updatedConversations = [newConv, ...updatedConversations];
      activeConvId = newConv.id;
      setCurrentId(activeConvId);
    }

    const userMessage: Message = {
      id: Math.random().toString(36).substring(2, 11),
      role: 'user',
      content,
      createdAt: Date.now(),
      status: 'done',
      attachments: attachments.length > 0 ? attachments : undefined,
    };

    // Update conversation with user message and auto title if first message
    const targetConv = updatedConversations.find((c) => c.id === activeConvId);
    if (targetConv) {
      const isFirst = targetConv.messages.length === 0;
      if (isFirst) {
        targetConv.title = content.slice(0, 35) + (content.length > 35 ? '...' : '');
      }
      targetConv.messages.push(userMessage);
      targetConv.updatedAt = Date.now();
    }

    setConversations([...updatedConversations]);

    // Send to API
    const targetMessages = targetConv ? targetConv.messages : [userMessage];
    await sendMessageToAPI(targetMessages, activeConvId!);
  };

  const handleRegenerate = async () => {
    if (!currentConversation || currentConversation.messages.length === 0 || isStreaming) return;
    const msgs = [...currentConversation.messages];
    
    // Remove last assistant message if exists
    if (msgs[msgs.length - 1].role === 'assistant') {
      msgs.pop();
    }

    setConversations((prev) =>
      prev.map((c) => (c.id === currentConversation.id ? { ...c, messages: msgs } : c))
    );

    await sendMessageToAPI(msgs, currentConversation.id);
  };

  const handleEditAndResend = async (newText: string) => {
    if (!currentConversation || isStreaming) return;
    const msgs = [...currentConversation.messages];
    
    // Find last user message or pop until last user message
    while (msgs.length > 0 && msgs[msgs.length - 1].role !== 'user') {
      msgs.pop();
    }

    if (msgs.length > 0) {
      msgs.pop(); // remove old user message
    }

    const userMessage: Message = {
      id: Math.random().toString(36).substring(2, 11),
      role: 'user',
      content: newText,
      createdAt: Date.now(),
      status: 'done',
    };

    msgs.push(userMessage);

    setConversations((prev) =>
      prev.map((c) => (c.id === currentConversation.id ? { ...c, messages: msgs, updatedAt: Date.now() } : c))
    );

    await sendMessageToAPI(msgs, currentConversation.id);
  };

  const handleFollowUpClick = (prompt: string) => {
    handleSendMessage(prompt, []);
  };

  const handleImport = async (file: File) => {
    const success = await importDataFromJSON(file);
    if (success) {
      setConversations(loadConversations());
      setSettings(loadSettings());
      const list = loadConversations();
      if (list.length > 0) setCurrentId(list[0].id);
      alert('Chat history successfully imported!');
    } else {
      alert('Failed to import file. Please check format.');
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#1e90ff] dark:bg-[#0a192f] relative">
      {/* Palm tree background illustration in the middle */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 dark:opacity-12 z-0">
        <svg className="w-[500px] h-[500px] text-white" viewBox="0 0 512 512" fill="currentColor">
          <path d="M256 60 C256 140 256 220 256 320 Q245 400 210 480 Q255 460 272 400 Q260 360 256 320 C300 240 400 210 470 230 C380 260 300 280 256 320 C230 250 150 200 60 220 C140 250 210 280 256 320 Z" />
          <path d="M256 320 C240 240 200 150 110 100 C170 170 220 250 256 320 Z" />
          <path d="M256 320 C270 230 330 150 420 120 C340 180 280 260 256 320 Z" />
          <path d="M256 320 C320 250 400 240 470 230 C380 260 300 280 256 320 Z" />
          <path d="M256 320 C200 250 120 240 60 220 C140 250 210 280 256 320 Z" />
        </svg>
      </div>

      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        currentId={currentId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        onRenameConversation={handleRenameConversation}
        onTogglePin={handleTogglePin}
        onExportData={exportDataAsJSON}
        onImportData={handleImport}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main App Panel */}
      <div className="flex-1 flex flex-col h-full bg-white dark:bg-[#0f0f10] shadow-2xl overflow-hidden relative">
        
        {/* Header */}
        <Header
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onNewChat={handleNewChat}
          theme={document.documentElement.classList.contains('dark') ? 'dark' : 'light'}
          onToggleTheme={() => {
            const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
            setSettings((prev) => ({ ...prev, theme: nextTheme }));
          }}
        />

        {/* Error Banner */}
        {errorMsg && (
          <div className="bg-red-500/10 border-b border-red-500/20 px-4 py-2.5 flex items-center justify-between text-xs text-red-600 dark:text-red-400">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              onClick={() => {
                setErrorMsg(null);
                if (currentConversation && currentConversation.messages.length > 0) {
                  handleRegenerate();
                }
              }}
              className="flex items-center gap-1 font-semibold underline hover:opacity-80"
            >
              <RefreshCw className="w-3 h-3" />
              Retry
            </button>
          </div>
        )}

        {/* Chat Scroll Area */}
        <div
          ref={chatContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-4"
        >
          {!currentConversation || currentConversation.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto my-auto animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-black to-slate-800 dark:from-zinc-800 dark:to-zinc-900 text-white flex items-center justify-center font-bold text-2xl shadow-xl mb-4">
                CB
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Hi, I'm Chat Box 👋
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 max-w-md">
                Your everyday AI assistant. Ask questions, write code, plan trips, or brainstorm ideas.
              </p>

              <StarterChips onSelectPrompt={(p) => handleSendMessage(p, [])} />
            </div>
          ) : (
            <div className="max-w-3xl mx-auto">
              {currentConversation.messages.map((msg, index) => {
                const isLastAI = 
                  msg.role === 'assistant' && 
                  index === currentConversation.messages.length - 1;

                return (
                  <MessageBubble
                    key={msg.id}
                    message={msg}
                    isLastAI={isLastAI}
                    onRegenerate={handleRegenerate}
                    onEditAndResend={handleEditAndResend}
                    onFollowUpClick={handleFollowUpClick}
                  />
                );
              })}

              {isStreaming && 
               currentConversation.messages[currentConversation.messages.length - 1]?.role !== 'assistant' && (
                <TypingIndicator />
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-black/8 dark:border-white/8 bg-white/80 dark:bg-[#0f0f10]/80 backdrop-blur-md">
          <Composer
            onSendMessage={handleSendMessage}
            isStreaming={isStreaming}
            onStopStreaming={handleStopStreaming}
          />
        </div>

      </div>

      {/* Settings Panel */}
      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={(newSet) => setSettings(newSet)}
        onClearAllData={() => {
          clearAllAppData();
          setConversations([]);
          setCurrentId(null);
        }}
        onExportData={exportDataAsJSON}
        onImportData={handleImport}
      />

    </div>
  );
}
