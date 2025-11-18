import OpenAI from 'openai';
import { TokenData } from '../types';
import { BaseProvider } from './types';

export class FireworksProvider implements BaseProvider {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({
      apiKey,
      baseURL: 'https://api.fireworks.ai/inference/v1',
    });
  }

  async *streamCompletion(
    model: string,
    prompt: string,
    temperature: number,
    maxTokens: number,
    topP: number,
    logprobs: number
  ): AsyncGenerator<TokenData, void, unknown> {
    const stream = await this.client.completions.create({
      model,
      prompt,
      temperature,
      max_tokens: maxTokens,
      top_p: topP,
      logprobs: Math.min(logprobs, 10),
      stream: true,
    });

    let position = 0;

    for await (const chunk of stream) {
      const choice = chunk.choices[0];

      if (!choice || !choice.logprobs) continue;

      const token = choice.text;
      const tokenLogprob = choice.logprobs.token_logprobs?.[0];
      const topLogprobs = choice.logprobs.top_logprobs?.[0];

      // Skip if token is undefined/null or if logprob is missing
      if (!token || tokenLogprob === null || tokenLogprob === undefined) continue;

      const topAlternatives = [];

      if (topLogprobs) {
        for (const [altToken, altLogprob] of Object.entries(topLogprobs)) {
          if (altLogprob !== null) {
            topAlternatives.push({
              token: altToken,
              logprob: altLogprob,
              probability: Math.exp(altLogprob),
            });
          }
        }
      }

      topAlternatives.sort((a, b) => b.probability - a.probability);

      yield {
        token,
        logprob: tokenLogprob,
        probability: Math.exp(tokenLogprob),
        position: position++,
        topAlternatives: topAlternatives.slice(0, 10),
      };
    }
  }
}
