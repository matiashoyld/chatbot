'use client';

import { ChatMessage } from '@/lib/types';
import { Token } from './Token';
import { cn } from '@/lib/utils';

interface MessageDisplayProps {
  message: ChatMessage;
  showVisualization: boolean;
}

export function MessageDisplay({ message, showVisualization }: MessageDisplayProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className={cn(
        'flex w-full gap-3 rounded-lg p-4',
        isUser ? 'bg-muted/50' : 'bg-card border'
      )}
    >
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">
            {isUser ? 'You' : 'Assistant'}
          </span>
          <span className="text-xs text-muted-foreground">
            {new Date(message.timestamp).toLocaleTimeString()}
          </span>
        </div>

        {isUser || !showVisualization || !message.tokens ? (
          // Normal text display
          <div className="whitespace-pre-wrap break-words text-sm">
            {message.content}
          </div>
        ) : (
          // Token visualization display
          <div className="flex flex-wrap gap-1 leading-relaxed">
            {message.tokens.map((tokenData) => (
              <Token key={tokenData.position} tokenData={tokenData} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
