import toast from 'react-hot-toast';
import { ApiClientError } from '../api';

// Common HTTP status code messages
const HTTP_ERROR_MESSAGES: Record<number, string> = {
  400: 'Invalid request. Please check your input.',
  401: 'You are not authorized. Please log in.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  409: 'This action conflicts with existing data.',
  422: 'The provided data is invalid.',
  429: 'Too many requests. Please wait a moment.',
  500: 'Server error. Please try again later.',
  502: 'Server is temporarily unavailable.',
  503: 'Service is temporarily unavailable.',
};

// Error types for categorization
export type ErrorType =
  | 'network'
  | 'validation'
  | 'not_found'
  | 'unauthorized'
  | 'server'
  | 'unknown';

export interface HandledError {
  type: ErrorType;
  message: string;
  detail?: string;
}

/**
 * Get a user-friendly error message from an error
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    // Use API error detail if available, otherwise use status-based message
    if (error.detail) {
      return error.detail;
    }
    return HTTP_ERROR_MESSAGES[error.status] || 'An unexpected error occurred.';
  }

  if (error instanceof TypeError && error.message === 'Failed to fetch') {
    return 'Unable to connect to the server. Please check your connection.';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred.';
}

/**
 * Categorize an error by type
 */
export function categorizeError(error: unknown): ErrorType {
  if (error instanceof ApiClientError) {
    if (error.status === 401 || error.status === 403) return 'unauthorized';
    if (error.status === 404) return 'not_found';
    if (error.status === 400 || error.status === 422) return 'validation';
    if (error.status >= 500) return 'server';
  }

  if (error instanceof TypeError && error.message === 'Failed to fetch') {
    return 'network';
  }

  return 'unknown';
}

/**
 * Handle an error with optional toast notification
 */
export function handleError(
  error: unknown,
  options: {
    showToast?: boolean;
    fallbackMessage?: string;
    context?: string;
  } = {}
): HandledError {
  const { showToast = true, fallbackMessage, context } = options;

  const type = categorizeError(error);
  const message = fallbackMessage || getErrorMessage(error);
  const detail = error instanceof ApiClientError ? error.detail : undefined;

  // Build contextual message
  const displayMessage = context ? `${context}: ${message}` : message;

  if (showToast) {
    toast.error(displayMessage);
  }

  // Log error for debugging (in development)
  if (import.meta.env.DEV) {
    console.error('[Error Handler]', { type, message, detail, error });
  }

  return { type, message: displayMessage, detail };
}

/**
 * Create a handler function for async operations with error handling
 */
export function withErrorHandling<T extends (...args: unknown[]) => Promise<unknown>>(
  fn: T,
  options: {
    fallbackMessage?: string;
    context?: string;
    onError?: (error: HandledError) => void;
  } = {}
): T {
  return (async (...args: Parameters<T>) => {
    try {
      return await fn(...args);
    } catch (error) {
      const handledError = handleError(error, options);
      options.onError?.(handledError);
      throw error;
    }
  }) as T;
}
