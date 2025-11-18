'use client';

import { useState, useCallback } from 'react';
import { TokenData, CompletionRequest } from '@/lib/types';
import { Token } from './Token';
import { Button } from './ui/button';
import { Loader2 } from 'lucide-react';

interface TokenStreamProps {
  onStreamStart?: () => void;
  onStreamEnd?: () => void;
  onError?: (error: string) => void;
}

export function TokenStream({ onStreamStart, onStreamEnd, onError }: TokenStreamProps) {
  const [tokens, setTokens] = useState<TokenData[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startStream = useCallback(
    async (request: CompletionRequest) => {
      setIsStreaming(true);
      setError(null);
      setTokens([]);
      onStreamStart?.();

      try {
        const response = await fetch('/api/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(request),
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
                setIsStreaming(false);
                onStreamEnd?.();
                return;
              }

              try {
                const tokenData: TokenData = JSON.parse(data);
                setTokens((prev) => [...prev, tokenData]);
              } catch (e) {
                console.error('Failed to parse token data:', e);
              }
            }
          }
        }

        setIsStreaming(false);
        onStreamEnd?.();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMessage);
        setIsStreaming(false);
        onError?.(errorMessage);
      }
    },
    [onStreamStart, onStreamEnd, onError]
  );

  const clearTokens = useCallback(() => {
    setTokens([]);
    setError(null);
  }, []);

  return {
    tokens,
    isStreaming,
    error,
    startStream,
    clearTokens,
    TokenDisplay: () => (
      <div className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900">
            <strong>Error:</strong> {error}
          </div>
        )}

        {tokens.length > 0 && (
          <div className="rounded-lg border bg-card p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Generated Tokens ({tokens.length})
              </span>
              {!isStreaming && (
                <Button variant="ghost" size="sm" onClick={clearTokens}>
                  Clear
                </Button>
              )}
            </div>
            <div className="flex flex-wrap gap-1 leading-relaxed">
              {tokens.map((tokenData) => (
                <Token key={tokenData.position} tokenData={tokenData} />
              ))}
              {isStreaming && (
                <Loader2 className="inline-block h-4 w-4 animate-spin text-muted-foreground" />
              )}
            </div>
          </div>
        )}

        {tokens.length === 0 && !isStreaming && !error && (
          <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
            Enter a prompt and click Generate to see tokens appear here
          </div>
        )}

        {isStreaming && tokens.length === 0 && (
          <div className="flex items-center justify-center rounded-lg border border-dashed p-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">Waiting for tokens...</span>
          </div>
        )}
      </div>
    ),
  };
}
