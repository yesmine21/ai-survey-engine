import { useState, useEffect, useCallback } from 'react';
import type { ChatMessage } from '../types';

/**
 * Stored conversation - ONE per persona (like WhatsApp)
 */
export interface StoredConversation {
  personaId: string;
  personaName: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'chat-conversations';
const MAX_CONVERSATIONS = 50;

/**
 * Get all conversations from localStorage
 */
function getStoredConversations(): StoredConversation[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

/**
 * Save conversations to localStorage
 */
function saveConversations(conversations: StoredConversation[]): void {
  // Keep only the most recent conversations
  const trimmed = conversations.slice(0, MAX_CONVERSATIONS);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
}

/**
 * Hook for managing a conversation with a specific persona
 * One conversation per persona - like WhatsApp/Messenger
 */
export function useConversationStorage(personaId: string, personaName: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load conversation on mount
  useEffect(() => {
    if (!personaId) {
      setIsLoaded(true);
      return;
    }

    const stored = getStoredConversations();
    const existing = stored.find((c) => c.personaId === personaId);

    if (existing) {
      // Restore messages with Date objects
      setMessages(
        existing.messages.map((m) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        }))
      );
    } else {
      setMessages([]);
    }

    setIsLoaded(true);
  }, [personaId]);

  // Save conversation to storage
  const saveToStorage = useCallback(
    (newMessages: ChatMessage[]) => {
      if (!personaId) return;

      const stored = getStoredConversations();
      const existingIndex = stored.findIndex((c) => c.personaId === personaId);

      const conversation: StoredConversation = {
        personaId,
        personaName,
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
        // Update existing - move to front (most recent)
        stored.splice(existingIndex, 1);
        stored.unshift(conversation);
      } else {
        // Add new at front
        stored.unshift(conversation);
      }

      saveConversations(stored);
    },
    [personaId, personaName]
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
    if (!personaId) return;

    const stored = getStoredConversations();
    const filtered = stored.filter((c) => c.personaId !== personaId);
    saveConversations(filtered);

    setMessages([]);
  }, [personaId]);

  return {
    messages,
    addMessage,
    clearConversation,
    isLoaded,
  };
}

/**
 * Get all conversations for Messenger page (sorted by most recent)
 */
export function getAllConversations(): StoredConversation[] {
  return getStoredConversations().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

/**
 * Delete a specific conversation
 */
export function deleteConversation(personaId: string): void {
  const stored = getStoredConversations();
  const filtered = stored.filter((c) => c.personaId !== personaId);
  saveConversations(filtered);
}

/**
 * Get conversation by persona ID
 */
export function getConversationByPersonaId(personaId: string): StoredConversation | null {
  const stored = getStoredConversations();
  return stored.find((c) => c.personaId === personaId) || null;
}
