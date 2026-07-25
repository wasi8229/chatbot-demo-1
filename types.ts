import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { LoginScreen } from './components/LoginScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { ChatScreen } from './components/ChatScreen';
import { PasswordResetModal } from './components/PasswordResetModal';
import {
  AppScreen,
  Conversation,
  ChatMessage,
  UserProfile,
  AppSettings,
  ThemeMode,
} from './types';
import {
  INITIAL_USER,
  INITIAL_SETTINGS,
  INITIAL_CONVERSATIONS,
} from './data';

export default function App() {
  // Navigation & Authentication state
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('chat');
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);

  // Conversations & Chat State
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    INITIAL_CONVERSATIONS[0]?.id || null
  );

  // UI Drawer & Password Reset Modal States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isPasswordResetModalOpen, setIsPasswordResetModalOpen] = useState(false);

  // Synchronize Dark Mode Theme with document element class
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else if (settings.theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      // System mode check
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [settings.theme]);

  // Active Conversation Helper
  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) || {
      id: 'new-temp',
      title: 'New Conversation',
      preview: 'Start messaging...',
      timestamp: 'Just now',
      messages: [],
    };

  // Handler: Select active conversation
  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
  };

  // Handler: Start new chat session
  const handleNewChat = () => {
    const newId = `conv-${Date.now()}`;
    const newConv: Conversation = {
      id: newId,
      title: 'New Conversation',
      preview: 'Start a new message...',
      timestamp: 'Just now',
      messages: [],
      iconType: 'chat',
    };

    setConversations([newConv, ...conversations]);
    setActiveConversationId(newId);
    if (currentScreen !== 'chat') {
      setCurrentScreen('chat');
    }
  };

  // Handler: Send Message & Query Server AI Endpoint
  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    let targetConvId = activeConversationId;

    // Create a new conversation if none selected
    if (!targetConvId || !conversations.some((c) => c.id === targetConvId)) {
      const newId = `conv-${Date.now()}`;
      targetConvId = newId;
    }

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text,
      timestamp,
      status: 'sent',
    };

    const aiThinkingMessage: ChatMessage = {
      id: `msg-ai-${Date.now()}`,
      role: 'assistant',
      text: '',
      timestamp,
      status: 'sending',
    };

    // Update conversation with user message + thinking placeholder
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === targetConvId) {
          const updatedMessages = [...c.messages, userMessage, aiThinkingMessage];
          const newTitle =
            c.messages.length === 0
              ? text.slice(0, 32) + (text.length > 32 ? '...' : '')
              : c.title;

          return {
            ...c,
            title: newTitle,
            preview: text.slice(0, 60),
            messages: updatedMessages,
          };
        }
        return c;
      })
    );

    // Prepare message array for API endpoint
    const existingMessages = activeConversation.messages || [];
    const apiMessages = [
      ...existingMessages.map((m) => ({ role: m.role, content: m.text })),
      { role: 'user', content: text },
    ];

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          model: settings.selectedModel,
          systemInstruction: settings.systemInstruction,
          tone: settings.tone,
          detail: settings.responseDetail <= 3 ? 'brief' : settings.responseDetail <= 7 ? 'concise' : 'elaborate',
        }),
      });

      const data = await response.json();
      console.log('API /api/chat response:', data);
      const aiReplyText = data.text?.trim()
        ? data.text
        : data.error
        ? `Error: ${data.error}`
        : 'Received an empty response from assistant.';

      // Replace thinking message with AI reply
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id === targetConvId) {
            const finalMessages = c.messages.map((m) =>
              m.id === aiThinkingMessage.id
                ? { ...m, text: aiReplyText, status: 'sent' as const }
                : m
            );
            return {
              ...c,
              preview: aiReplyText.slice(0, 60),
              messages: finalMessages,
            };
          }
          return c;
        })
      );
    } catch (err) {
      // Handle network or server error
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id === targetConvId) {
            const finalMessages = c.messages.map((m) =>
              m.id === aiThinkingMessage.id
                ? {
                    ...m,
                    text: 'Unable to reach backend server. Please check your network or API settings.',
                    status: 'error' as const,
                  }
                : m
            );
            return { ...c, messages: finalMessages };
          }
          return c;
        })
      );
    }
  };

  // Handler: Retry last assistant message
  const handleRetryLastMessage = () => {
    const messages = activeConversation.messages;
    if (messages.length >= 2) {
      const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
      if (lastUserMsg) {
        handleSendMessage(lastUserMsg.text);
      }
    }
  };

  // Handler: Clear current chat
  const handleClearCurrentChat = () => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversationId
          ? { ...c, messages: [], preview: 'Start a new message...' }
          : c
      )
    );
  };

  // Handler: Toggle Pin
  const handleTogglePin = (id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isPinned: !c.isPinned } : c))
    );
  };

  // Handler: Rename conversation
  const handleRenameConversation = (id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c))
    );
  };

  // Handler: Delete conversation
  const handleDeleteConversation = (id: string) => {
    const updated = conversations.filter((c) => c.id !== id);
    setConversations(updated);
    if (activeConversationId === id) {
      setActiveConversationId(updated[0]?.id || null);
    }
  };

  // Handler: User settings updates
  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  // Handler: User profile updates
  const handleUpdateUser = (newUser: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...newUser }));
  };

  // Handler: Sign out
  const handleSignOut = () => {
    setCurrentScreen('login');
  };

  return (
    <div className="min-h-screen bg-surface dark:bg-zinc-950 text-on-surface dark:text-zinc-100 transition-colors">
      {/* Navigation Header & Drawers */}
      <Navigation
        currentScreen={currentScreen}
        onNavigate={(s) => setCurrentScreen(s)}
        user={user}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        theme={settings.theme}
        onToggleTheme={(t) => handleUpdateSettings({ theme: t })}
      />

      {/* Main Screen Router */}
      {currentScreen === 'login' && (
        <LoginScreen
          onLoginSuccess={(u) => {
            setUser(u);
            setCurrentScreen('chat');
          }}
          onOpenForgotPassword={() => setIsPasswordResetModalOpen(true)}
        />
      )}

      {currentScreen === 'chat' && (
        <ChatScreen
          activeConversation={activeConversation}
          onSendMessage={handleSendMessage}
          onRetryLastMessage={handleRetryLastMessage}
          onClearCurrentChat={handleClearCurrentChat}
          settings={settings}
          user={user}
        />
      )}

      {currentScreen === 'history' && (
        <HistoryScreen
          conversations={conversations}
          activeConversationId={activeConversationId}
          onSelectConversation={handleSelectConversation}
          onDeleteConversation={handleDeleteConversation}
          onTogglePin={handleTogglePin}
          onRenameConversation={handleRenameConversation}
          onNewChat={handleNewChat}
          onNavigate={(s) => setCurrentScreen(s)}
          userAvatarUrl={user.avatarUrl}
        />
      )}

      {currentScreen === 'settings' && (
        <SettingsScreen
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          user={user}
          onUpdateUser={handleUpdateUser}
          onSignOut={handleSignOut}
          onOpenResetPasswordModal={() => setIsPasswordResetModalOpen(true)}
        />
      )}

      {/* Standalone Password Reset Modal for Login Screen or Quick Actions */}
      <PasswordResetModal
        isOpen={isPasswordResetModalOpen}
        onClose={() => setIsPasswordResetModalOpen(false)}
        userEmail={user.email}
      />
    </div>
  );
}
