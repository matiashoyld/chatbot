import { ProviderConfig } from '../types';

export const PROVIDER_CATALOG: ProviderConfig[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    requiresApiKey: true,
    models: [
      {
        id: 'gpt-3.5-turbo-instruct',
        name: 'GPT-3.5 Turbo Instruct',
        maxLogprobs: 5,
      },
      {
        id: 'davinci-002',
        name: 'Davinci-002 (Base)',
        maxLogprobs: 5,
      },
      {
        id: 'babbage-002',
        name: 'Babbage-002 (Base)',
        maxLogprobs: 5,
      },
    ],
  },
  {
    id: 'together',
    name: 'Together AI',
    requiresApiKey: true,
    models: [
      {
        id: 'meta-llama/Llama-2-70b',
        name: 'Llama 2 70B (Base)',
        maxLogprobs: 10,
      },
      {
        id: 'meta-llama/Llama-2-13b',
        name: 'Llama 2 13B (Base)',
        maxLogprobs: 10,
      },
      {
        id: 'meta-llama/Llama-2-7b',
        name: 'Llama 2 7B (Base)',
        maxLogprobs: 10,
      },
      {
        id: 'mistralai/Mistral-7B-v0.1',
        name: 'Mistral 7B (Base)',
        maxLogprobs: 10,
      },
      {
        id: 'codellama/CodeLlama-34b',
        name: 'CodeLlama 34B (Base)',
        maxLogprobs: 10,
      },
    ],
  },
  {
    id: 'fireworks',
    name: 'Fireworks AI',
    requiresApiKey: true,
    models: [
      {
        id: 'accounts/fireworks/models/llama-v2-70b',
        name: 'Llama 2 70B',
        maxLogprobs: 10,
      },
      {
        id: 'accounts/fireworks/models/llama-v2-13b',
        name: 'Llama 2 13B',
        maxLogprobs: 10,
      },
      {
        id: 'accounts/fireworks/models/mistral-7b',
        name: 'Mistral 7B',
        maxLogprobs: 10,
      },
    ],
  },
  {
    id: 'deepinfra',
    name: 'DeepInfra',
    requiresApiKey: true,
    models: [
      {
        id: 'meta-llama/Llama-2-70b-hf',
        name: 'Llama 2 70B',
        maxLogprobs: 10,
      },
      {
        id: 'meta-llama/Llama-2-13b-hf',
        name: 'Llama 2 13B',
        maxLogprobs: 10,
      },
      {
        id: 'mistralai/Mistral-7B-v0.1',
        name: 'Mistral 7B',
        maxLogprobs: 10,
      },
    ],
  },
  {
    id: 'cohere',
    name: 'Cohere',
    requiresApiKey: true,
    models: [
      {
        id: 'command',
        name: 'Command',
        maxLogprobs: 10,
      },
      {
        id: 'command-light',
        name: 'Command Light',
        maxLogprobs: 10,
      },
    ],
  },
];

export function getProviderById(id: string): ProviderConfig | undefined {
  return PROVIDER_CATALOG.find(p => p.id === id);
}

export function getModelsByProvider(providerId: string) {
  const provider = getProviderById(providerId);
  return provider?.models || [];
}
