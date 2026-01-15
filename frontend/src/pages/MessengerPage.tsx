import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { personasApi } from '../api';
import { getAllConversations, deleteConversation } from '../hooks';
import type { StoredConversation } from '../hooks';
import { ConfirmDialog } from '../components/ui';
import { PersonaAvatar } from '../components/personas';
import type { Persona } from '../types';

export function MessengerPage() {
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<StoredConversation[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<StoredConversation | null>(null);

  // New chat search state
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Load conversations and personas on mount
  useEffect(() => {
    setConversations(getAllConversations());

    async function fetchPersonas() {
      try {
        const data = await personasApi.getAll();
        setPersonas(data);
      } catch (err) {
        console.error('Error fetching personas:', err);
      }
    }
    fetchPersonas();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter personas based on search - prioritize those with existing conversations
  const filteredPersonas = personas
    .filter((persona) =>
      persona.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      // Sort personas with conversations first
      const aHasConvo = conversations.some((c) => c.personaId === a.id);
      const bHasConvo = conversations.some((c) => c.personaId === b.id);
      if (aHasConvo && !bHasConvo) return -1;
      if (!aHasConvo && bHasConvo) return 1;
      return a.name.localeCompare(b.name);
    });

  // Find existing conversation for a persona
  const getExistingConversation = (personaId: string) => {
    return conversations.find((c) => c.personaId === personaId);
  };

  const handlePersonaSelect = (persona: Persona) => {
    setSearchQuery('');
    setShowDropdown(false);
    // Navigate to chat - conversation will be loaded automatically
    navigate(`/chat/${persona.id}`);
  };

  const handleDeleteClick = (conversation: StoredConversation) => {
    setDeleteTarget(conversation);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;

    deleteConversation(deleteTarget.personaId);
    setConversations((prev) => prev.filter((c) => c.personaId !== deleteTarget.personaId));
    toast.success('Conversation deleted');
    setDeleteTarget(null);
  };

  const getLastMessage = (conversation: StoredConversation): string => {
    if (conversation.messages.length === 0) return 'No messages yet';
    const lastMsg = conversation.messages[conversation.messages.length - 1];
    const preview = lastMsg.content.substring(0, 100);
    return preview.length < lastMsg.content.length ? `${preview}...` : preview;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffDays === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return date.toLocaleDateString([], { weekday: 'long' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Messenger</h1>
          <p className="text-gray-600 mt-1">Chat with your AI personas</p>
        </div>
        <span className="text-sm text-gray-500">
          {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* New Chat Search Bar */}
      <div ref={searchRef} className="relative">
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            placeholder="Search personas to chat..."
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Dropdown */}
        {showDropdown && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
            {filteredPersonas.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500">
                {searchQuery ? 'No personas found' : 'Type to search or select a persona'}
              </div>
            ) : (
              filteredPersonas.map((persona) => {
                const existingConvo = getExistingConversation(persona.id);
                const displayName = persona.name.includes(' - ') ? persona.name.split(' - ')[0] : persona.name;
                return (
                  <button
                    key={persona.id}
                    onClick={() => handlePersonaSelect(persona)}
                    className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left"
                  >
                    <PersonaAvatar
                      personaId={persona.id}
                      personaName={displayName}
                      size="md"
                      ageRange={persona.demographics.age_range || undefined}
                      occupation={persona.demographics.occupation || undefined}
                      techSavviness={persona.technology.tech_savviness || undefined}
                      traits={persona.personality.traits || undefined}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{displayName}</p>
                      <p className="text-xs text-gray-500 truncate">
                        {existingConvo
                          ? `${existingConvo.messages.length} messages`
                          : persona.demographics.occupation || 'Start new chat'}
                      </p>
                    </div>
                    {existingConvo ? (
                      <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                        {formatDate(existingConvo.updatedAt)}
                      </span>
                    ) : (
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    )}
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Conversation List */}
      {conversations.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <svg
              className="w-16 h-16 mx-auto text-gray-300 mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No conversations yet</h3>
            <p className="text-gray-500 mb-4">
              Search for a persona above to start chatting
            </p>
            <Link to="/personas" className="btn btn-primary">
              Browse Personas
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {conversations.map((conversation) => {
            // Find persona to get full details
            const persona = personas.find(p => p.id === conversation.personaId);
            // Use actual persona name if found, otherwise fall back to stored name
            const personaName = persona ? persona.name : conversation.personaName;
            const displayName = personaName.includes(' - ')
              ? personaName.split(' - ')[0]
              : personaName;

            return (
            <Link
              key={conversation.personaId}
              to={`/chat/${conversation.personaId}`}
              className="card hover:shadow-md transition-shadow block"
            >
              <div className="flex items-center gap-4">
                {/* Avatar */}
                {persona ? (
                  <PersonaAvatar
                    personaId={persona.id}
                    personaName={displayName}
                    size="md"
                    ageRange={persona.demographics.age_range || undefined}
                    occupation={persona.demographics.occupation || undefined}
                    techSavviness={persona.technology.tech_savviness || undefined}
                    traits={persona.personality.traits || undefined}
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {displayName}
                    </h3>
                    <span className="text-xs text-gray-400 flex-shrink-0">
                      {formatDate(conversation.updatedAt)}
                    </span>
                  </div>

                  {/* Last message preview */}
                  <p className="text-sm text-gray-500 mt-1 truncate">
                    {getLastMessage(conversation)}
                  </p>
                </div>

                {/* Message count & Delete */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-xs text-gray-400">
                    {conversation.messages.length}
                  </span>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDeleteClick(conversation);
                    }}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors rounded"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </Link>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Conversation"
        message={`Are you sure you want to delete your conversation with "${deleteTarget?.personaName}"? This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
