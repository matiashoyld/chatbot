import { CohereClient } from 'cohere-ai';
import { TokenData } from '../types';
import { BaseProvider } from './types';

export class CohereProvider implements BaseProvider {
  private client: CohereClient;

  constructor(apiKey: string) {
    this.client = new CohereClient({ token: apiKey });
  }

  async *streamCompletion(
    model: string,
    prompt: string,
    temperature: number,
    maxTokens: number,
    topP: number,
    logprobs: number
  ): AsyncGenerator<TokenData, void, unknown> {
    const stream = await this.client.generateStream({
      model,
      prompt,
      temperature,
      maxTokens,
      p: topP,
      returnLikelihoods: 'GENERATION',
    });

    let position = 0;

    for await (const chunk of stream) {
      if (chunk.eventType === 'text-generation') {
        const token = chunk.text || '';

        // Cohere doesn't provide token-level logprobs in streaming mode
        // We'll use a fallback approach: collect tokens and get logprobs after
        // For now, we'll yield tokens with estimated probabilities
        if (token) {
          yield {
            token,
            logprob: 0, // Placeholder - Cohere streaming doesn't provide individual logprobs
            probability: 1.0, // Placeholder
            position: position++,
            topAlternatives: [], // Not available in streaming mode
          };
        }
      }
    }
  }
}
