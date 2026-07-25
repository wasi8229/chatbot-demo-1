import React from 'react';
import {
  MessageSquare,
  History,
  User,
  Settings,
  Plus,
  ArrowLeft,
  Menu,
  Search,
  Sparkles,
  Sun,
  Moon,
  Laptop
} from 'lucide-react';
import { AppScreen, UserProfile, Conversation } from '../types';

interface NavigationProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  user: UserProfile;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  theme: 'light' | 'dark' | 'system';
  onToggleTheme: (theme: 'light' | 'dark' | 'system') => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentScreen,
  onNavigate,
  user,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  isSidebarOpen,
  setIsSidebarOpen,
  theme,
  onToggleTheme,
}) => {
  return (
    <>
      {/* Top Navigation Bar for Chat, History, and Settings */}
      {currentScreen !== 'login' && (
        <header className="sticky top-0 z-40 bg-surface-card/98 dark:bg-zinc-900/98 backdrop-blur-xl border-b border-outline-variant dark:border-zinc-800 transition-colors">
          <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 text-primary dark:text-zinc-200 hover:bg-surface-low dark:hover:bg-zinc-800 rounded-lg transition-colors active:scale-95"
                title="Toggle menu"
                aria-label="Toggle menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div
                onClick={() => onNavigate('chat')}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <div className="w-8 h-8 rounded-lg bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-heading font-bold text-xs tracking-wider shadow-sm group-hover:scale-105 transition-transform">
                  MC
                </div>
                <div>
                  <h1 className="font-heading font-bold text-base text-primary dark:text-white leading-tight">
                    My Chat
                  </h1>
                  <p className="text-[10px] text-secondary dark:text-zinc-400 -mt-0.5">
                    Professional AI Assistant
                  </p>
                </div>
              </div>
            </div>

            {/* Header Desktop Navigation Tabs */}
            <div className="hidden md:flex items-center gap-1 bg-surface-low dark:bg-zinc-800 p-1 rounded-xl border border-outline-variant dark:border-zinc-700">
              <button
                onClick={() => onNavigate('chat')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                  currentScreen === 'chat'
                    ? 'bg-black dark:bg-white text-white dark:text-black shadow-sm'
                    : 'text-secondary dark:text-zinc-400 hover:text-primary dark:hover:text-white'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Chat</span>
              </button>
              <button
                onClick={() => onNavigate('history')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                  currentScreen === 'history'
                    ? 'bg-black dark:bg-white text-white dark:text-black shadow-sm'
                    : 'text-secondary dark:text-zinc-400 hover:text-primary dark:hover:text-white'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>History</span>
              </button>
              <button
                onClick={() => onNavigate('settings')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                  currentScreen === 'settings'
                    ? 'bg-black dark:bg-white text-white dark:text-black shadow-sm'
                    : 'text-secondary dark:text-zinc-400 hover:text-primary dark:hover:text-white'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Settings</span>
              </button>
            </div>

            {/* Header Right Actions */}
            <div className="flex items-center gap-3">
              {/* Quick Dark Mode Switch in Header */}
              <button
                onClick={() => onToggleTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 text-secondary dark:text-zinc-300 hover:bg-surface-low dark:hover:bg-zinc-800 rounded-full transition-colors"
                title="Toggle Quick Dark Mode"
                aria-label="Toggle Quick Dark Mode"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>

              <button
                onClick={() => onNavigate('history')}
                className="p-2 text-secondary dark:text-zinc-300 hover:bg-surface-low dark:hover:bg-zinc-800 rounded-full transition-colors md:hidden"
                aria-label="Search conversations"
              >
                <Search className="w-4 h-4" />
              </button>

              <div
                onClick={() => onNavigate('settings')}
                className="w-8 h-8 rounded-full border border-outline-variant dark:border-zinc-700 overflow-hidden cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center bg-black dark:bg-white text-white dark:text-black font-bold text-[11px]"
                title="Profile & Settings"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  user.name?.charAt(0).toUpperCase() || '?'
                )}
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Sidebar Drawer / Navigation Overlay */}
      {isSidebarOpen && (
        <>
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 transition-opacity animate-in fade-in"
          />
          <aside className="fixed left-0 top-0 bottom-0 z-50 w-80 bg-surface-card dark:bg-zinc-900 border-r border-outline-variant dark:border-zinc-800 flex flex-col p-4 shadow-2xl transition-transform animate-in slide-in-from-left duration-200">
            {/* Sidebar Top Logo */}
            <div className="flex items-center justify-between mb-6 px-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-heading font-bold text-xs shadow-md">
                  MC
                </div>
                <div>
                  <h2 className="font-heading font-bold text-base text-primary dark:text-white">
                    My Chat Pro
                  </h2>
                  <p className="text-[10px] text-secondary dark:text-zinc-400">
                    Professional Intelligence
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 text-secondary dark:text-zinc-400 hover:bg-surface-low dark:hover:bg-zinc-800 rounded-lg text-xs"
              >
                Close
              </button>
            </div>

            {/* New Chat Button */}
            <button
              onClick={() => {
                onNewChat();
                setIsSidebarOpen(false);
              }}
              className="w-full py-3 px-4 bg-black dark:bg-white text-white dark:text-black font-semibold text-xs rounded-xl shadow-md hover:opacity-90 active:scale-98 transition-all flex items-center justify-center gap-2 mb-6"
            >
              <Plus className="w-4 h-4" />
              <span>New Conversation</span>
            </button>

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto no-scrollbar space-y-4">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-secondary dark:text-zinc-500 uppercase px-2 mb-2 block">
                  Recent Sessions
                </span>
                <div className="space-y-1">
                  {conversations.map((conv) => {
                    const isActive = conv.id === activeConversationId;
                    return (
                      <button
                        key={conv.id}
                        onClick={() => {
                          onSelectConversation(conv.id);
                          setIsSidebarOpen(false);
                          if (currentScreen !== 'chat') onNavigate('chat');
                        }}
                        className={`w-full text-left p-2.5 rounded-xl transition-all flex items-center gap-3 ${
                          isActive
                            ? 'bg-black text-white dark:bg-white dark:text-black font-medium shadow-sm'
                            : 'hover:bg-surface-low dark:hover:bg-zinc-800 text-secondary dark:text-zinc-300'
                        }`}
                      >
                        <MessageSquare className="w-4 h-4 shrink-0 opacity-70" />
                        <div className="truncate flex-1">
                          <p className="text-xs truncate font-medium">{conv.title}</p>
                          <p className={`text-[10px] truncate ${isActive ? 'opacity-80' : 'opacity-60'}`}>
                            {conv.preview}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sidebar Bottom Profile */}
            <div className="border-t border-outline-variant dark:border-zinc-800 pt-4 mt-auto">
              <div
                onClick={() => {
                  onNavigate('settings');
                  setIsSidebarOpen(false);
                }}
                className="flex items-center justify-between p-2 rounded-xl hover:bg-surface-low dark:hover:bg-zinc-800 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-9 h-9 rounded-full border border-outline-variant dark:border-zinc-700 overflow-hidden shrink-0 flex items-center justify-center bg-black dark:bg-white text-white dark:text-black font-bold text-xs">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      user.name?.charAt(0).toUpperCase() || '?'
                    )}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-primary dark:text-white truncate">
                      {user.name}
                    </p>
                    <p className="text-[10px] text-secondary dark:text-zinc-400 truncate">
                      {user.email}
                    </p>
                  </div>
                </div>
                <Settings className="w-4 h-4 text-secondary dark:text-zinc-400 shrink-0" />
              </div>
            </div>
          </aside>
        </>
      )}

      {/* Mobile Bottom Navigation Bar */}
      {currentScreen !== 'login' && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-surface-card dark:bg-zinc-900 border-t border-outline-variant dark:border-zinc-800 md:hidden h-16 flex items-center justify-around px-4 shadow-lg">
          <button
            onClick={() => onNavigate('chat')}
            className={`flex flex-col items-center justify-center gap-1 text-xs transition-colors ${
              currentScreen === 'chat'
                ? 'text-black dark:text-white font-bold'
                : 'text-secondary dark:text-zinc-400'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-[10px]">Chat</span>
          </button>
          <button
            onClick={() => onNavigate('history')}
            className={`flex flex-col items-center justify-center gap-1 text-xs transition-colors ${
              currentScreen === 'history'
                ? 'text-black dark:text-white font-bold'
                : 'text-secondary dark:text-zinc-400'
            }`}
          >
            <History className="w-5 h-5" />
            <span className="text-[10px]">History</span>
          </button>
          <button
            onClick={() => onNavigate('settings')}
            className={`flex flex-col items-center justify-center gap-1 text-xs transition-colors ${
              currentScreen === 'settings'
                ? 'text-black dark:text-white font-bold'
                : 'text-secondary dark:text-zinc-400'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px]">Profile</span>
          </button>
        </nav>
      )}
    </>
  );
};
