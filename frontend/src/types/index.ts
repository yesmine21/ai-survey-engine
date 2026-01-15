// ============================================
// Persona Types
// ============================================

export interface Demographics {
  age_range: string | null;
  occupation: string | null;
  education: string | null;
}

export interface PersonalityInfo {
  traits: string[];
  communication_style: string | null;
  decision_making_style: string | null;
}

export interface TechnologyProfile {
  tech_savviness: string | null;
  preferred_devices: string[];
}

export interface ValuesAndGoals {
  background: string | null;
  values: string[];
  goals: string[];
  frustrations: string[];
}

export interface BehavioralProfile {
  usage_frequency: string | null;
  attention_span: string | null;
  risk_tolerance: string | null;
}

export interface AccessibilityProfile {
  accessibility_needs: string | null;
  assistive_technology: string | null;
}

export interface IdentityProfile {
  ethnicity: string | null;
  sexual_orientation: string | null;
  gender_identity: string | null;
}

export interface FamilyProfile {
  household_type: string | null;
  dependents: string | null;
}

export interface SocioeconomicProfile {
  employment_status: string | null;
  housing_situation: string | null;
  income_level: string | null;
}

export interface Persona {
  id: string;
  name: string;
  system_prompt: string;
  temperature_offset: number;
  demographics: Demographics;
  personality: PersonalityInfo;
  technology: TechnologyProfile;
  values_and_goals: ValuesAndGoals;
  behavior: BehavioralProfile;
  accessibility: AccessibilityProfile;
  identity: IdentityProfile;
  family: FamilyProfile;
  socioeconomic: SocioeconomicProfile;
}

// For creating/updating personas (all fields optional except required ones)
export interface PersonaCreate {
  id: string;
  name: string;
  system_prompt: string;
  temperature_offset?: number;
  demographics?: Partial<Demographics>;
  personality?: Partial<PersonalityInfo>;
  technology?: Partial<TechnologyProfile>;
  values_and_goals?: Partial<ValuesAndGoals>;
  behavior?: Partial<BehavioralProfile>;
  accessibility?: Partial<AccessibilityProfile>;
  identity?: Partial<IdentityProfile>;
  family?: Partial<FamilyProfile>;
  socioeconomic?: Partial<SocioeconomicProfile>;
}

export type PersonaUpdate = Partial<PersonaCreate>;

// ============================================
// Chat Types
// ============================================

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  persona_id: string;
  question: string;
  service_context: string;
  conversation_history?: ConversationMessage[];
  response_length?: 'auto' | 'short' | 'medium' | 'long';
  provider?: 'openai' | 'ollama' | 'modal';
  model?: string;
}

export interface ChatResponse {
  persona_id: string;
  question: string;
  response: string;
}

// For UI state
export interface ChatMessage {
  id: string;
  sender: 'user' | 'persona';
  content: string;
  timestamp: Date;
  attachments?: Attachment[];
  audioUrl?: string;
}

// ============================================
// Attachment Types (Phase 10)
// ============================================

export interface AttachmentMetadata {
  width?: number;
  height?: number;
  page_count?: number;
  duration?: number;
}

export interface Attachment {
  id: string;
  type: 'image' | 'document' | 'audio';
  filename: string;
  file_type: string;
  size_bytes: number;
  preview_url?: string;
  extracted_text?: string;
  metadata: AttachmentMetadata;
}

export interface AttachmentData {
  attachment_id: string;
  type: 'image' | 'document';
  filename: string;
  data: string; // base64 or extracted text
  metadata?: Record<string, any>;
}

// ============================================
// Voice Types (Phase 10)
// ============================================

export interface TranscriptionResponse {
  text: string;
  language: string;
  duration_seconds: number;
}

export interface TTSRequest {
  text: string;
  voice?: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
  speed?: number;
}

export interface TTSResponse {
  audio_url: string;
  duration_seconds: number;
}

// ============================================
// Multimodal Chat Types (Phase 10)
// ============================================

export interface MultimodalChatRequest {
  persona_id: string;
  message: string;
  conversation_history: ConversationMessage[];
  attachments: AttachmentData[];
  provider?: 'openai' | 'ollama';
  model?: string;
  enable_tts?: boolean;
}

export interface MultimodalChatResponse {
  persona_id: string;
  question: string;
  response: string;
  audio_url?: string;
  context_used: {
    images_analyzed: number;
    documents_processed: number;
  };
}

// ============================================
// Feedback Types
// ============================================

export interface FeedbackRequest {
  service_id?: string;
  prompt?: string;
  persona_ids?: string[];
  provider?: string;
  model?: string;
}

export interface PersonaFeedback {
  persona_id: string;
  persona_name: string;
  response: string;
  error: string | null;
}

export interface FeedbackResponse {
  service_id: string | null;
  prompt: string;
  responses: PersonaFeedback[];
  total_personas: number;
  successful: number;
  failed: number;
}

export interface FeedbackSummary {
  pain_points: string[];
  positive_feedback: string[];
  improvement_suggestions: string[];
  key_themes: string[];
  generated_at: string;
  model_used: string;
}

export interface StoredFeedback {
  prompt: string;
  responses: PersonaFeedback[];
  total_personas: number;
  successful: number;
  failed: number;
  collected_at: string;
  summary: FeedbackSummary | null;
}

export interface GenerateSummaryRequest {
  provider?: string;
  model?: string;
}

export interface GenerateSummaryResponse {
  service_id: string;
  summary: FeedbackSummary;
}

// ============================================
// Service Types
// ============================================

export interface Service {
  id: string;
  name: string;
  description: string;
  prompt: string;
  persona_ids: string[];
  status: 'draft' | 'active' | 'completed';
  last_feedback: StoredFeedback | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceCreate {
  id: string;
  name: string;
  description: string;
  prompt?: string;
  persona_ids?: string[];
}

export interface ServiceUpdate {
  name?: string;
  description?: string;
  prompt?: string;
  persona_ids?: string[];
  status?: 'draft' | 'active' | 'completed';
}

// ============================================
// API Response Types
// ============================================

export interface ApiError {
  detail: string;
}

export interface PersonasResponse {
  personas: Persona[];
}

// ============================================
// Persona Generation Types (Phase 11)
// ============================================

export interface GeneratePersonaRequest {
  provider?: string;
  model?: string;
  age_range?: string | null;
  occupation?: string | null;
  tech_savviness?: string | null;
  sexual_orientation?: string | null;
  gender_identity?: string | null;
}

export interface GenerateBatchRequest {
  count: number;
  provider?: string;
  model?: string;
  diverse?: boolean;
}

export interface GeneratePersonaResponse {
  persona: Persona;
  saved: boolean;
}

export interface GenerateBatchResponse {
  personas: Persona[];
  total_generated: number;
  total_saved: number;
  failed: number;
}
