import { useState, useEffect, useCallback, useRef } from 'react';

const DRAFT_PREFIX = 'form_draft_';
const DEBOUNCE_MS = 1000;

interface DraftMetadata {
  savedAt: string;
  formKey: string;
}

interface StoredDraft<T> {
  data: T;
  metadata: DraftMetadata;
}

/**
 * Hook for auto-saving form data to localStorage with debouncing
 *
 * @param formKey - Unique key for this form (e.g., 'create_persona', 'create_service')
 * @returns Object with form data, setters, and draft management functions
 */
export function useFormDraft<T>(formKey: string) {
  const storageKey = `${DRAFT_PREFIX}${formKey}`;
  const [hasDraft, setHasDraft] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<Date | null>(null);
  const [showRestorePrompt, setShowRestorePrompt] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initializedRef = useRef(false);

  // Check for existing draft on mount
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const draft: StoredDraft<T> = JSON.parse(stored);
        setHasDraft(true);
        setDraftSavedAt(new Date(draft.metadata.savedAt));
        setShowRestorePrompt(true);
      }
    } catch {
      // Invalid draft, remove it
      localStorage.removeItem(storageKey);
    }
  }, [storageKey]);

  // Save draft to localStorage (debounced)
  const saveDraft = useCallback(
    (data: T) => {
      // Clear existing timeout
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      // Set new debounced save
      debounceRef.current = setTimeout(() => {
        try {
          const draft: StoredDraft<T> = {
            data,
            metadata: {
              savedAt: new Date().toISOString(),
              formKey,
            },
          };
          localStorage.setItem(storageKey, JSON.stringify(draft));
          setHasDraft(true);
          setDraftSavedAt(new Date());
        } catch (error) {
          console.error('Failed to save draft:', error);
        }
      }, DEBOUNCE_MS);
    },
    [formKey, storageKey]
  );

  // Load draft from localStorage
  const loadDraft = useCallback((): T | null => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const draft: StoredDraft<T> = JSON.parse(stored);
        setShowRestorePrompt(false);
        return draft.data;
      }
    } catch {
      localStorage.removeItem(storageKey);
    }
    return null;
  }, [storageKey]);

  // Clear draft from localStorage
  const clearDraft = useCallback(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    localStorage.removeItem(storageKey);
    setHasDraft(false);
    setDraftSavedAt(null);
    setShowRestorePrompt(false);
  }, [storageKey]);

  // Dismiss restore prompt without loading
  const dismissRestorePrompt = useCallback(() => {
    setShowRestorePrompt(false);
    clearDraft();
  }, [clearDraft]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return {
    hasDraft,
    draftSavedAt,
    showRestorePrompt,
    saveDraft,
    loadDraft,
    clearDraft,
    dismissRestorePrompt,
  };
}

/**
 * Get all form drafts (for debugging/management)
 */
export function getAllFormDrafts(): { key: string; savedAt: string }[] {
  const drafts: { key: string; savedAt: string }[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(DRAFT_PREFIX)) {
      try {
        const stored = localStorage.getItem(key);
        if (stored) {
          const draft = JSON.parse(stored);
          drafts.push({
            key: key.replace(DRAFT_PREFIX, ''),
            savedAt: draft.metadata.savedAt,
          });
        }
      } catch {
        // Skip invalid entries
      }
    }
  }

  return drafts;
}
