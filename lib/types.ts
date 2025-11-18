// Core types for token probability visualization

export type ProviderId = 'openai' | 'together' | 'fireworks' | 'deepinfra' | 'cohere';

export interface TokenAlternative {
  token: string;
  logprob: number;
  probability: number; // exp(logprob)
}

export interface TokenData {
  token: string;           // The actual token text
  logprob: number;         // Log probability
  probability: number;     // exp(logprob)
  position: number;        // Token position in sequence
  topAlternatives: TokenAlternative[];
}

export interface CompletionRequest {
  provider: ProviderId;
  model: string;
  prompt: string;
  temperature: number;
  maxTokens: number;
  topP?: number;
  logprobs: number;       // How many alternatives to return
}

export interface ModelInfo {
  id: string;
  name: string;
  maxLogprobs: number;
}

export interface ProviderConfig {
  id: ProviderId;
  name: string;
  models: ModelInfo[];
  requiresApiKey: boolean;
}

// Chat message types
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  tokens?: TokenData[];  // Only for assistant messages with visualization
  timestamp: number;
}
