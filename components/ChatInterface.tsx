'use client';

import { useState, useEffect } from 'react';
import { ProviderId, ChatMessage, TokenData } from '@/lib/types';
import { getModelsByProvider } from '@/lib/models/model-catalog';
import { ProviderSelector } from './ProviderSelector';
import { ModelSelector } from './ModelSelector';
import { ConfigPanel } from './ConfigPanel';
import { ChatMessages } from './ChatMessages';

export function ChatInterface() {
  const [provider, setProvider] = useState<ProviderId>('openai');
  const [model, setModel] = useState('');
  const [temperature, setTemperature] = useState(1.0);
  const [maxTokens, setMaxTokens] = useState(100);
  const [topP, setTopP] = useState(1.0);
  const [logprobs, setLogprobs] = useState(5);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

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

  const handleClearMessages = () => {
    setMessages([]);
  };

  const handleSendMessage = async (content: string) => {
    // Add user message
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsStreaming(true);

    try {
      const response = await fetch('/api/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          model,
          prompt: content,
          temperature,
          maxTokens,
          topP,
          logprobs: Math.min(logprobs, maxLogprobs),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body');
      }

      let buffer = '';
      const tokens: TokenData[] = [];
      let assistantMessageId = `assistant-${Date.now()}`;

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);

            if (data === '[DONE]') {
              // Add assistant message with tokens
              const assistantMessage: ChatMessage = {
                id: assistantMessageId,
                role: 'assistant',
                content: tokens.map((t) => t.token).join(''),
                tokens,
                timestamp: Date.now(),
              };
              setMessages((prev) => [...prev, assistantMessage]);
              setIsStreaming(false);
              return;
            }

            try {
              const tokenData: TokenData = JSON.parse(data);
              tokens.push(tokenData);
            } catch (e) {
              console.error('Failed to parse token data:', e);
            }
          }
        }
      }

      setIsStreaming(false);
    } catch (err) {
      console.error('Error streaming:', err);
      setIsStreaming(false);
    }
  };

  return (
    <div className="mx-auto flex h-screen max-w-[1800px] gap-6 p-4 md:p-8">
      {/* Left Column: Chat */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-lg border bg-card">
        <ChatMessages
          messages={messages}
          onSendMessage={handleSendMessage}
          onClearMessages={handleClearMessages}
          isStreaming={isStreaming}
        />
      </div>

      {/* Right Column: Config */}
      <div className="w-80 space-y-6 overflow-y-auto">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Token Visualizer</h1>
          <p className="text-sm text-muted-foreground">
            Interactive token probability visualization
          </p>
        </div>

        {/* Model Selection */}
        <div className="space-y-4 rounded-lg border p-4">
          <h2 className="font-semibold">Model Selection</h2>
          <ProviderSelector value={provider} onChange={setProvider} />
          <ModelSelector provider={provider} value={model} onChange={setModel} />
        </div>

        {/* Configuration */}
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

        {/* Legend */}
        <div className="rounded-lg border bg-card p-4">
          <h3 className="mb-3 text-sm font-semibold">Color Legend</h3>
          <div className="space-y-2 text-xs">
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
            Toggle "Show Tokens" to see visualization
          </p>
        </div>
      </div>
    </div>
  );
}
