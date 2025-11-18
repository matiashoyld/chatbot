import { NextRequest } from 'next/server';
import { OpenAIProvider } from '@/lib/providers/openai';
import { TogetherProvider } from '@/lib/providers/together';
import { FireworksProvider } from '@/lib/providers/fireworks';
import { DeepInfraProvider } from '@/lib/providers/deepinfra';
import { CohereProvider } from '@/lib/providers/cohere';
import { BaseProvider } from '@/lib/providers/types';
import { ProviderId } from '@/lib/types';

export const runtime = 'edge';

function getProvider(providerId: ProviderId): BaseProvider {
  switch (providerId) {
    case 'openai':
      const openaiKey = process.env.OPENAI_API_KEY;
      if (!openaiKey) throw new Error('OPENAI_API_KEY not configured');
      return new OpenAIProvider(openaiKey);

    case 'together':
      const togetherKey = process.env.TOGETHER_API_KEY;
      if (!togetherKey) throw new Error('TOGETHER_API_KEY not configured');
      return new TogetherProvider(togetherKey);

    case 'fireworks':
      const fireworksKey = process.env.FIREWORKS_API_KEY;
      if (!fireworksKey) throw new Error('FIREWORKS_API_KEY not configured');
      return new FireworksProvider(fireworksKey);

    case 'deepinfra':
      const deepinfraKey = process.env.DEEPINFRA_API_KEY;
      if (!deepinfraKey) throw new Error('DEEPINFRA_API_KEY not configured');
      return new DeepInfraProvider(deepinfraKey);

    case 'cohere':
      const cohereKey = process.env.COHERE_API_KEY;
      if (!cohereKey) throw new Error('COHERE_API_KEY not configured');
      return new CohereProvider(cohereKey);

    default:
      throw new Error(`Unknown provider: ${providerId}`);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      provider,
      model,
      prompt,
      temperature = 1.0,
      maxTokens = 100,
      topP = 1.0,
      logprobs = 5,
    } = body;

    if (!provider || !model || !prompt) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: provider, model, or prompt' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[API] Request: provider=${provider}, model=${model}, prompt="${prompt.substring(0, 50)}...", temp=${temperature}, maxTokens=${maxTokens}, logprobs=${logprobs}`);

    const providerInstance = getProvider(provider);

    // Create a ReadableStream for Server-Sent Events
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        try {
          const generator = providerInstance.streamCompletion(
            model,
            prompt,
            temperature,
            maxTokens,
            topP,
            logprobs
          );

          let tokenCount = 0;
          for await (const tokenData of generator) {
            tokenCount++;
            const data = JSON.stringify(tokenData);
            controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          }

          console.log(`[API] Completed: provider=${provider}, tokens=${tokenCount}`);

          // Send done signal
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          console.error(`[API] Error: provider=${provider}, error=${errorMessage}`);
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: errorMessage })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
