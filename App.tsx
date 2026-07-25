import React, { useState } from 'react';
import {
  Search,
  Pin,
  MoreVertical,
  Zap,
  FileText,
  Code,
  MessageSquare,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { Conversation, AppScreen } from '../types';

interface HistoryScreenProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  onTogglePin: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onNewChat: () => void;
  onNavigate: (screen: AppScreen) => void;
  userAvatarUrl: string;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
  onTogglePin,
  onRenameConversation,
  onNewChat,
  onNavigate,
  userAvatarUrl,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitleText, setEditTitleText] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(10);

  // Filter conversations based on search
  const filteredConversations = conversations.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sort pinned to top
  const sortedConversations = [...filteredConversations].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return 0;
  });

  const displayedConversations = sortedConversations.slice(0, visibleLimit);

  const startRename = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(id);
    setEditTitleText(currentTitle);
    setOpenMenuId(null);
  };

  const saveRename = (id: string, e: React.MouseEvent | React.FormEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (editTitleText.trim()) {
      onRenameConversation(id, editTitleText.trim());
    }
    setEditingId(null);
  };

  const getIcon = (type?: string) => {
    switch (type) {
      case 'bolt':
        return <Zap className="w-5 h-5 text-amber-500 fill-amber-500/20" />;
      case 'description':
        return <FileText className="w-5 h-5 text-blue-500" />;
      case 'code':
        return <Code className="w-5 h-5 text-emerald-500" />;
      default:
        return <MessageSquare className="w-5 h-5 text-primary dark:text-white" />;
    }
  };

  return (
    <div className="min-h-screen bg-surface dark:bg-zinc-950 text-on-surface dark:text-zinc-100 pb-24 font-sans transition-colors">
      <main className="max-w-[800px] mx-auto px-4 md:px-8 py-8">
        {/* Header Title Section */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-primary dark:text-white">
              Recent Conversations
            </h2>
            <p className="text-xs text-secondary dark:text-zinc-400 mt-1">
              Search, filter, and manage your full interaction history.
            </p>
          </div>
          <button
            onClick={onNewChat}
            className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black font-semibold text-xs rounded-xl shadow-md hover:opacity-90 active:scale-95 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="bg-surface-card dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-2xl flex items-center px-4 py-3 gap-3 shadow-sm focus-within:ring-2 focus-within:ring-black dark:focus-within:ring-white transition-all">
            <Search className="w-5 h-5 text-secondary dark:text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations by keyword, title, or topic..."
              className="bg-transparent border-none focus:outline-none w-full text-sm text-primary dark:text-white placeholder:text-secondary dark:placeholder:text-zinc-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-secondary dark:text-zinc-400 hover:text-black dark:hover:text-white"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category Label & Count */}
        <div className="mb-4 flex items-center justify-between px-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-secondary dark:text-zinc-400">
            History
          </h3>
          <span className="text-xs text-secondary dark:text-zinc-500 font-medium">
            {filteredConversations.length} {filteredConversations.length === 1 ? 'Chat' : 'Chats'} Found
          </span>
        </div>

        {/* Conversations List */}
        {displayedConversations.length > 0 ? (
          <div className="flex flex-col gap-3">
            {displayedConversations.map((conv) => {
              const isActive = conv.id === activeConversationId;
              const isEditing = editingId === conv.id;

              return (
                <div
                  key={conv.id}
                  onClick={() => {
                    if (!isEditing) {
                      onSelectConversation(conv.id);
                      onNavigate('chat');
                    }
                  }}
                  className={`bg-surface-card dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 p-4 md:p-5 rounded-2xl cursor-pointer relative group transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                    isActive ? 'ring-2 ring-black dark:ring-white' : ''
                  }`}
                >
                  {/* Left Active Indicator Bar */}
                  {conv.isPinned && (
                    <div className="absolute left-0 top-3 bottom-3 w-1 bg-black dark:bg-white rounded-r-full" />
                  )}

                  <div className="flex items-start gap-4">
                    {/* Icon Container */}
                    <div className="shrink-0 w-11 h-11 rounded-xl bg-surface-low dark:bg-zinc-800 flex items-center justify-center border border-outline-variant/50 dark:border-zinc-700/50">
                      {getIcon(conv.iconType)}
                    </div>

                    {/* Text Details */}
                    <div className="flex-1 min-w-0 pr-16">
                      <div className="flex justify-between items-center mb-1">
                        {isEditing ? (
                          <form
                            onSubmit={(e) => saveRename(conv.id, e)}
                            className="flex items-center gap-2 w-full"
                          >
                            <input
                              type="text"
                              value={editTitleText}
                              onChange={(e) => setEditTitleText(e.target.value)}
                              className="px-2 py-1 text-sm font-semibold bg-surface-low dark:bg-zinc-800 border border-outline-variant dark:border-zinc-700 rounded-lg w-full text-primary dark:text-white focus:outline-none"
                              autoFocus
                              onClick={(e) => e.stopPropagation()}
                            />
                            <button
                              type="submit"
                              className="p-1 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded"
                              onClick={(e) => saveRename(conv.id, e)}
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              className="p-1 text-secondary hover:bg-surface-low dark:hover:bg-zinc-800 rounded"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingId(null);
                              }}
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </form>
                        ) : (
                          <h4 className="font-heading font-semibold text-base text-primary dark:text-white truncate">
                            {conv.title}
                          </h4>
                        )}
                        <span className="text-[11px] text-secondary dark:text-zinc-500 whitespace-nowrap ml-2">
                          {conv.timestamp}
                        </span>
                      </div>

                      <p className="text-xs text-secondary dark:text-zinc-400 line-clamp-1 leading-relaxed">
                        {conv.preview}
                      </p>
                    </div>

                    {/* Pin & More Actions Menu */}
                    <div className="absolute top-4 right-4 flex items-center gap-1">
                      {conv.isPinned && (
                        <span title="Pinned to top">
                          <Pin className="w-4 h-4 text-black dark:text-white fill-black dark:fill-white" />
                        </span>
                      )}

                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === conv.id ? null : conv.id);
                          }}
                          className="p-1.5 text-secondary dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-surface-low dark:hover:bg-zinc-800 rounded-lg transition-colors"
                          aria-label="More options"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Dropdown Menu */}
                        {openMenuId === conv.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 top-8 w-44 bg-surface-card dark:bg-zinc-800 backdrop-blur-xl border border-outline-variant dark:border-zinc-700 rounded-xl shadow-2xl z-50 py-1.5 animate-in fade-in zoom-in-95 duration-100"
                          >
                            <button
                              onClick={(e) => startRename(conv.id, conv.title, e)}
                              className="w-full text-left px-3 py-2 text-xs font-medium text-primary dark:text-zinc-200 hover:bg-surface-low dark:hover:bg-zinc-700 flex items-center gap-2.5"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Rename</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onTogglePin(conv.id);
                                setOpenMenuId(null);
                              }}
                              className="w-full text-left px-3 py-2 text-xs font-medium text-primary dark:text-zinc-200 hover:bg-surface-low dark:hover:bg-zinc-700 flex items-center gap-2.5"
                            >
                              <Pin className="w-3.5 h-3.5" />
                              <span>{conv.isPinned ? 'Unpin' : 'Pin to top'}</span>
                            </button>
                            <hr className="my-1 border-outline-variant dark:border-zinc-700" />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteConversation(conv.id);
                                setOpenMenuId(null);
                              }}
                              className="w-full text-left px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center gap-2.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-16 text-center bg-surface-card dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-2xl p-8 shadow-sm">
            <div className="w-16 h-16 mb-4 rounded-2xl bg-surface-low dark:bg-zinc-800 flex items-center justify-center text-secondary dark:text-zinc-400">
              <MessageSquare className="w-8 h-8 opacity-40" />
            </div>
            <h3 className="font-heading font-semibold text-lg text-primary dark:text-white mb-1">
              No conversations found
            </h3>
            <p className="text-xs text-secondary dark:text-zinc-400 max-w-sm mb-6">
              {searchQuery
                ? `No history matched "${searchQuery}". Try a different term or clear search.`
                : 'Your chat history is clean and ready. Start a new AI assistant conversation anytime.'}
            </p>
            <button
              onClick={onNewChat}
              className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black font-semibold text-xs rounded-xl shadow-md hover:opacity-90 active:scale-95 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Start a new chat</span>
            </button>
          </div>
        )}

        {/* Load More Button */}
        {sortedConversations.length > visibleLimit && (
          <div className="mt-10 flex justify-center">
            <button
              onClick={() => setVisibleLimit((prev) => prev + 5)}
              className="px-6 py-2.5 border border-outline-variant dark:border-zinc-700 bg-surface-card dark:bg-zinc-900 text-xs font-semibold text-primary dark:text-zinc-300 rounded-full hover:bg-surface-low dark:hover:bg-zinc-800 transition-colors flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Load older messages</span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
