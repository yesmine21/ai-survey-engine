import { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { personasApi, chatApi, ApiClientError } from '../api';
import { ChatMessage, ChatInput } from '../components/chat';
import { ConfirmDialog, ProviderSelector } from '../components/ui';
import { PersonaAvatar } from '../components/personas';
import { useConversationStorage } from '../hooks';
import type { Persona, ChatMessage as ChatMessageType, Attachment, AttachmentData } from '../types';

interface ChatContext {
  serviceName: string;
  question: string;
  previousResponse: string;
}

// Generate unique ID for messages
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Get initials from name
function getInitials(name: string): string {
  const parts = name.split(' ').filter(p => p.length > 0);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

// Get display name (first part before " - ")
function getDisplayName(name: string): string {
  return name.includes(' - ') ? name.split(' - ')[0] : name;
}

export function ChatPage() {
  const { personaId } = useParams<{ personaId: string }>();
  const location = useLocation();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const contextSentForPersonaRef = useRef<string | null>(null); // Track which persona we sent context for
  const hasScrolledToBottomRef = useRef(false); // Track if we've done initial scroll

  // Extract context from navigation state
  const context = (location.state as { context?: ChatContext })?.context;

  // Callback ref that scrolls immediately when container is mounted
  const setMessagesContainerRef = (element: HTMLDivElement | null) => {
    messagesContainerRef.current = element;
    if (element && !hasScrolledToBottomRef.current) {
      element.scrollTop = element.scrollHeight;
      hasScrolledToBottomRef.current = true;
    }
  };

  // State
  const [persona, setPersona] = useState<Persona | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState('modal');
  const [model, setModel] = useState('sauerkraut');

  const displayName = persona ? getDisplayName(persona.name) : 'Persona';

  // Provider change handler
  const handleProviderChange = (newProvider: string, newModel: string) => {
    setProvider(newProvider);
    setModel(newModel);
  };

  // Use conversation storage hook for persistence (one conversation per persona)
  const {
    messages,
    addMessage,
    clearConversation,
    isLoaded: conversationLoaded,
  } = useConversationStorage(personaId || '', displayName);

  // Reset scroll flag when persona changes
  useEffect(() => {
    hasScrolledToBottomRef.current = false;
  }, [personaId]);

  // Fetch persona on mount
  useEffect(() => {
    async function fetchPersona() {
      if (!personaId) return;

      try {
        setLoading(true);
        setError(null);
        const data = await personasApi.getById(personaId);
        setPersona(data);
      } catch (err) {
        if (err instanceof ApiClientError) {
          setError(err.detail || 'Failed to load persona');
        } else {
          setError('Failed to load persona');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchPersona();
  }, [personaId]);

  // Smooth scroll to bottom when new messages arrive
  useEffect(() => {
    if (hasScrolledToBottomRef.current) {
      // Only smooth scroll after initial load
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Auto-send context message when opening from feedback
  useEffect(() => {
    async function sendContextMessage() {
      // Create unique key for this context send (personaId + service name)
      const contextKey = context ? `${personaId}-${context.serviceName}` : null;

      console.log('Context check:', {
        hasContext: !!context,
        conversationLoaded,
        messageCount: messages.length,
        contextSentForPersona: contextSentForPersonaRef.current,
        currentKey: contextKey,
        sending,
        personaId
      });

      // Send context if:
      // 1. We have context from navigation
      // 2. Conversation is loaded
      // 3. We haven't sent this exact context yet
      // 4. Not currently sending
      if (
        context &&
        contextKey &&
        conversationLoaded &&
        contextSentForPersonaRef.current !== contextKey &&
        !sending &&
        personaId
      ) {
        console.log('Sending context message:', context);
        contextSentForPersonaRef.current = contextKey;

        // Build context message (from worker to persona perspective)
        const contextMessage = `You previously gave feedback on the "${context.serviceName}" service.\n\nThe question was: "${context.question}"\n\nYour response was: "${context.previousResponse}"\n\nI'd like to continue the discussion about this with you.`;

        // Add user message
        const userMessage: ChatMessageType = {
          id: generateId(),
          sender: 'user',
          content: contextMessage,
          timestamp: new Date(),
        };
        addMessage(userMessage);

        // Send to API
        try {
          setSending(true);

          const response = await chatApi.sendMessage({
            persona_id: personaId,
            question: contextMessage,
            service_context: '',
            provider: provider as any,
            model: model,
          });

          // Add persona response
          const personaMessage: ChatMessageType = {
            id: generateId(),
            sender: 'persona',
            content: response.response,
            timestamp: new Date(),
          };
          addMessage(personaMessage);
        } catch (err) {
          console.error('Error sending context message:', err);
          // Add error message
          const errorMessage: ChatMessageType = {
            id: generateId(),
            sender: 'persona',
            content: err instanceof ApiClientError
              ? `Error: ${err.detail || err.message}`
              : 'Sorry, I encountered an error. Please try again.',
            timestamp: new Date(),
          };
          addMessage(errorMessage);
        } finally {
          setSending(false);
        }
      }
    }

    sendContextMessage();
  }, [context, conversationLoaded, sending, personaId, addMessage, provider, model]);

  // Send message handler (Phase 10: supports attachments)
  const handleSendMessage = async (content: string, attachments?: Attachment[]) => {
    if (!personaId) return;

    // Add user message with attachments
    const userMessage: ChatMessageType = {
      id: generateId(),
      sender: 'user',
      content,
      timestamp: new Date(),
      attachments,
    };
    addMessage(userMessage);

    // Build conversation history from existing messages (last 10 for context)
    const recentMessages = messages.slice(-10);
    const conversationHistory = recentMessages.map((msg) => ({
      role: msg.sender === 'user' ? 'user' as const : 'assistant' as const,
      content: msg.content,
    }));

    // Send to API
    try {
      setSending(true);

      // Use multimodal endpoint if attachments are present
      if (attachments && attachments.length > 0) {
        // Convert attachments to AttachmentData format
        const attachmentData: AttachmentData[] = attachments.map((att) => ({
          attachment_id: att.id,
          type: att.type as 'image' | 'document',
          filename: att.filename,
          data: att.type === 'image'
            ? att.preview_url?.replace(/^data:image\/\w+;base64,/, '') || ''
            : att.extracted_text || '',
          metadata: att.metadata,
        }));

        const response = await chatApi.sendMultimodal({
          persona_id: personaId,
          message: content,
          conversation_history: conversationHistory,
          attachments: attachmentData,
          provider: provider as any,
          model: model,
          enable_tts: false,
        });

        // Add persona response with context info
        const personaMessage: ChatMessageType = {
          id: generateId(),
          sender: 'persona',
          content: response.response,
          timestamp: new Date(),
          audioUrl: response.audio_url,
        };
        addMessage(personaMessage);
      } else {
        // Regular text-only chat
        const response = await chatApi.sendMessage({
          persona_id: personaId,
          question: content,
          service_context: '', // No required context - user includes context in their message
          conversation_history: conversationHistory.length > 0 ? conversationHistory : undefined,
          provider: provider as any,
          model: model,
        });

        // Add persona response
        const personaMessage: ChatMessageType = {
          id: generateId(),
          sender: 'persona',
          content: response.response,
          timestamp: new Date(),
        };
        addMessage(personaMessage);
      }
    } catch (err) {
      // Add error message
      const errorMessage: ChatMessageType = {
        id: generateId(),
        sender: 'persona',
        content: err instanceof ApiClientError
          ? `Error: ${err.detail || err.message}`
          : 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      addMessage(errorMessage);
    } finally {
      setSending(false);
    }
  };

  // Handle TTS audio generation (Phase 10: cache audio URLs)
  const handleAudioGenerated = (messageId: string, audioUrl: string) => {
    // Update the message with the cached audio URL
    const updatedMessages = messages.map((msg) =>
      msg.id === messageId ? { ...msg, audioUrl } : msg
    );
    // Note: useConversationStorage hook should handle this automatically
    // This callback is mainly for future LRU cache implementation
  };

  // Clear conversation handler
  const handleClearClick = () => {
    setShowClearConfirm(true);
  };

  const handleClearConfirm = () => {
    clearConversation();
    setShowClearConfirm(false);
  };

  // Loading state - wait for both persona and conversation to load
  if (loading || !persona || !conversationLoaded) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500">
          <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4">
        <div className="text-red-500">
          <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-gray-600">{error}</p>
        <Link to="/messenger" className="btn btn-primary">
          Back to Messenger
        </Link>
      </div>
    );
  }

  const initials = persona ? getInitials(displayName) : 'AI';

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col gap-3 mb-4">
        <div className="flex items-center gap-4">
          <Link to="/messenger" className="text-gray-500 hover:text-gray-700">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>

          {persona && (
            <div className="flex items-center gap-3">
              <PersonaAvatar
                personaId={persona.id}
                personaName={displayName}
                size="md"
                ageRange={persona.demographics.age_range || undefined}
                occupation={persona.demographics.occupation || undefined}
                techSavviness={persona.technology.tech_savviness || undefined}
                traits={persona.personality.traits || undefined}
              />
              <div>
                <h1 className="text-lg font-semibold text-gray-900">{displayName}</h1>
                <p className="text-sm text-gray-500">
                  {persona.demographics.occupation || 'AI Persona'}
                </p>
              </div>
            </div>
          )}

          {/* Persona traits badges and clear button */}
          {persona && (
            <div className="ml-auto flex items-center gap-2">
              {persona.technology.tech_savviness && (
                <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700 hidden sm:inline">
                  {persona.technology.tech_savviness}
                </span>
              )}
              {persona.personality.communication_style && (
                <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700 hidden sm:inline">
                  {persona.personality.communication_style}
                </span>
              )}
              <Link
                to={`/personas/${personaId}`}
                className="px-3 py-1 text-xs text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="View profile"
              >
                Profile
              </Link>
              {messages.length > 0 && (
                <button
                  onClick={handleClearClick}
                  className="px-3 py-1 text-xs text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Clear conversation"
                >
                  Clear
                </button>
              )}
            </div>
          )}
        </div>

        {/* Provider Selector */}
        <ProviderSelector
          provider={provider}
          model={model}
          onProviderChange={handleProviderChange}
          disabled={sending}
        />
      </div>

      {/* Chat Container */}
      <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col min-h-0">
        {/* Messages Area */}
        <div ref={setMessagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <svg className="w-12 h-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-sm font-medium">Start a conversation with {displayName}</p>
              <p className="text-xs mt-1 text-center max-w-xs">
                Ask questions, get feedback on services, or discuss any topic
              </p>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  personaName={displayName}
                  personaInitials={initials}
                  personaId={persona?.id}
                  ageRange={persona?.demographics.age_range || undefined}
                  occupation={persona?.demographics.occupation || undefined}
                  techSavviness={persona?.technology.tech_savviness || undefined}
                  traits={persona?.personality.traits || undefined}
                  onAudioGenerated={handleAudioGenerated}
                />
              ))}
              {sending && (
                <div className="flex gap-3">
                  {persona && (
                    <PersonaAvatar
                      personaId={persona.id}
                      personaName={displayName}
                      size="sm"
                      ageRange={persona.demographics.age_range || undefined}
                      occupation={persona.demographics.occupation || undefined}
                      techSavviness={persona.technology.tech_savviness || undefined}
                      traits={persona.personality.traits || undefined}
                    />
                  )}
                  <div className="flex flex-col items-start">
                    <span className="text-xs text-gray-500 mb-1 px-1">{displayName}</span>
                    <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 p-4">
          <ChatInput
            onSend={handleSendMessage}
            disabled={sending}
            placeholder={`Message ${displayName}...`}
          />
        </div>
      </div>

      {/* Clear Conversation Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showClearConfirm}
        title="Clear Conversation"
        message="Are you sure you want to clear this conversation? All messages will be permanently deleted."
        confirmLabel="Clear"
        cancelLabel="Cancel"
        variant="warning"
        onConfirm={handleClearConfirm}
        onCancel={() => setShowClearConfirm(false)}
      />
    </div>
  );
}
