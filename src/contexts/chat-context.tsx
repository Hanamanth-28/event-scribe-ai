
import { createContext, useState, useContext, ReactNode } from "react";
import { Message } from "@/types";
import { useAuth } from "./auth-context";
import { useEvents } from "./event-context";
import { chatService } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from "uuid";

interface ChatContextType {
  messages: Message[];
  sendMessage: (content: string) => Promise<void>;
  loading: boolean;
  error: string | null;
  clearChat: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      content: "Hello! I'm your AI event planning assistant. How can I help you today?",
      sender: "ai",
      timestamp: new Date(),
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { isAuthenticated, getToken } = useAuth();
  const { createEvent } = useEvents();
  const { toast } = useToast();

  const sendMessage = async (content: string) => {
    if (!content.trim()) return;
    
    // Add user message
    const userMessage: Message = {
      id: uuidv4(),
      content,
      sender: "user",
      timestamp: new Date(),
    };
    
    setMessages(prevMessages => [...prevMessages, userMessage]);
    setLoading(true);
    setError(null);
    
    // If not authenticated, handle message locally
    if (!isAuthenticated) {
      setLoading(false);
      setMessages(prevMessages => [
        ...prevMessages,
        {
          id: uuidv4(),
          content: "Please log in to use the AI assistant features.",
          sender: "ai",
          timestamp: new Date(),
        },
      ]);
      return;
    }
    
    // Get token and validate
    const token = getToken();
    if (!token) {
      setError("Authentication token not found");
      setLoading(false);
      
      setMessages(prevMessages => [
        ...prevMessages,
        {
          id: uuidv4(),
          content: "Authentication error. Please try logging in again.",
          sender: "ai",
          timestamp: new Date(),
        },
      ]);
      return;
    }
    
    // Send to API
    try {
      // TODO: Replace with actual API call when backend is ready
      // const response = await chatService.sendMessage(token, content);
      
      // For demo purposes, simulate AI response
      setTimeout(() => {
        const aiResponse = generateDemoResponse(content);
        
        setMessages(prevMessages => [
          ...prevMessages,
          {
            id: uuidv4(),
            content: aiResponse,
            sender: "ai",
            timestamp: new Date(),
          },
        ]);
        setLoading(false);
      }, 1000);
    } catch (err) {
      setError("Failed to get response from assistant");
      setLoading(false);
      
      toast({
        title: "Error",
        description: "Failed to communicate with the AI assistant.",
        variant: "destructive",
      });
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome",
        content: "Hello! I'm your AI event planning assistant. How can I help you today?",
        sender: "ai",
        timestamp: new Date(),
      },
    ]);
  };
  
  // Demo response generator (remove when backend is ready)
  const generateDemoResponse = (message: string): string => {
    const lowercaseMsg = message.toLowerCase();
    
    if (lowercaseMsg.includes("create event") || lowercaseMsg.includes("schedule") || lowercaseMsg.includes("plan")) {
      return "I'd be happy to help you create an event! Could you provide details such as the event title, date, time, and location?";
    }
    
    if (lowercaseMsg.includes("hello") || lowercaseMsg.includes("hi")) {
      return "Hello! How can I assist with your event planning today?";
    }
    
    if (lowercaseMsg.includes("thank")) {
      return "You're welcome! Is there anything else you'd like help with?";
    }
    
    return "I'm here to help you plan events. You can ask me to create an event, manage your schedule, or provide planning suggestions. What would you like to do?";
  };

  return (
    <ChatContext.Provider
      value={{
        messages,
        sendMessage,
        loading,
        error,
        clearChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
