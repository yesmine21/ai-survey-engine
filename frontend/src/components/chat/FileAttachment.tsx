import React, { useRef } from 'react';
import { useFileUpload } from '../../hooks/useFileUpload';
import { getAttachmentType } from '../../utils/fileUtils';
import type { Attachment } from '../../types';

interface FileAttachmentProps {
  onAttachmentAdded: (attachment: Attachment) => void;
  disabled?: boolean;
  maxFiles?: number;
  currentFileCount?: number;
}

export function FileAttachment({
  onAttachmentAdded,
  disabled = false,
  maxFiles = 3,
  currentFileCount = 0,
}: FileAttachmentProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { state, uploadFile } = useFileUpload();

  // Handle file selection
  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) {
      return;
    }

    const file = files[0];

    // Determine attachment type
    const attachmentType = getAttachmentType(file);

    if (attachmentType === 'unknown') {
      alert('Unsupported file type. Supported: PNG, JPG, GIF, PDF, DOCX, TXT');
      return;
    }

    // Upload file
    const attachment = await uploadFile(file, attachmentType);

    if (attachment) {
      onAttachmentAdded(attachment);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Trigger file picker
  const handleClick = () => {
    if (currentFileCount >= maxFiles) {
      alert(`Maximum ${maxFiles} attachments allowed`);
      return;
    }

    fileInputRef.current?.click();
  };

  const isDisabled = disabled || state.uploading || currentFileCount >= maxFiles;

  return (
    <>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,.docx,.txt"
        onChange={handleFileSelect}
        className="hidden"
        aria-label="Upload file"
      />

      {/* Attachment button */}
      <button
        onClick={handleClick}
        disabled={isDisabled}
        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors relative"
        title={
          state.uploading
            ? 'Uploading...'
            : currentFileCount >= maxFiles
            ? `Maximum ${maxFiles} attachments`
            : 'Attach file'
        }
        aria-label="Attach file"
      >
        {state.uploading ? (
          // Loading spinner
          <svg
            className="animate-spin h-5 w-5 text-gray-600"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        ) : (
          // Paperclip icon
          <svg
            className="w-5 h-5 text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
            />
          </svg>
        )}
      </button>

      {/* Error display */}
      {state.error && (
        <div className="absolute bottom-full mb-2 left-0 bg-red-100 text-red-700 text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap z-10">
          {state.error}
        </div>
      )}
    </>
  );
}
