import { TokenData } from '../types';

export interface StreamChunk {
  token: string;
  logprob: number;
  topLogprobs: Array<{
    token: string;
    logprob: number;
  }>;
}

export interface BaseProvider {
  streamCompletion(
    model: string,
    prompt: string,
    temperature: number,
    maxTokens: number,
    topP: number,
    logprobs: number
  ): AsyncGenerator<TokenData, void, unknown>;
}
