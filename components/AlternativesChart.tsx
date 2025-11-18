'use client';

import { TokenAlternative } from '@/lib/types';
import { formatProbability } from '@/lib/utils/token-colors';

interface AlternativesChartProps {
  alternatives: TokenAlternative[];
}

export function AlternativesChart({ alternatives }: AlternativesChartProps) {
  if (alternatives.length === 0) {
    return (
      <div className="text-sm text-muted-foreground">
        No alternatives available
      </div>
    );
  }

  const maxProbability = Math.max(...alternatives.map(a => a.probability));

  return (
    <div className="space-y-1.5">
      {alternatives.map((alt, index) => {
        const percentage = (alt.probability / maxProbability) * 100;

        return (
          <div key={index} className="space-y-0.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-medium">
                {index + 1}. "{alt.token}"
              </span>
              <span className="text-muted-foreground">
                {formatProbability(alt.probability)}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
