'use client';

import { useState, useEffect } from 'react';
import { ProviderId } from '@/lib/types';
import { getModelsByProvider } from '@/lib/models/model-catalog';
import { ProviderSelector } from './ProviderSelector';
import { ModelSelector } from './ModelSelector';
import { PromptInput } from './PromptInput';
import { ConfigPanel } from './ConfigPanel';
import { TokenStream } from './TokenStream';
import { Button } from './ui/button';
import { Sparkles } from 'lucide-react';

export function ChatInterface() {
  const [provider, setProvider] = useState<ProviderId>('openai');
  const [model, setModel] = useState('');
  const [prompt, setPrompt] = useState('');
  const [temperature, setTemperature] = useState(1.0);
  const [maxTokens, setMaxTokens] = useState(100);
  const [topP, setTopP] = useState(1.0);
  const [logprobs, setLogprobs] = useState(5);

  const { tokens, isStreaming, error, startStream, clearTokens, TokenDisplay } = TokenStream({});

  // Update model when provider changes
  useEffect(() => {
    const models = getModelsByProvider(provider);
    if (models.length > 0) {
      setModel(models[0].id);
      // Update max logprobs based on first model
      setLogprobs(Math.min(logprobs, models[0].maxLogprobs));
    }
  }, [provider]);

  // Get max logprobs for current model
  const currentModelInfo = getModelsByProvider(provider).find((m) => m.id === model);
  const maxLogprobs = currentModelInfo?.maxLogprobs || 5;

  const handleGenerate = () => {
    if (!prompt.trim()) {
      return;
    }

    startStream({
      provider,
      model,
      prompt,
      temperature,
      maxTokens,
      topP,
      logprobs: Math.min(logprobs, maxLogprobs),
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Base Model Token Visualizer</h1>
        <p className="text-muted-foreground">
          Interactive visualization of token probabilities from base language models
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Controls */}
        <div className="space-y-6 lg:col-span-1">
          <div className="space-y-4 rounded-lg border p-4">
            <h2 className="font-semibold">Model Selection</h2>
            <ProviderSelector value={provider} onChange={setProvider} />
            <ModelSelector provider={provider} value={model} onChange={setModel} />
          </div>

          <PromptInput
            value={prompt}
            onChange={setPrompt}
            disabled={isStreaming}
          />

          <ConfigPanel
            temperature={temperature}
            onTemperatureChange={setTemperature}
            maxTokens={maxTokens}
            onMaxTokensChange={setMaxTokens}
            topP={topP}
            onTopPChange={setTopP}
            logprobs={logprobs}
            onLogprobsChange={setLogprobs}
            maxLogprobs={maxLogprobs}
          />

          <Button
            onClick={handleGenerate}
            disabled={isStreaming || !prompt.trim() || !model}
            className="w-full"
            size="lg"
          >
            {isStreaming ? (
              <>Generating...</>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate
              </>
            )}
          </Button>
        </div>

        {/* Right Column: Token Display */}
        <div className="lg:col-span-2">
          <TokenDisplay />
        </div>
      </div>

      {/* Legend */}
      <div className="rounded-lg border bg-card p-4">
        <h3 className="mb-3 text-sm font-semibold">Color Legend</h3>
        <div className="flex flex-wrap gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded border border-emerald-300 bg-emerald-100" />
            <span>Very High ({">"} 50%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded border border-green-300 bg-green-100" />
            <span>High ({">"} 20%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded border border-yellow-300 bg-yellow-100" />
            <span>Medium ({">"} 5%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded border border-orange-300 bg-orange-100" />
            <span>Low ({">"} 1%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded border border-red-300 bg-red-100" />
            <span>Very Low (≤ 1%)</span>
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Hover over any token to see its exact probability and top alternatives
        </p>
      </div>
    </div>
  );
}
