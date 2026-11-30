'use client';

import type { ReactElement } from 'react';
import { cn } from '@/lib/utils';

interface StockItemNameProps {
  name: string;
  onOpen: () => void;
  className?: string;
}

export function StockItemName({ name, onOpen, className }: StockItemNameProps): ReactElement {
  return (
    <button
      type='button'
      title={name}
      className={cn(
        'block min-h-6 max-w-full cursor-pointer rounded-sm text-left font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring',
        className
      )}
      onClick={onOpen}
    >
      {name}
    </button>
  );
}
