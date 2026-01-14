import { useState } from 'react';
import type { ChatMessage as ChatMessageType } from '../../types';
import { MessageAttachments } from './MessageAttachments';
import { AudioPlayer } from './AudioPlayer';
import { PersonaAvatar } from '../personas';

interface ChatMessageProps {
  message: ChatMessageType;
  personaName?: string;
  personaInitials?: string;
  personaId?: string;
  ageRange?: string;
  occupation?: string;
  techSavviness?: string;
  traits?: string[];
  onAudioGenerated?: (messageId: string, audioUrl: string) => void;
}

export function ChatMessage({
  message,
  personaName,
  personaInitials,
  personaId,
  ageRange,
  occupation,
  techSavviness,
  traits,
  onAudioGenerated
}: ChatMessageProps) {
  const isUser = message.sender === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      {isUser ? (
        <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0 bg-blue-500 text-white">
          You
        </div>
      ) : personaId && personaName ? (
        <PersonaAvatar
          personaId={personaId}
          personaName={personaName}
          size="sm"
          ageRange={ageRange}
          occupation={occupation}
          techSavviness={techSavviness}
          traits={traits}
        />
      ) : (
        <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0 bg-purple-500 text-white">
          {personaInitials || 'AI'}
        </div>
      )}

      {/* Message Bubble */}
      <div className={`flex flex-col max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        {/* Sender name */}
        <span className="text-xs text-gray-500 mb-1 px-1">
          {isUser ? 'You' : personaName || 'Persona'}
        </span>

        {/* Message content */}
        <div
          className={`px-4 py-2.5 rounded-2xl ${
            isUser
              ? 'bg-blue-500 text-white rounded-br-md'
              : 'bg-gray-100 text-gray-800 rounded-bl-md'
          }`}
        >
          <p className="text-sm whitespace-pre-wrap select-text" style={{ userSelect: 'text' }}>
            {message.content}
          </p>
        </div>

        {/* Attachments (Phase 10) */}
        {message.attachments && message.attachments.length > 0 && (
          <div className={`mt-2 ${isUser ? 'items-end' : 'items-start'}`}>
            <MessageAttachments attachments={message.attachments} />
          </div>
        )}

        {/* Timestamp */}
        <span className="text-xs text-gray-400 mt-1 px-1">
          {formatTime(message.timestamp)}
        </span>

        {/* TTS Audio Player for persona messages (Phase 10) */}
        {!isUser && message.content && (
          <div className="mt-2">
            <AudioPlayer
              text={message.content}
              cachedAudioUrl={message.audioUrl}
              onAudioGenerated={(audioUrl) => {
                if (onAudioGenerated) {
                  onAudioGenerated(message.id, audioUrl);
                }
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}
