import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { personasApi, chatApi, ApiClientError } from '../api';
import { ChatMessage, ChatInput, ServiceContextBanner, ServiceContextModal } from '../components/chat';
import { useConversationStorage } from '../hooks';
import type { Persona, ChatMessage as ChatMessageType } from '../types';

interface LocationState {
  serviceContext?: string;
  serviceName?: string;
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
  const navigate = useNavigate();
  const location = useLocation();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get service context from navigation state (if coming from ServiceDetailPage)
  const locationState = location.state as LocationState | null;
  const initialContext = locationState?.serviceContext || '';
  const initialServiceName = locationState?.serviceName || '';

  // State
  const [persona, setPersona] = useState<Persona | null>(null);
  const [serviceContext, setServiceContext] = useState(initialContext);
  const [serviceName] = useState(initialServiceName);
  const [isContextModalOpen, setIsContextModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const displayName = persona ? getDisplayName(persona.name) : 'Persona';

  // Use conversation storage hook for persistence
  const {
    messages,
    addMessage,
    clearConversation,
    isLoaded: conversationLoaded,
  } = useConversationStorage(
    personaId || '',
    displayName,
    serviceContext,
    serviceName
  );

  // Fetch persona on mount
  useEffect(() => {
    async function fetchPersona() {
      if (!personaId) return;

      try {
        setLoading(true);
        setError(null);
        const data = await personasApi.getById(personaId);
        setPersona(data);

        // Show context modal only if no context was passed from navigation
        if (!initialContext) {
          setIsContextModalOpen(true);
        }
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
  }, [personaId, initialContext]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send message handler
  const handleSendMessage = async (content: string) => {
    if (!personaId || !serviceContext.trim()) {
      setIsContextModalOpen(true);
      return;
    }

    // Add user message
    const userMessage: ChatMessageType = {
      id: generateId(),
      sender: 'user',
      content,
      timestamp: new Date(),
    };
    addMessage(userMessage);

    // Build conversation history from existing messages
    const conversationHistory = messages.map((msg) => ({
      role: msg.sender === 'user' ? 'user' as const : 'assistant' as const,
      content: msg.content,
    }));

    // Send to API with conversation history
    try {
      setSending(true);
      const response = await chatApi.sendMessage({
        persona_id: personaId,
        question: content,
        service_context: serviceContext,
        conversation_history: conversationHistory.length > 0 ? conversationHistory : undefined,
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

  // Save context handler
  const handleSaveContext = (context: string) => {
    setServiceContext(context);
    setIsContextModalOpen(false);
  };

  // Clear conversation handler
  const handleClearConversation = () => {
    if (window.confirm('Clear this conversation? This cannot be undone.')) {
      clearConversation();
    }
  };

  // Loading state
  if (loading || !conversationLoaded) {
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
        <Link to="/personas" className="btn btn-primary">
          Back to Personas
        </Link>
      </div>
    );
  }

  const initials = persona ? getInitials(displayName) : 'AI';

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <Link to="/personas" className="text-gray-500 hover:text-gray-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>

        {persona && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-medium">
              {initials}
            </div>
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
              <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
                {persona.technology.tech_savviness}
              </span>
            )}
            {persona.personality.communication_style && (
              <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">
                {persona.personality.communication_style}
              </span>
            )}
            {messages.length > 0 && (
              <button
                onClick={handleClearConversation}
                className="ml-2 px-3 py-1 text-xs text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Clear conversation"
              >
                Clear
              </button>
            )}
          </div>
        )}
      </div>

      {/* Service Context Banner */}
      {serviceContext && (
        <div className="mb-4">
          <ServiceContextBanner
            context={serviceContext}
            onEdit={() => setIsContextModalOpen(true)}
          />
        </div>
      )}

      {/* Chat Container */}
      <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col min-h-0">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <svg className="w-12 h-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-sm">Start the conversation by asking a question</p>
              <p className="text-xs mt-1">about your service</p>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  personaName={displayName}
                  personaInitials={initials}
                />
              ))}
              {sending && (
                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-full bg-purple-500 flex items-center justify-center text-white text-sm font-medium">
                    {initials}
                  </div>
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
            disabled={sending || !serviceContext}
            placeholder={
              !serviceContext
                ? 'Set service context first...'
                : `Ask ${displayName} about your service...`
            }
          />
        </div>
      </div>

      {/* Service Context Modal */}
      <ServiceContextModal
        isOpen={isContextModalOpen}
        context={serviceContext}
        onSave={handleSaveContext}
        onClose={() => {
          if (serviceContext) {
            // Context already set, just close modal
            setIsContextModalOpen(false);
          } else {
            // No context set, go back to personas
            navigate('/personas');
          }
        }}
      />
    </div>
  );
}
