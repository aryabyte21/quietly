'use server';

import { randomUUID } from 'crypto';

export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  context?: string;
}

export interface ChatResponse {
  success: boolean;
  message?: ChatMessage;
  error?: string;
}

// Generate unique ID using crypto.randomUUID()
function generateUniqueId(): string {
  try {
    return randomUUID();
  } catch {
    // Fallback for environments without crypto.randomUUID
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Server action for sending chat messages
export async function sendChatMessage(
  message: string,
  context?: string
): Promise<ChatResponse> {
  try {
    // Prepare the message with context if available
    const messageWithContext = context 
      ? `${message}\n\n---\nCurrent Question Context:\n${context}`
      : message;

    console.log('📤 Sending chat message with context:', !!context);
    
    // Call our FastAPI backend
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content: messageWithContext,
        session_id: `chat_${Date.now()}`,
        history: context ? [{ role: 'system', content: `Question Context: ${context}` }] : [],
      }),
    });

    if (!response.ok) {
      console.error(`HTTP error! status: ${response.status}`);
      throw new Error(`Failed to send message: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('📥 Received chat response:', data);

    const chatMessage: ChatMessage = {
      id: generateUniqueId(),
      content: data.response || data.message || 'No response received',
      role: 'assistant',
      timestamp: new Date(),
      context: context ? 'Context-aware response' : undefined,
    };

    return {
      success: true,
      message: chatMessage,
    };
  } catch (error) {
    console.error('❌ Error sending chat message:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send message',
    };
  }
}

// New function for contextual help
export async function getContextualHelp(questionId: string): Promise<string> {
  if (!questionId) {
    return 'No question context available';
  }
  
  try {
    console.log('🔍 Getting contextual help for question:', questionId);
    
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/chat/contextual-help`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question_id: questionId }),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Received contextual help:', data);
    return data.response;
  } catch (error) {
    console.error('❌ Error getting contextual help:', error);
    return 'I\'m having trouble accessing the question context right now. Feel free to ask me about the topic in general!';
  }
}

// Enhanced context function that gets full question details
export async function getChatContext(questionId?: string): Promise<string> {
  if (!questionId) return '';
  
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/questions/${questionId}`,
      {
        next: { revalidate: 3600 }, // Cache for 1 hour
      }
    );

    if (!response.ok) {
      return '';
    }

    const question = await response.json();
    
    const context = `
Current Question Context:
- Topic: ${question.topic || 'General'}
- Subtopic: ${question.subtopic || 'N/A'}
- Difficulty: ${question.difficulty || 'Medium'}
- Question: ${question.question}
- Type: Multiple choice with ${question.choices?.length || 0} options
- Keywords: ${question.keywords?.join(', ') || 'N/A'}
- Formula/Concept: ${question.formula_used || 'N/A'}
`;
    
    return context;
  } catch (error) {
    console.error('Error getting chat context:', error);
    return '';
  }
}
