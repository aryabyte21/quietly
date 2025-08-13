'use client';

import { useState, useCallback, useTransition, useRef } from 'react';
import { 
  sendChatMessage, 
  getChatContext, 
  getContextualHelp as getContextualHelpAction, 
  type ChatMessage 
} from '@/app/actions/chat';

export interface UseChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (message: string, questionId?: string) => Promise<void>;
  clearMessages: () => void;
  getContextualHelp: (questionId?: string) => Promise<void>; 
}

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const messageIdCounter = useRef(0);
  const generateMessageId = () => {
    messageIdCounter.current += 1;
    return `msg_${Date.now()}_${messageIdCounter.current}`;
  };

  const sendMessage = useCallback(async (content: string, questionId?: string) => {
    if (!content.trim()) return;

    const userMessage: ChatMessage = {
      id: generateMessageId(),
      content: content.trim(),
      role: 'user',
      timestamp: new Date(),
      context: questionId ? `Question ID: ${questionId}` : undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    setError(null);

    startTransition(async () => {
      try {
        const context = questionId ? await getChatContext(questionId) : undefined;
                const result = await sendChatMessage(content.trim(), context);
        
        if (result.success && result.message) {
          const responseMessage: ChatMessage = {
            ...result.message,
            id: generateMessageId(), 
          };
          setMessages(prev => [...prev, responseMessage]);
        } else {
          setError(result.error || 'Failed to send message');
        }
      } catch (err) {
        setError('Failed to send message. Please try again.');
        console.error('Chat error:', err);
      }
    });
  }, []);

  const getContextualHelp = useCallback(async (questionId?: string) => {
    if (!questionId) {
      setError('No question available for contextual help');
      return;
    }

    startTransition(async () => {
      try {
        setError(null);
        
        // Add user message indicating they requested help
        const userMessage: ChatMessage = {
          id: generateMessageId(),
          role: 'user',
          content: '💡 Can you help me understand this current question better?',
          timestamp: new Date(),
          context: `Contextual help request for question ${questionId}`
        };
        
        setMessages(prev => [...prev, userMessage]);

        const helpResponse = await getContextualHelpAction(questionId);        
        const aiMessage: ChatMessage = {
          id: generateMessageId(),
          role: 'assistant',
          content: helpResponse,
          timestamp: new Date(),
          context: `Contextual help for question ${questionId}`
        };
        
        setMessages(prev => [...prev, aiMessage]);
        
      } catch (err) {
        setError('Failed to get contextual help');
        console.error('Contextual help error:', err);        
        const fallbackMessage: ChatMessage = {
          id: generateMessageId(),
          role: 'assistant',
          content: "I'm having trouble accessing the specific question context, but I'm here to help! Feel free to ask me about the topic or any concepts you're unsure about.",
          timestamp: new Date()
        };
        
        setMessages(prev => [...prev, fallbackMessage]);
      }
    });
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
    messageIdCounter.current = 0; 
  }, []);

  return {
    messages,
    isLoading: isPending,
    error,
    sendMessage,
    clearMessages,
    getContextualHelp,
  };
}
