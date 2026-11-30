'use client';

import type { ReactElement } from 'react';
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  type ResponsiveDialogContentProps
} from '@/components/responsive-dialog';
import { cn } from '@/lib/utils';

export {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogTrigger,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';

export function AlertDialog(
  props: Omit<React.ComponentProps<typeof ResponsiveDialog>, 'alert'>
): ReactElement {
  return <ResponsiveDialog {...props} alert modal />;
}

export function AlertDialogContent({
  className,
  size = 'default',
  ...props
}: Omit<ResponsiveDialogContentProps, 'presentation' | 'showCloseButton'> & {
  size?: 'default' | 'sm';
}): ReactElement {
  return (
    <ResponsiveDialogContent
      data-size={size}
      showCloseButton={false}
      className={cn(
        'group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full max-w-xs gap-4 rounded-xl bg-popover p-4 text-popover-foreground ring-1 ring-foreground/10 outline-none data-[size=default]:sm:max-w-sm',
        className
      )}
      {...props}
    />
  );
}
