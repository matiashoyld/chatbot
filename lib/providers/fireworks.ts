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
    let chunkCount = 0;

    for await (const chunk of stream) {
      chunkCount++;
      const choice = chunk.choices[0];

      console.log(`[Fireworks] Chunk ${chunkCount}: hasChoice=${!!choice}, hasLogprobs=${!!choice?.logprobs}, text="${choice?.text?.substring(0, 20)}"`);

      if (!choice) {
        console.log(`[Fireworks] Chunk ${chunkCount}: Skipped - no choice`);
        continue;
      }

      const token = choice.text;
      if (!token) {
        console.log(`[Fireworks] Chunk ${chunkCount}: Skipped - no token text`);
        continue;
      }

      // Try to get logprobs, use fallback if not available
      const hasLogprobs = !!choice.logprobs;
      const tokenLogprob = choice.logprobs?.token_logprobs?.[0] ?? 0;
      const topLogprobs = choice.logprobs?.top_logprobs?.[0];

      if (!hasLogprobs) {
        console.log(`[Fireworks] Chunk ${chunkCount}: No logprobs, using fallback values`);
      }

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

    console.log(`[Fireworks] Stream ended: chunks=${chunkCount}, tokens=${position}`);
  }
}
