// Chat-related types
// Chat hook return type
export interface ChatState {
  messages: ChatMessage[];
  isTyping: boolean;
  connectionStatus: ConnectionStatus;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
  retryMessage: (messageId: string) => void;
  reconnect: () => void;
}
export type MessageStatus = "sending" | "sent" | "delivered" | "error";

export interface ChatMessage {
  id: string;
  content: string;
  sender: "user" | "ai";
  timestamp: string;
  status: MessageStatus;
  contextUsed?: boolean;
}

export interface WebSocketMessage {
  type:
    | "user_message"
    | "ai_response"
    | "error"
    | "typing"
    | "connection_status";
  content: string;
  timestamp?: string;
  contextUsed?: boolean;
  reconnect: () => void;
  clearHistory: () => void;
}
export type ConnectionStatus =
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";
