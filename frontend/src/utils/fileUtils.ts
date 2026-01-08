/**
 * File utilities for attachment handling
 */

// File size limits
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024; // 10MB

// Allowed file types
export const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif'];
export const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

/**
 * Determine attachment type from file
 */
export function getAttachmentType(file: File): 'image' | 'document' | 'unknown' {
  if (ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'image';
  }
  if (ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
    return 'document';
  }
  return 'unknown';
}

/**
 * Validate file size and type
 */
export function validateFile(file: File): { valid: boolean; error?: string } {
  const type = getAttachmentType(file);

  if (type === 'unknown') {
    return {
      valid: false,
      error: 'Unsupported file type. Supported: PNG, JPG, GIF, PDF, DOCX, TXT',
    };
  }

  const maxSize = type === 'image' ? MAX_IMAGE_SIZE : MAX_DOCUMENT_SIZE;

  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File too large. Maximum size is ${formatFileSize(maxSize)}`,
    };
  }

  return { valid: true };
}

/**
 * Format file size to human-readable string
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Get icon name for file type
 */
export function getFileIcon(fileType: string): string {
  if (fileType === 'application/pdf') {
    return 'pdf';
  }
  if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return 'docx';
  }
  if (fileType === 'text/plain') {
    return 'txt';
  }
  if (fileType.startsWith('image/')) {
    return 'image';
  }
  return 'file';
}

/**
 * Get file extension from filename
 */
export function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : '';
}

/**
 * Truncate filename if too long
 */
export function truncateFilename(filename: string, maxLength: number = 30): string {
  if (filename.length <= maxLength) {
    return filename;
  }

  const extension = getFileExtension(filename);
  const nameWithoutExt = filename.slice(0, filename.lastIndexOf('.'));
  const truncated = nameWithoutExt.slice(0, maxLength - extension.length - 4) + '...';

  return extension ? `${truncated}.${extension.toLowerCase()}` : truncated;
}
