import { useState, useCallback } from 'react';
import { attachmentsApi } from '../api/client';
import { validateFile } from '../utils/fileUtils';
import type { Attachment } from '../types';

export interface FileUploadState {
  uploading: boolean;
  progress: number;
  error: string | null;
}

export interface UseFileUploadReturn {
  state: FileUploadState;
  uploadFile: (file: File, attachmentType: 'image' | 'document') => Promise<Attachment | null>;
  clearError: () => void;
}

export function useFileUpload(): UseFileUploadReturn {
  const [state, setState] = useState<FileUploadState>({
    uploading: false,
    progress: 0,
    error: null,
  });

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const uploadFile = useCallback(
    async (file: File, attachmentType: 'image' | 'document'): Promise<Attachment | null> => {
      // Validate file
      const validation = validateFile(file);
      if (!validation.valid) {
        setState({
          uploading: false,
          progress: 0,
          error: validation.error || 'Invalid file',
        });
        return null;
      }

      try {
        setState({
          uploading: true,
          progress: 0,
          error: null,
        });

        // Create FormData
        const formData = new FormData();
        formData.append('file', file);
        formData.append('attachment_type', attachmentType);

        // Upload file
        const attachment = await attachmentsApi.upload(formData);

        setState({
          uploading: false,
          progress: 100,
          error: null,
        });

        return attachment;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Upload failed';
        setState({
          uploading: false,
          progress: 0,
          error: errorMessage,
        });
        return null;
      }
    },
    []
  );

  return {
    state,
    uploadFile,
    clearError,
  };
}
