'use client';

import { TokenData } from '@/lib/types';
import { getTokenColorScheme } from '@/lib/utils/token-colors';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { TokenPopoverContent } from './TokenPopover';
import { motion } from 'framer-motion';

interface TokenProps {
  tokenData: TokenData;
}

export function Token({ tokenData }: TokenProps) {
  const colorScheme = getTokenColorScheme(tokenData.probability);

  // Handle undefined/null tokens
  if (!tokenData.token) {
    return null;
  }

  // Visualize whitespace
  const displayToken = tokenData.token
    .replace(/ /g, '·')
    .replace(/\n/g, '↵')
    .replace(/\t/g, '→');

  return (
    <Popover>
      <PopoverTrigger asChild>
        <motion.span
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.15 }}
          className={cn(
            'inline-block cursor-pointer rounded border px-1.5 py-0.5 font-mono text-sm transition-all hover:scale-105 hover:shadow-sm',
            colorScheme.bg,
            colorScheme.text,
            colorScheme.border
          )}
        >
          {displayToken}
        </motion.span>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <TokenPopoverContent tokenData={tokenData} />
      </PopoverContent>
    </Popover>
  );
}
