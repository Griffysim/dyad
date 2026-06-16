"use client";

import { useState, useRef, useEffect } from 'react';
import { Send, X, Sparkles, Loader2, Copy, Check, MessageSquare, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { chatWithAI, testAPIKey } from '@/lib/openrouter';
import { AppSettings } from '@/types/inventory';
import { toast } from 'sonner';

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  contextItem?: { name: string; category: string; description: string } | null;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isLoading?: boolean;
}

const QUICK_PROMPTS = [
  "What's the best platform to sell this item?",
  "How should I price this for a quick sale?",
  "Write a compelling description for this item",
  "What keywords should I use in my listing?",
  "How do I take better photos for this category?",
  "What shipping method is best for this item?",
];

export function AIAssistant({ isOpen, onClose, settings, contextItem }: AIAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickPrompts, setShowQuickPrompts] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMsg: ChatMessage = {
        id: 'welcome',
        role: 'assistant',
        content: contextItem 
          ? `Hi! I'm your AI selling assistant. I can see you're working on **${contextItem.name}** (${contextItem.category}). How can I help you sell this item?`
          : "Hi! I'm your AI selling assistant. Ask me anything about pricing, descriptions, platforms, photography tips, or general reselling advice!",
        timestamp: new Date(),
      };
      setMessages([welcomeMsg]);
    } else if (!isOpen) {
      setMessages([]);
      setShowQuickPrompts(true);
    }
  }, [isOpen, contextItem]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;
    if (!settings.openRouterApiKey) {
      toast.error('Please configure your OpenRouter API key in Settings');
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    const loadingMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isLoading: true,
    };

    setMessages(prev => [...prev, userMessage, loadingMessage]);
    setInput('');
    setShowQuickPrompts(false);
    setIsLoading(true);

    try {
      const contextMessages = [
        ...(contextItem ? [{
          role: 'user' as const,
          content: `Context: I'm selling "${contextItem.name}" in category "${contextItem.category}". Description: ${contextItem.description || 'None provided'}`
        }] : []),
        ...messages.filter(m => !m.isLoading).map(m => ({ role: m.role, content: m.content })),
        { role: 'user' as const, content: text },
      ];

      const response = await chatWithAI(contextMessages, settings);
      
      setMessages(prev => prev.map(m => 
        m.id === loadingMessage.id ? { ...m, content: response, isLoading: false } : m
      ));
    } catch (error) {
      console.error('AI chat error:', error);
      setMessages(prev => prev.map(m => 
        m.id === loadingMessage.id ? { 
          ...m, 
          content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}`, 
          isLoading: false 
        } : m
      ));
      toast.error('Failed to get AI response');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className={cn('fixed bottom-0 right-0 z-50 w-full max-w-md sm:max-w-lg md:max-w-xl h-[70vh] max-h-[90vh] flex flex-col bg-white dark:bg-gray-900 shadow-2xl rounded-t-2xl border-t border-gray-200 dark:border-gray-700 transform transition-transform', isOpen ? 'translate-y-0' : 'translate-y-full')}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-base">AI Selling Assistant</h3>
            <p className="text-xs text-white/70">{contextItem ? `Helping with: ${contextItem.name}` : 'General reselling advice'}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/10">
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4 space-y-4 overflow-y-auto">
        {messages.map((message) => (
          <div key={message.id} className={cn('flex gap-3', message.role === 'user' ? 'flex-row-reverse' : '')}>
            <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0', message.role === 'user' ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-orange-100 dark:bg-orange-900/30')}>
              {message.role === 'user' ? (
                <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              ) : (
                <Sparkles className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              )}
            </div>
            <div className={cn('max-w-[80%] flex flex-col gap-1', message.role === 'user' ? 'items-end' : 'items-start')}>
              <div className={cn('px-4 py-2 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap', message.role === 'user' ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-tl-sm')}>
                {message.isLoading ? (
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Thinking...</span>
                  </div>
                ) : (
                  message.content
                )}
              </div>
              {!message.isLoading && message.role === 'assistant' && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => copyToClipboard(message.content)}
                  className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 h-6 px-2 gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span className="hidden sm:inline">Copy</span>
                </Button>
              )}
              <span className="text-xs text-gray-400 px-1">{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </ScrollArea>

      {/* Quick Prompts */}
      {showQuickPrompts && messages.length <= 1 && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Quick questions:</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((prompt, i) => (
              <Button
                key={i}
                variant="outline"
                size="sm"
                className="h-auto px-3 py-2 text-xs text-left w-full sm:w-auto"
                onClick={() => sendMessage(prompt)}
                disabled={isLoading}
              >
                {prompt}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-b-2xl">
        <div className="flex items-end gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => { /* Future: add image */ }}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 h-10 w-10"
            aria-label="Add image"
          >
            <Search className="w-5 h-5" />
          </Button>
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={contextItem ? `Ask about "${contextItem.name}"...` : 'Ask me anything about selling...'}
              className="w-full min-h-[44px] max-h-32 px-4 py-3 pr-12 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={1}
              disabled={isLoading}
            />
          </div>
          <Button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            className="h-10 w-10 bg-orange-500 hover:bg-orange-600 disabled:opacity-50"
            aria-label="Send message"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </Button>
        </div>
        <p className="text-xs text-gray-400 text-center mt-2">Powered by OpenRouter • {settings.openRouterModel}</p>
      </div>
    </div>
  );
}