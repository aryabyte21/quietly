'use client';

import { ModernChatInterface } from "@/components/chat/ModernChatInterface";

export default function ChatPage() {
  return (
    <div className="container mx-auto px-4 py-8 h-screen flex flex-col">
      <div className="text-center mb-6 flex-shrink-0">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">AI Chat Assistant</h1>
        <p className="text-lg text-muted-foreground">
          Get instant help and explanations from our AI-powered learning assistant
        </p>
      </div>

      <div className="flex-1 min-h-0 max-w-4xl mx-auto w-full">
        <ModernChatInterface 
          className="h-full"
          showContextualHelp={false}
        />
      </div>
    </div>
  );
}