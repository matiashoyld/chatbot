'use client';

import { TokenData } from '@/lib/types';
import { formatProbability, formatLogProb, getTokenColorScheme } from '@/lib/utils/token-colors';
import { AlternativesChart } from './AlternativesChart';

interface TokenPopoverProps {
  tokenData: TokenData;
}

export function TokenPopoverContent({ tokenData }: TokenPopoverProps) {
  const colorScheme = getTokenColorScheme(tokenData.probability);

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <div className="text-xs text-muted-foreground">Token</div>
        <div className="font-mono text-sm font-medium">
          "{tokenData.token}"
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <div className="text-xs text-muted-foreground">Probability</div>
          <div className="text-sm font-semibold">
            {formatProbability(tokenData.probability)}
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-xs text-muted-foreground">Confidence</div>
          <div className="text-sm font-semibold">{colorScheme.label}</div>
        </div>
      </div>

      <div className="space-y-1">
        <div className="text-xs text-muted-foreground">Log Probability</div>
        <div className="font-mono text-sm">
          {formatLogProb(tokenData.logprob)}
        </div>
      </div>

      {tokenData.topAlternatives.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold">
            Top {tokenData.topAlternatives.length} Alternatives
          </div>
          <AlternativesChart alternatives={tokenData.topAlternatives} />
        </div>
      )}
    </div>
  );
}
