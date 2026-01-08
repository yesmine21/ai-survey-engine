import React, { useState } from 'react';
import type { Attachment } from '../../types';
import { formatFileSize, getFileExtension, truncateFilename } from '../../utils/fileUtils';

interface MessageAttachmentsProps {
  attachments: Attachment[];
}

export function MessageAttachments({ attachments }: MessageAttachmentsProps) {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  if (!attachments || attachments.length === 0) {
    return null;
  }

  return (
    <>
      <div className="flex flex-wrap gap-2 mt-2">
        {attachments.map((attachment) => (
          <div key={attachment.id}>
            {attachment.type === 'image' ? (
              // Image thumbnail - clickable for full view
              <div
                className="cursor-pointer hover:opacity-90 transition-opacity rounded-lg overflow-hidden border border-gray-200"
                onClick={() => setLightboxImage(attachment.preview_url || null)}
              >
                {attachment.preview_url ? (
                  <img
                    src={attachment.preview_url}
                    alt={attachment.filename}
                    className="w-32 h-32 object-cover"
                  />
                ) : (
                  <div className="w-32 h-32 bg-gray-200 flex items-center justify-center text-gray-500 text-xs">
                    No preview
                  </div>
                )}
              </div>
            ) : (
              // Document - display as file card
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg p-2 max-w-xs">
                {/* File icon */}
                <svg
                  className="w-8 h-8 text-gray-500 flex-shrink-0"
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

                <div className="flex-1 min-w-0">
                  {/* File extension badge */}
                  <div className="text-xs font-semibold text-gray-600 bg-gray-200 px-2 py-0.5 rounded inline-block mb-1">
                    {getFileExtension(attachment.filename)}
                  </div>

                  {/* Filename */}
                  <div className="text-sm text-gray-700 truncate">
                    {truncateFilename(attachment.filename, 25)}
                  </div>

                  {/* File size */}
                  <div className="text-xs text-gray-500">
                    {formatFileSize(attachment.size_bytes)}
                  </div>

                  {/* Page count for PDFs */}
                  {attachment.metadata?.page_count && (
                    <div className="text-xs text-gray-500">
                      {attachment.metadata.page_count} pages
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox modal for full image view */}
      {lightboxImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-4xl max-h-full">
            {/* Close button */}
            <button
              className="absolute top-2 right-2 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-70"
              onClick={() => setLightboxImage(null)}
              aria-label="Close"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {/* Full image */}
            <img
              src={lightboxImage}
              alt="Full size"
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </>
  );
}
