'use client';

import type { ReactElement } from 'react';
import {
  ResponsiveDialogContent,
  type ResponsiveDialogContentProps
} from '@/components/responsive-dialog';
import { cn } from '@/lib/utils';

export { ResponsiveDialog as Dialog } from '@/components/responsive-dialog';
export {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';

/** Base UI owns nested layers, focus and the end of the closing transition. */
export function DialogContent({
  children,
  className,
  showCloseButton = true,
  ...props
}: Omit<ResponsiveDialogContentProps, 'presentation'>): ReactElement {
  return (
    <ResponsiveDialogContent
      showCloseButton={showCloseButton}
      className={cn(
        'fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] gap-4 rounded-xl bg-popover p-4 text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none sm:max-w-sm',
        className
      )}
      {...props}
    >
      {children}
    </ResponsiveDialogContent>
  );
}
