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
}

export type PersonaUpdate = Partial<PersonaCreate>;

// ============================================
// Chat Types
// ============================================

export interface ChatRequest {
  persona_id: string;
  question: string;
  service_context: string;
  response_length?: 'auto' | 'short' | 'medium' | 'long';
  provider?: 'openai' | 'ollama';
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
