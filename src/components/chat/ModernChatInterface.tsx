'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useChat } from '@/hooks/useChatActions';
import { 
  Send, 
  Bot, 
  User, 
  Loader2, 
  MessageCircle, 
  Lightbulb,
  Trash2,
  Copy,
  MoreVertical
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { type ChatMessage } from '@/app/actions/chat';

interface ModernChatInterfaceProps {
  className?: string;
  currentQuestionId?: string;
  showContextualHelp?: boolean;
}

export function ModernChatInterface({ 
  className, 
  currentQuestionId,
  showContextualHelp = true 
}: ModernChatInterfaceProps) {
  const [inputMessage, setInputMessage] = useState('');
  const [isMultiline, setIsMultiline] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
    getContextualHelp,
  } = useChat();

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const message = inputMessage.trim();
    setInputMessage('');
    
    // Pass currentQuestionId to get automatic context
    await sendMessage(message, currentQuestionId);
    
    if (isMultiline && textareaRef.current) {
      textareaRef.current.focus();
    } else if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleContextualHelp = async () => {
    if (isLoading || !currentQuestionId) return;
    
    console.log('🤖 Requesting contextual help for question:', currentQuestionId);
    await getContextualHelp(currentQuestionId);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    } else if (e.key === 'Enter' && e.shiftKey) {
      setIsMultiline(true);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={cn("flex flex-col bg-background border rounded-lg", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Bot className="h-6 w-6 text-primary" />
            <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-green-500 rounded-full border-2 border-background"></div>
          </div>
          <div>
            <h3 className="font-semibold text-lg">AI Learning Assistant</h3>
            <p className="text-xs text-muted-foreground">
              {currentQuestionId ? 'Context-aware • Ready to help' : 'Online • Ready to help'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {showContextualHelp && currentQuestionId && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleContextualHelp}
                    disabled={isLoading}
                    className="hover:bg-primary/10 transition-colors"
                  >
                    <Lightbulb className="h-4 w-4 mr-2" />
                    {/* <span className="hidden sm:inline">Question Help</span> */}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Get AI guidance for the current question</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearMessages}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Clear conversation</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {error && (
        <div className="mx-4 mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 bg-destructive rounded-full"></div>
            <p className="text-sm text-destructive">{error}</p>
          </div>
        </div>
      )}

      <ScrollArea className="flex-1 h-[400px]" ref={scrollAreaRef}>
        <div className="p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <div className="bg-muted/30 rounded-full p-6 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <MessageCircle className="h-8 w-8 text-muted-foreground" />
              </div>
              <h4 className="font-medium mb-2">Start a conversation</h4>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                {currentQuestionId 
                  ? "Ask me anything about this question, request explanations, or get study tips!"
                  : "Ask me anything about quiz topics, request explanations, or get study tips!"
                }
              </p>
              {showContextualHelp && currentQuestionId && (
                <div className="mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleContextualHelp}
                    disabled={isLoading}
                    className="hover:bg-primary/10 transition-colors"
                  >
                    <Lightbulb className="h-4 w-4 mr-2" />
                    Get help with current question
                  </Button>
                </div>
              )}
            </div>
          ) : (
            messages.map((message: ChatMessage, index) => (
              <div
                key={`${message.id}_${index}`} // Combine ID with index for extra safety
                className={cn(
                  "flex gap-3 group",
                  message.role === 'user' ? "flex-row-reverse" : ""
                )}
              >
                <Avatar className="h-8 w-8 flex-shrink-0">
                  <AvatarFallback className={cn(
                    "text-xs font-medium",
                    message.role === 'user' 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted"
                  )}>
                    {message.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </AvatarFallback>
                </Avatar>
                
                <div className={cn(
                  "flex flex-col space-y-1 max-w-[75%]",
                  message.role === 'user' ? "items-end" : "items-start"
                )}>
                  <div
                    className={cn(
                      "rounded-2xl px-4 py-2 relative group",
                      message.role === 'user'
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-muted rounded-bl-md"
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">
                      {message.content}
                    </p>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "absolute -top-2 -right-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity",
                        message.role === 'user' ? "text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/20" : "text-muted-foreground hover:text-foreground"
                      )}
                      onClick={() => copyToClipboard(message.content)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-muted-foreground">
                      {formatTime(message.timestamp)}
                    </span>
                    {message.context && (
                      <Badge variant="secondary" className="text-xs">
                        {message.context.includes('Contextual help') ? 'AI Help' : 'Context'}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
          
          {isLoading && (
            <div className="flex gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-muted">
                  <Bot className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3 flex items-center space-x-1">
                <div className="flex space-x-1">
                  <div className="h-2 w-2 bg-muted-foreground/60 rounded-full animate-bounce"></div>
                  <div className="h-2 w-2 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="h-2 w-2 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <span className="text-xs text-muted-foreground ml-2">AI is thinking...</span>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <Separator />

      <div className="p-4">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <div className="flex-1 relative">
            {isMultiline ? (
              <Textarea
                ref={textareaRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Type your message... (Shift+Enter for new line)"
                disabled={isLoading}
                className="min-h-[40px] max-h-[120px] resize-none"
                rows={Math.min(Math.max(inputMessage.split('\n').length, 1), 4)}
              />
            ) : (
              <Input
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => {
                  setInputMessage(e.target.value);
                  if (e.target.value.includes('\n')) {
                    setIsMultiline(true);
                  }
                }}
                onKeyDown={handleKeyPress}
                placeholder={currentQuestionId ? "Ask about this question..." : "Type your message..."}
                disabled={isLoading}
                className="pr-20"
              />
            )}
            
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => setIsMultiline(!isMultiline)}
              >
                <MoreVertical className="h-3 w-3" />
              </Button>
            </div>
          </div>
          
          <Button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            size="icon"
            className="flex-shrink-0"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>
        
        <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
          <span>Press Enter to send, Shift+Enter for new line</span>
          <div className="flex items-center space-x-2">
            {currentQuestionId && (
              <Badge variant="outline" className="text-xs">
                Context Active
              </Badge>
            )}
            <span>{inputMessage.length}/2000</span>
          </div>
        </div>
      </div>
    </div>
  );
}
