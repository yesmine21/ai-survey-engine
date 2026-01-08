import { useState, useRef, useEffect } from 'react';
import type { Attachment } from '../../types';
import { VoiceRecorder } from './VoiceRecorder';
import { FileAttachment } from './FileAttachment';
import { AttachmentPreview } from './AttachmentPreview';

interface ChatInputProps {
  onSend: (message: string, attachments?: Attachment[]) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInput({ onSend, disabled = false, placeholder }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  }, [message]);

  const handleSubmit = () => {
    const trimmed = message.trim();
    if ((trimmed || attachments.length > 0) && !disabled) {
      onSend(trimmed, attachments.length > 0 ? attachments : undefined);
      setMessage('');
      setAttachments([]);
    }
  };

  // Handle voice transcription
  const handleTranscription = (text: string) => {
    setMessage((prev) => (prev ? `${prev}\n${text}` : text));
  };

  // Handle file attachment
  const handleAttachmentAdded = (attachment: Attachment) => {
    setAttachments((prev) => [...prev, attachment]);
  };

  // Handle remove attachment
  const handleRemoveAttachment = (attachmentId: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== attachmentId));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="space-y-2">
      {/* Attachment Preview (Phase 10) */}
      {attachments.length > 0 && (
        <AttachmentPreview
          attachments={attachments}
          onRemove={handleRemoveAttachment}
        />
      )}

      {/* Input Row */}
      <div className="flex gap-2 items-end">
        {/* Voice Recorder (Phase 10) */}
        <VoiceRecorder
          onTranscription={handleTranscription}
          disabled={disabled}
        />

        {/* Text Input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={(e) => {
              // Allow paste to work naturally
              const pastedText = e.clipboardData.getData('text');
              if (pastedText) {
                e.preventDefault();
                const textarea = e.currentTarget;
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                const newValue = message.slice(0, start) + pastedText + message.slice(end);
                setMessage(newValue);
                // Set cursor position after paste
                setTimeout(() => {
                  textarea.selectionStart = textarea.selectionEnd = start + pastedText.length;
                }, 0);
              }
            }}
            placeholder={placeholder || 'Type your message...'}
            disabled={disabled}
            rows={1}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-400 select-text"
            style={{ userSelect: 'text', WebkitUserSelect: 'text' }}
          />
        </div>

        {/* File Attachment (Phase 10) */}
        <FileAttachment
          onAttachmentAdded={handleAttachmentAdded}
          disabled={disabled}
          maxFiles={3}
          currentFileCount={attachments.length}
        />

        {/* Send Button */}
        <button
          onClick={handleSubmit}
          disabled={disabled || (!message.trim() && attachments.length === 0)}
          className="px-5 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
        >
          <span>Send</span>
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
