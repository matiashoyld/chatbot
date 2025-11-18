// Maps probability to color classes for token visualization

export interface TokenColorScheme {
  bg: string;
  text: string;
  border: string;
  label: string;
}

export function getTokenColorScheme(probability: number): TokenColorScheme {
  // Very high probability (> 0.5)
  if (probability > 0.5) {
    return {
      bg: 'bg-emerald-100 dark:bg-emerald-950',
      text: 'text-emerald-900 dark:text-emerald-100',
      border: 'border-emerald-300 dark:border-emerald-700',
      label: 'Very High',
    };
  }

  // High probability (> 0.2)
  if (probability > 0.2) {
    return {
      bg: 'bg-green-100 dark:bg-green-950',
      text: 'text-green-900 dark:text-green-100',
      border: 'border-green-300 dark:border-green-700',
      label: 'High',
    };
  }

  // Medium probability (> 0.05)
  if (probability > 0.05) {
    return {
      bg: 'bg-yellow-100 dark:bg-yellow-950',
      text: 'text-yellow-900 dark:text-yellow-100',
      border: 'border-yellow-300 dark:border-yellow-700',
      label: 'Medium',
    };
  }

  // Low probability (> 0.01)
  if (probability > 0.01) {
    return {
      bg: 'bg-orange-100 dark:bg-orange-950',
      text: 'text-orange-900 dark:text-orange-100',
      border: 'border-orange-300 dark:border-orange-700',
      label: 'Low',
    };
  }

  // Very low probability (<= 0.01)
  return {
    bg: 'bg-red-100 dark:bg-red-950',
    text: 'text-red-900 dark:text-red-100',
    border: 'border-red-300 dark:border-red-700',
    label: 'Very Low',
  };
}

export function formatProbability(probability: number): string {
  return `${(probability * 100).toFixed(2)}%`;
}

export function formatLogProb(logprob: number): string {
  return logprob.toFixed(4);
}
