import { useState, useEffect, useCallback } from 'react';
import type { ChatMessage } from '../types';

export interface StoredConversation {
  id: string;
  personaId: string;
  personaName: string;
  serviceContext: string;
  serviceName?: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'chat-conversations';
const MAX_CONVERSATIONS = 50;

function generateConversationId(): string {
  return `conv_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function getStoredConversations(): StoredConversation[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveConversations(conversations: StoredConversation[]): void {
  const trimmed = conversations.slice(0, MAX_CONVERSATIONS);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
}

export function useConversationStorage(
  personaId: string,
  personaName: string,
  serviceContext: string,
  serviceName?: string
) {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Find or create conversation on mount
  useEffect(() => {
    if (!personaId || !serviceContext) {
      setIsLoaded(true);
      return;
    }

    const stored = getStoredConversations();

    // Find existing conversation with same persona and context
    const existing = stored.find(
      (c) => c.personaId === personaId && c.serviceContext === serviceContext
    );

    if (existing) {
      setConversationId(existing.id);
      // Restore messages with Date objects
      setMessages(
        existing.messages.map((m) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        }))
      );
    } else {
      // Create new conversation ID (will be saved when first message is added)
      setConversationId(generateConversationId());
      setMessages([]);
    }

    setIsLoaded(true);
  }, [personaId, serviceContext]);

  // Save conversation to storage
  const saveToStorage = useCallback(
    (newMessages: ChatMessage[]) => {
      if (!conversationId || !personaId || !serviceContext) return;

      const stored = getStoredConversations();
      const existingIndex = stored.findIndex((c) => c.id === conversationId);

      const conversation: StoredConversation = {
        id: conversationId,
        personaId,
        personaName,
        serviceContext,
        serviceName,
        messages: newMessages.map((m) => ({
          ...m,
          timestamp: m.timestamp instanceof Date ? m.timestamp : new Date(m.timestamp),
        })),
        createdAt:
          existingIndex >= 0
            ? stored[existingIndex].createdAt
            : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (existingIndex >= 0) {
        stored[existingIndex] = conversation;
      } else {
        stored.unshift(conversation);
      }

      saveConversations(stored);
    },
    [conversationId, personaId, personaName, serviceContext, serviceName]
  );

  // Add a message and persist
  const addMessage = useCallback(
    (message: ChatMessage) => {
      setMessages((prev) => {
        const newMessages = [...prev, message];
        saveToStorage(newMessages);
        return newMessages;
      });
    },
    [saveToStorage]
  );

  // Clear current conversation
  const clearConversation = useCallback(() => {
    if (!conversationId) return;

    const stored = getStoredConversations();
    const filtered = stored.filter((c) => c.id !== conversationId);
    saveConversations(filtered);

    // Reset to new conversation
    setConversationId(generateConversationId());
    setMessages([]);
  }, [conversationId]);

  return {
    conversationId,
    messages,
    addMessage,
    clearConversation,
    isLoaded,
  };
}

// Get all conversations for Messenger page
export function getAllConversations(): StoredConversation[] {
  return getStoredConversations().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

// Delete a specific conversation
export function deleteConversation(conversationId: string): void {
  const stored = getStoredConversations();
  const filtered = stored.filter((c) => c.id !== conversationId);
  saveConversations(filtered);
}

// Get conversation by ID
export function getConversationById(conversationId: string): StoredConversation | null {
  const stored = getStoredConversations();
  return stored.find((c) => c.id === conversationId) || null;
}
