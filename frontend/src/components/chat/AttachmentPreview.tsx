import React from 'react';
import type { Attachment } from '../../types';
import { formatFileSize, getFileExtension, truncateFilename } from '../../utils/fileUtils';

interface AttachmentPreviewProps {
  attachments: Attachment[];
  onRemove: (attachmentId: string) => void;
}

export function AttachmentPreview({ attachments, onRemove }: AttachmentPreviewProps) {
  if (attachments.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
      {attachments.map((attachment) => (
        <div
          key={attachment.id}
          className="relative group bg-white rounded-lg border border-gray-300 overflow-hidden"
        >
          {attachment.type === 'image' ? (
            // Image preview
            <div className="w-24 h-24 flex items-center justify-center">
              {attachment.preview_url ? (
                <img
                  src={attachment.preview_url}
                  alt={attachment.filename}
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <div className="text-gray-400 text-xs">No preview</div>
              )}
            </div>
          ) : (
            // Document preview
            <div className="w-32 h-24 flex flex-col items-center justify-center p-2 gap-1">
              {/* File icon */}
              <svg
                className="w-8 h-8 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>

              {/* File extension badge */}
              <div className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                {getFileExtension(attachment.filename)}
              </div>

              {/* Filename */}
              <div className="text-xs text-gray-600 text-center">
                {truncateFilename(attachment.filename, 20)}
              </div>
            </div>
          )}

          {/* File size */}
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs px-2 py-1 text-center">
            {formatFileSize(attachment.size_bytes)}
          </div>

          {/* Remove button */}
          <button
            onClick={() => onRemove(attachment.id)}
            className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
            title="Remove attachment"
            aria-label="Remove attachment"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
