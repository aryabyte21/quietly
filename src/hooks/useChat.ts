'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { ChatMessage, ChatState, ConnectionStatus, WebSocketMessage } from '@/lib/types';

export function useChat(): ChatState {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [error, setError] = useState<string | null>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const clientIdRef = useRef<string>(`client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  const connectWebSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';
      const fullUrl = `${wsUrl}/ws/chat/${clientIdRef.current}`;
      
      wsRef.current = new WebSocket(fullUrl);
      setConnectionStatus('connecting');

      wsRef.current.onopen = () => {
        console.log('WebSocket connected');
        setConnectionStatus('connected');
        setError(null);        
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = null;
        }
      };

      wsRef.current.onmessage = (event) => {
        try {
          const data: WebSocketMessage = JSON.parse(event.data);
          
          switch (data.type) {
            case 'ai_response':
              setIsTyping(false);
              const aiMessage: ChatMessage = {
                id: `ai_${Date.now()}`,
                content: data.content,
                sender: 'ai',
                timestamp: new Date().toISOString(),
                status: 'delivered',
                contextUsed: false
              };
              setMessages(prev => prev.map(msg => 
                msg.status === 'sending' ? { ...msg, status: 'delivered' as const } : msg
              ).concat(aiMessage));
              break;
              
            case 'error':
              setIsTyping(false);
              setError(data.content);
              setMessages(prev => prev.map(msg => 
                msg.status === 'sending' ? { ...msg, status: 'error' as const } : msg
              ));
              break;
              
            case 'typing':
              setIsTyping(true);
              break;
              
            default:
              console.log('Unknown message type:', data.type);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      wsRef.current.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason);
        setConnectionStatus('disconnected');
        setIsTyping(false);
        if (event.code !== 1000) {
          reconnectTimeoutRef.current = setTimeout(connectWebSocket, 3000);
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionStatus('error');
        setError('Connection error. Trying to reconnect...');
      };

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setConnectionStatus('error');
      setError('Failed to connect to chat service');
    }
  }, []);

  const sendMessage = useCallback(async (content: string): Promise<void> => {
    if (!content.trim()) return;

    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      content: content.trim(),
      sender: 'user',
      timestamp: new Date().toISOString(),
      status: 'sending'
    };

    setMessages(prev => [...prev, userMessage]);
    setError(null);

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      try {
        const wsMessage: WebSocketMessage = {
          type: 'user_message',
          content: content.trim(),
          reconnect: () => {},
          clearHistory: () => {}
        };
        
        wsRef.current.send(JSON.stringify(wsMessage));
        setIsTyping(true);
                setMessages(prev => prev.map(msg => 
          msg.id === userMessage.id ? { ...msg, status: 'sent' as const } : msg
        ));
        return;
      } catch (error) {
        console.error('WebSocket send error:', error);
      }
    }

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: content.trim(),
          session_id: clientIdRef.current,
          history: messages.slice(-5).map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.content
          }))
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      setMessages(prev => prev.map(msg => 
        msg.id === userMessage.id ? { ...msg, status: 'delivered' as const } : msg
      ));
      const aiMessage: ChatMessage = {
        id: `ai_${Date.now()}`,
        content: data.response,
        sender: 'ai',
        timestamp: new Date().toISOString(),
        status: 'delivered',
        contextUsed: data.context_used || false
      };

      setMessages(prev => [...prev, aiMessage]);

    } catch (error) {
      console.error('Chat API error:', error);
      setError('Failed to send message. Please try again.');
      
      setMessages(prev => prev.map(msg => 
        msg.id === userMessage.id ? { ...msg, status: 'error' as const } : msg
      ));
    }
  }, [messages]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  const retryMessage = useCallback((messageId: string) => {
    const message = messages.find(msg => msg.id === messageId);
    if (message && message.sender === 'user') {
      setMessages(prev => prev.filter(msg => msg.id !== messageId));
      sendMessage(message.content);
    }
  }, [messages, sendMessage]);

  // Initialize WebSocket connection
  useEffect(() => {
    connectWebSocket();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close(1000, 'Component unmounted');
      }
    };
  }, [connectWebSocket]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close(1000, 'Component unmounted');
      }
    };
  }, []);

  return {
    messages,
    isTyping,
    connectionStatus,
    error,
    sendMessage,
    clearMessages,
    retryMessage,
    reconnect: connectWebSocket
  };
}
