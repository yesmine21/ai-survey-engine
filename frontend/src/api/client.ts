/**
 * API Client
 *
 * Type-safe API client for communicating with the FastAPI backend.
 * Provides methods for all API endpoints with proper TypeScript typing.
 *
 * Architecture:
 * - Base fetch wrapper with error handling
 * - Organized by domain (personas, services, feedback, chat, voice)
 * - Consistent error types (ApiClientError)
 * - Automatic JSON serialization/deserialization
 *
 * Endpoints:
 * - personasApi: CRUD operations + AI generation
 * - servicesApi: Service management + CSV import/export
 * - feedbackApi: Feedback collection + summarization + PDF export
 * - chatApi: 1:1 conversations (text and multimodal)
 * - voiceApi: Voice transcription and text-to-speech
 * - attachmentsApi: File upload and processing
 *
 * Error Handling:
 * - All errors are thrown as ApiClientError with status code
 * - Frontend components should catch and display user-friendly messages
 * - Network errors are handled gracefully
 *
 * Usage:
 *   const personas = await personasApi.getAll();
 *   const service = await servicesApi.create(newService);
 *   const feedback = await feedbackApi.broadcast(request);
 */

import type {
  Persona,
  PersonaCreate,
  PersonaUpdate,
  ChatRequest,
  ChatResponse,
  Service,
  ServiceCreate,
  ServiceUpdate,
  FeedbackRequest,
  FeedbackResponse,
  GenerateSummaryRequest,
  GenerateSummaryResponse,
  ApiError,
  Attachment,
  TranscriptionResponse,
  TTSRequest,
  TTSResponse,
  MultimodalChatRequest,
  MultimodalChatResponse,
  GeneratePersonaRequest,
  GeneratePersonaResponse,
  GenerateBatchRequest,
  GenerateBatchResponse,
} from '../types';

// ============================================
// Base Configuration
// ============================================

/**
 * Base URL for all API requests.
 * Uses relative path for automatic proxy in development (Vite proxy config).
 */
const API_BASE = '/api';

/**
 * Custom error class for API errors.
 * Includes HTTP status code and backend error details.
 */
class ApiClientError extends Error {
  status: number;
  detail?: string;

  constructor(message: string, status: number, detail?: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.detail = detail;
  }
}

// ============================================
// Base Fetch Wrapper
// ============================================

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;

  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  // Handle no content response (204)
  if (response.status === 204) {
    return undefined as T;
  }

  // Parse response
  const data = await response.json();

  // Handle errors
  if (!response.ok) {
    const error = data as ApiError;
    throw new ApiClientError(
      error.detail || 'An error occurred',
      response.status,
      error.detail
    );
  }

  return data as T;
}

// ============================================
// Personas API
// ============================================

