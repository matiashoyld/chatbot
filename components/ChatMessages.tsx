'use client';

import { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '@/lib/types';
import { MessageDisplay } from './MessageDisplay';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Send, Eye, EyeOff, Loader2, Trash2 } from 'lucide-react';

interface ChatMessagesProps {
  messages: ChatMessage[];
  onSendMessage: (content: string) => void;
  onClearMessages: () => void;
  isStreaming: boolean;
}

export function ChatMessages({ messages, onSendMessage, onClearMessages, isStreaming }: ChatMessagesProps) {
  const [input, setInput] = useState('');
  const [showVisualization, setShowVisualization] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isStreaming) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header with toggle */}
      <div className="flex items-center justify-between border-b p-4">
        <h2 className="text-lg font-semibold">Conversation</h2>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {showVisualization ? (
              <Eye className="h-4 w-4 text-muted-foreground" />
            ) : (
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            )}
            <Label htmlFor="visualization-toggle" className="text-sm">
              Show Tokens
            </Label>
            <Switch
              id="visualization-toggle"
              checked={showVisualization}
              onCheckedChange={setShowVisualization}
            />
          </div>
          {messages.length > 0 && !isStreaming && (
            <Button
              variant="outline"
              size="sm"
              onClick={onClearMessages}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-center text-muted-foreground">
              <div>
                <p className="text-lg">Start a conversation</p>
                <p className="text-sm">Enter a message below to begin</p>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <MessageDisplay
                key={message.id}
                message={message}
                showVisualization={showVisualization}
              />
            ))
          )}
          {isStreaming && (
            <div className="flex items-center gap-2 rounded-lg border bg-card p-4">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm text-muted-foreground">Assistant is typing...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="border-t p-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message... (Shift+Enter for new line)"
            className="min-h-[60px] max-h-[200px] resize-none"
            disabled={isStreaming}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isStreaming}
            className="self-end"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
        <p className="mt-2 text-xs text-muted-foreground">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
