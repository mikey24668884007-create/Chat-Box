import React, { useState } from 'react';
import { Conversation } from '../lib/types';
import { 
  Plus, Search, MessageSquare, Trash2, Edit2, Pin, PinOff, 
  Download, Upload, Settings, X, MoreVertical, Sparkles 
} from 'lucide-react';

interface SidebarProps {
  conversations: Conversation[];
  currentId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onTogglePin: (id: string) => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  currentId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onRenameConversation,
  onTogglePin,
  onExportData,
  onImportData,
  isOpen,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinned = filteredConversations.filter((c) => c.pinned);
  const unpinned = filteredConversations.filter((c) => !c.pinned);

  const handleStartRename = (c: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(c.id);
    setEditTitle(c.title);
    setMenuOpenId(null);
  };

  const handleSaveRename = (id: string) => {
    if (editTitle.trim()) {
      onRenameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportData(file);
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-72 bg-white/95 dark:bg-[#0f0f10]/95 backdrop-blur-lg border-r border-black/8 dark:border-white/8 flex flex-col transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-black/8 dark:border-white/8 flex items-center justify-between">
          <button
            onClick={() => {
              onNewChat();
              onClose();
            }}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-medium text-sm shadow-sm hover:opacity-90 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Conversation</span>
          </button>
          <button
            onClick={onClose}
            className="p-2 ml-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-gray-500 md:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-3 border-b border-black/5 dark:border-white/5">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search chats... (Ctrl+K)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm text-slate-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#25D366]"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {conversations.length === 0 ? (
            <div className="text-center py-10 px-4 text-gray-400 text-sm">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p>No conversations yet.</p>
              <p className="text-xs mt-1">Start chatting to create history!</p>
            </div>
          ) : (
            <>
              {pinned.length > 0 && (
                <div className="mb-4">
                  <div className="px-3 py-1 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Pinned</div>
                  {pinned.map((c) => (
                    <ConversationItem
                      key={c.id}
                      conversation={c}
                      isActive={c.id === currentId}
                      isEditing={editingId === c.id}
                      editTitle={editTitle}
                      setEditTitle={setEditTitle}
                      onSelect={() => {
                        onSelectConversation(c.id);
                        onClose();
                      }}
                      onStartRename={(e) => handleStartRename(c, e)}
                      onSaveRename={() => handleSaveRename(c.id)}
                      onDelete={() => onDeleteConversation(c.id)}
                      onTogglePin={() => onTogglePin(c.id)}
                      menuOpen={menuOpenId === c.id}
                      setMenuOpen={(open) => setMenuOpenId(open ? c.id : null)}
                    />
                  ))}
                </div>
              )}

              {unpinned.length > 0 && (
                <div>
                  {pinned.length > 0 && (
                    <div className="px-3 py-1 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Recent</div>
                  )}
                  {unpinned.map((c) => (
                    <ConversationItem
                      key={c.id}
                      conversation={c}
                      isActive={c.id === currentId}
                      isEditing={editingId === c.id}
                      editTitle={editTitle}
                      setEditTitle={setEditTitle}
                      onSelect={() => {
                        onSelectConversation(c.id);
                        onClose();
                      }}
                      onStartRename={(e) => handleStartRename(c, e)}
                      onSaveRename={() => handleSaveRename(c.id)}
                      onDelete={() => onDeleteConversation(c.id)}
                      onTogglePin={() => onTogglePin(c.id)}
                      menuOpen={menuOpenId === c.id}
                      setMenuOpen={(open) => setMenuOpenId(open ? c.id : null)}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Sidebar Footer (Export/Import) */}
        <div className="p-3 border-t border-black/8 dark:border-white/8 flex items-center justify-between text-xs text-gray-500">
          <button
            onClick={onExportData}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            title="Export chat history as JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>

          <label
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            title="Import chat history"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import</span>
            <input type="file" accept=".json" onChange={handleFileChange} className="hidden" />
          </label>
        </div>
      </aside>
    </>
  );
};

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  isEditing: boolean;
  editTitle: string;
  setEditTitle: (val: string) => void;
  onSelect: () => void;
  onStartRename: (e: React.MouseEvent) => void;
  onSaveRename: () => void;
  onDelete: () => void;
  onTogglePin: () => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}

const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  isActive,
  isEditing,
  editTitle,
  setEditTitle,
  onSelect,
  onStartRename,
  onSaveRename,
  onDelete,
  onTogglePin,
  menuOpen,
  setMenuOpen,
}) => {
  return (
    <div
      onClick={onSelect}
      className={`group relative flex items-center justify-between px-3 py-2.5 rounded-xl text-sm cursor-pointer transition-all ${
        isActive
          ? 'bg-[#25D366]/15 text-slate-900 dark:text-white font-medium'
          : 'hover:bg-black/5 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
      }`}
    >
      <div className="flex items-center gap-2.5 overflow-hidden flex-1 mr-2">
        <MessageSquare className="w-4 h-4 flex-shrink-0 opacity-70" />
        {isEditing ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={onSaveRename}
            onKeyDown={(e) => e.key === 'Enter' && onSaveRename()}
            autoFocus
            className="w-full bg-black/10 dark:bg-white/10 px-2 py-0.5 rounded text-sm focus:outline-none"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="truncate">{conversation.title}</span>
        )}
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen(!menuOpen);
          }}
          className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-gray-500"
        >
          <MoreVertical className="w-3.5 h-3.5" />
        </button>

        {menuOpen && (
          <div className="absolute right-2 top-10 w-36 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-black/10 dark:border-white/10 py-1 z-50">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin();
                setMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-black/5 dark:hover:bg-white/5"
            >
              {conversation.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
              <span>{conversation.pinned ? 'Unpin' : 'Pin'}</span>
            </button>
            <button
              onClick={onStartRename}
              className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-black/5 dark:hover:bg-white/5"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Rename</span>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
                setMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
