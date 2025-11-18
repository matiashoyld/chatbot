import OpenAI from 'openai';
import { TokenData } from '../types';
import { BaseProvider } from './types';

export class TogetherProvider implements BaseProvider {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({
      apiKey,
      baseURL: 'https://api.together.xyz/v1',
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
      echo: false,
    });

    let position = 0;
    let chunkCount = 0;

    for await (const chunk of stream) {
      chunkCount++;
      const choice = chunk.choices[0];

      if (!choice) {
        console.log(`Together chunk ${chunkCount}: no choice`);
        continue;
      }

      if (!choice.logprobs) {
        console.log(`Together chunk ${chunkCount}: no logprobs, text="${choice.text}"`);
        continue;
      }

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

    console.log(`Together: Stream ended. Total chunks: ${chunkCount}, tokens yielded: ${position}`);
  }
}
