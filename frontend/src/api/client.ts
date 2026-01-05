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
  ApiError,
} from '../types';

// ============================================
// Base Configuration
// ============================================

const API_BASE = '/api';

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
};

// ============================================
// Export error class for error handling
// ============================================

export { ApiClientError };