export const personasApi = {
  /**
   * Get all personas
   */
  async getAll(): Promise<Persona[]> {
    return fetchApi<Persona[]>('/personas');
  },

  /**
   * Get a single persona by ID
   */
  async getById(id: string): Promise<Persona> {
    return fetchApi<Persona>(`/personas/${id}`);
  },

  /**
   * Create a new persona
   */
  async create(data: PersonaCreate): Promise<Persona> {
    return fetchApi<Persona>('/personas', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update an existing persona
   */
  async update(id: string, data: PersonaUpdate): Promise<Persona> {
    return fetchApi<Persona>(`/personas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete a persona
   */
  async delete(id: string): Promise<void> {
    return fetchApi<void>(`/personas/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Generate a single AI persona
   */
  async generate(request: GeneratePersonaRequest): Promise<GeneratePersonaResponse> {
    return fetchApi<GeneratePersonaResponse>('/personas/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  /**
   * Generate multiple AI personas
   */
  async generateBatch(request: GenerateBatchRequest): Promise<GenerateBatchResponse> {
    return fetchApi<GenerateBatchResponse>('/personas/generate-batch', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },
};

// ============================================
// Chat API
// ============================================

export const chatApi = {
  /**
   * Send a message to a persona and get a response
   */
  async sendMessage(request: ChatRequest): Promise<ChatResponse> {
    return fetchApi<ChatResponse>('/chat', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  /**
   * Send a multimodal message with attachments and optional TTS
   */
  async sendMultimodal(request: MultimodalChatRequest): Promise<MultimodalChatResponse> {
    return fetchApi<MultimodalChatResponse>('/chat/multimodal', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },
};

// ============================================
// Services API
// ============================================

export const servicesApi = {
  /**
   * Get all services
   */
  async getAll(): Promise<Service[]> {
    return fetchApi<Service[]>('/services');
  },

  /**
   * Get a single service by ID
   */
  async getById(id: string): Promise<Service> {
    return fetchApi<Service>(`/services/${id}`);
  },

  /**
   * Create a new service
   */
  async create(data: ServiceCreate): Promise<Service> {
    return fetchApi<Service>('/services', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update an existing service
   */
  async update(id: string, data: ServiceUpdate): Promise<Service> {
    return fetchApi<Service>(`/services/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete a service
   */
  async delete(id: string): Promise<void> {
    return fetchApi<void>(`/services/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================
// Feedback API
// ============================================

export interface FeedbackProgressCallback {
  onProgress: (completed: number, total: number, currentPersona: string) => void;
  onPersonaComplete: (personaId: string, personaName: string, response: string | null, error: string | null) => void;
}

export const feedbackApi = {
  /**
   * Broadcast a question to multiple personas
   */
  async broadcast(request: FeedbackRequest): Promise<FeedbackResponse> {
    return fetchApi<FeedbackResponse>('/feedback', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  /**
   * Broadcast with progress tracking - calls each persona individually
   */
  async broadcastWithProgress(
    serviceId: string,
    prompt: string,
    personaIds: string[],
    personaNames: Record<string, string>,
    callbacks: FeedbackProgressCallback,
    provider?: string,
    model?: string
  ): Promise<FeedbackResponse> {
    const responses: FeedbackResponse['responses'] = [];
    let successful = 0;
    let failed = 0;

    for (let i = 0; i < personaIds.length; i++) {
      const personaId = personaIds[i];
      const personaName = personaNames[personaId] || personaId;

      // Report progress - starting this persona
      callbacks.onProgress(i, personaIds.length, personaName);

      try {
        const chatResponse = await chatApi.sendMessage({
          persona_id: personaId,
          question: prompt,
          service_context: '',
          provider: provider as any,
          model: model,
        });

        responses.push({
          persona_id: personaId,
          persona_name: personaName,
          response: chatResponse.response,
          error: null,
        });
        successful++;

        callbacks.onPersonaComplete(personaId, personaName, chatResponse.response, null);
      } catch (err) {
        const errorMessage = err instanceof ApiClientError ? err.detail || err.message : 'Unknown error';
        responses.push({
          persona_id: personaId,
          persona_name: personaName,
          response: '',
          error: errorMessage,
        });
        failed++;

        callbacks.onPersonaComplete(personaId, personaName, null, errorMessage);
      }
    }

    // Final progress update
    callbacks.onProgress(personaIds.length, personaIds.length, '');

    return {
      service_id: serviceId,
      prompt,
      responses,
      total_personas: personaIds.length,
      successful,
      failed,
    };
  },

  /**
   * Generate an AI summary of feedback for a service
   */
  async generateSummary(
    serviceId: string,
    request: GenerateSummaryRequest = {}
  ): Promise<GenerateSummaryResponse> {
    return fetchApi<GenerateSummaryResponse>(`/feedback/${serviceId}/summary`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  /**
   * Save collected feedback to a service
   */
  async saveFeedback(
    serviceId: string,
    feedback: FeedbackResponse
  ): Promise<{ status: string; message: string }> {
    return fetchApi<{ status: string; message: string }>(`/feedback/${serviceId}`, {
      method: 'PUT',
      body: JSON.stringify(feedback),
    });
  },

  /**
   * Clear all feedback from a service
   */
  async clearFeedback(
    serviceId: string
  ): Promise<{ status: string; message: string }> {
    return fetchApi<{ status: string; message: string }>(`/feedback/${serviceId}`, {
      method: 'DELETE',
    });
  },
};

// ============================================
// Voice API (Phase 10)
// ============================================

export const voiceApi = {
  /**
   * Transcribe audio to text using Whisper
   */
  async transcribe(formData: FormData): Promise<TranscriptionResponse> {
    const url = `${API_BASE}/voice/transcribe`;
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      const error = data as ApiError;
      throw new ApiClientError(
        error.detail || 'Transcription failed',
        response.status,
        error.detail
      );
    }

    return data as TranscriptionResponse;
  },

  /**
   * Convert text to speech using OpenAI TTS
   */
  async textToSpeech(request: TTSRequest): Promise<TTSResponse> {
    return fetchApi<TTSResponse>('/voice/tts', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },
};

// ============================================
// Attachments API (Phase 10)
// ============================================

export const attachmentsApi = {
  /**
   * Upload and process a file attachment
   */
  async upload(formData: FormData): Promise<Attachment> {
    const url = `${API_BASE}/attachments/upload`;
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      const error = data as ApiError;
      throw new ApiClientError(
        error.detail || 'Upload failed',
        response.status,
        error.detail
      );
    }

    return data as Attachment;
  },
};

// ============================================
// Export error class for error handling
// ============================================

export { ApiClientError };
