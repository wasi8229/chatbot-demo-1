import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Paperclip,
  Sparkles,
  Bot,
  User,
  Copy,
  Check,
  RefreshCw,
  Volume2,
  Trash2,
  Share2,
  X,
  FileCode,
  Zap
} from 'lucide-react';
import { Conversation, ChatMessage, AppSettings, UserProfile } from '../types';
import { MarkdownText } from './MarkdownText';

interface ChatScreenProps {
  activeConversation: Conversation;
  onSendMessage: (text: string, fileAttachment?: string) => void;
  onRetryLastMessage: () => void;
  onClearCurrentChat: () => void;
  settings: AppSettings;
  user: UserProfile;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  activeConversation,
  onSendMessage,
  onRetryLastMessage,
  onClearCurrentChat,
  settings,
  user,
}) => {
  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation.messages]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && !attachedFile) return;

    let fullText = inputText.trim();
    if (attachedFile) {
      fullText = `[Attachment: ${attachedFile}] ${fullText}`;
    }

    onSendMessage(fullText);
    setInputText('');
    setAttachedFile(null);
  };

  const handleChipClick = (promptText: string) => {
    onSendMessage(promptText);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (id: string, text: string) => {
    if ('speechSynthesis' in window) {
      if (speakingId === id) {
        window.speechSynthesis.cancel();
        setSpeakingId(null);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => setSpeakingId(null);
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setTimeout(() => {
        setAttachedFile(file.name);
        setIsUploading(false);
      }, 400);
    }
  };

  const isEmptyConversation = activeConversation.messages.length === 0;

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-5xl mx-auto w-full relative font-sans transition-colors">
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 no-scrollbar space-y-6">
        {isEmptyConversation ? (
          /* Central Assistant Visual & Starter State */
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center my-auto">
            {/* 3D / Vector Assistant Badge */}
            <div className="relative w-28 h-28 mb-6 flex items-center justify-center">
              <div
                className={`w-24 h-24 rounded-2xl bg-black dark:bg-white text-white dark:text-black flex items-center justify-center shadow-2xl transition-transform duration-700 ${
                  settings.ambientMotion ? 'animate-bounce' : ''
                }`}
                style={{ animationDuration: '3s' }}
              >
                <div className="font-heading font-extrabold text-3xl tracking-widest">
                  MC
                </div>
              </div>
              <div className="absolute inset-0 rounded-2xl border-2 border-black/20 dark:border-white/20 animate-ping opacity-25 pointer-events-none" />
            </div>

            {/* Greeting Bubble */}
            <div className="bg-surface-card dark:bg-zinc-900 border border-outline-variant/60 dark:border-zinc-800 rounded-2xl px-8 py-6 max-w-md tactile-shadow mb-3">
              <h2 className="font-heading font-semibold text-lg md:text-xl text-primary dark:text-white leading-relaxed">
                Hello! How can I help you today?
              </h2>
            </div>
            <p className="text-xs text-secondary dark:text-zinc-400 mb-8 font-medium">
              Start a new conversation or pick a suggested prompt below
            </p>

            {/* Starter Suggestion Chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 max-w-lg">
              <button
                onClick={() => handleChipClick('Write a professional email regarding project status update')}
                className="bg-surface-card dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 text-primary dark:text-zinc-200 hover:border-black dark:hover:border-white px-4 py-2 rounded-full text-xs font-semibold shadow-sm hover:-translate-y-0.5 transition-all"
              >
                Write an email
              </button>
              <button
                onClick={() => handleChipClick('Plan a 3-day tech conference itinerary in Tokyo')}
                className="bg-surface-card dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 text-primary dark:text-zinc-200 hover:border-black dark:hover:border-white px-4 py-2 rounded-full text-xs font-semibold shadow-sm hover:-translate-y-0.5 transition-all"
              >
                Plan a trip
              </button>
              <button
                onClick={() => handleChipClick('Optimize React TypeScript state management and custom hooks')}
                className="bg-surface-card dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 text-primary dark:text-zinc-200 hover:border-black dark:hover:border-white px-4 py-2 rounded-full text-xs font-semibold shadow-sm hover:-translate-y-0.5 transition-all"
              >
                Code optimization
              </button>
            </div>
          </div>
        ) : (
          /* Active Chat Feed */
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Conversation Header Toolbar */}
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30 dark:border-zinc-800 text-xs text-secondary dark:text-zinc-400">
              <span className="font-semibold text-primary dark:text-white truncate">
                {activeConversation.title}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={onClearCurrentChat}
                  className="p-1 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                  title="Clear conversation messages"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {activeConversation.messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isSending = msg.status === 'sending';

              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    isUser ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {/* Avatar Icon */}
                  <div
                    className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center font-bold text-xs overflow-hidden ${
                      isUser
                        ? 'bg-black dark:bg-white text-white dark:text-black shadow-sm'
                        : 'bg-surface-low dark:bg-zinc-800 border border-outline-variant dark:border-zinc-700 text-primary dark:text-white'
                    }`}
                  >
                    {isUser ? (
                      user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={user.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-4 h-4" />
                      )
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div className={`max-w-[85%] sm:max-w-[75%] space-y-1.5`}>
                    <div
                      className={`p-4 rounded-2xl text-xs md:text-sm leading-relaxed whitespace-pre-wrap break-words shadow-sm ${
                        isUser
                          ? 'bg-black dark:bg-white text-white dark:text-black rounded-tr-xs'
                          : 'bg-surface-card dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 text-primary dark:text-zinc-100 rounded-tl-xs'
                      }`}
                    >
                      <MarkdownText text={msg.text} />
                      {isSending && (
                        <div className="flex items-center gap-2 mt-2">
                          <span className="dots-3d">
                            <span className="dot" />
                            <span className="dot" />
                            <span className="dot" />
                          </span>
                          <span className="text-[11px] text-zinc-400 font-medium">
                            Gemini AI thinking...
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Action Row for Assistant Message */}
                    {!isUser && !isSending && (
                      <div className="flex items-center gap-2 pl-1 text-[11px] text-secondary dark:text-zinc-400">
                        <button
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="hover:text-black dark:hover:text-white transition-colors flex items-center gap-1"
                          title="Copy text"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleSpeak(msg.id, msg.text)}
                          className="hover:text-black dark:hover:text-white transition-colors"
                          title="Read aloud"
                        >
                          <Volume2
                            className={`w-3.5 h-3.5 ${
                              speakingId === msg.id ? 'text-blue-500 animate-pulse' : ''
                            }`}
                          />
                        </button>
                        <button
                          onClick={onRetryLastMessage}
                          className="hover:text-black dark:hover:text-white transition-colors"
                          title="Retry response"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                        <span className="ml-auto text-[10px] opacity-60">
                          {msg.timestamp}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Bar Area */}
      <footer className="p-4 md:p-6 bg-surface/98 dark:bg-zinc-950/98 backdrop-blur-xl sticky bottom-0 z-20 border-t border-outline-variant/30 dark:border-zinc-800">
        <div className="max-w-3xl mx-auto">
          {/* File Attachment Indicator */}
          {attachedFile && (
            <div className="mb-2 p-2 bg-surface-card dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl flex items-center justify-between text-xs text-primary dark:text-white w-max">
              <div className="flex items-center gap-2">
                <Paperclip className="w-3.5 h-3.5 text-black dark:text-white" />
                <span className="font-medium truncate max-w-xs">{attachedFile}</span>
              </div>
              <button
                onClick={() => setAttachedFile(null)}
                className="p-1 hover:text-rose-500 text-secondary ml-2"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <form onSubmit={handleSend} className="relative group">
            <div className="relative flex items-end gap-2 bg-surface-card dark:bg-zinc-900 rounded-2xl p-2.5 pr-3 pl-4 border border-outline-variant dark:border-zinc-800 shadow-md focus-within:ring-2 focus-within:ring-black dark:focus-within:ring-white transition-all">
              <textarea
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Message My Chat..."
                className="flex-1 py-2.5 bg-transparent border-none focus:outline-none text-xs md:text-sm text-primary dark:text-white placeholder:text-secondary dark:placeholder:text-zinc-500 resize-none max-h-36 scroll-smooth"
              />

              <div className="flex items-center gap-1.5 mb-1">
                {/* File Attachment Trigger */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-secondary dark:text-zinc-400 hover:text-black dark:hover:text-white rounded-xl hover:bg-surface-low dark:hover:bg-zinc-800 transition-colors"
                  title="Attach document or image"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={!inputText.trim() && !attachedFile}
                  className="w-9 h-9 rounded-xl bg-black dark:bg-white text-white dark:text-black flex items-center justify-center shadow-md hover:opacity-90 active:scale-95 disabled:opacity-30 transition-all shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>

          <p className="text-center text-[11px] text-secondary/70 dark:text-zinc-500 mt-2">
            AI can make mistakes. Consider checking important information.
          </p>
        </div>
      </footer>
    </div>
  );
};
