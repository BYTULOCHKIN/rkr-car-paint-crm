'use client';

import { Drawer } from '@base-ui/react/drawer';
import { createContext, useContext, type ReactElement } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

const AlertContext = createContext(false);

interface ResponsiveDialogProps extends Drawer.Root.Props {
  alert?: boolean;
}

/** One primitive across breakpoints keeps open forms mounted when the viewport changes. */
export function ResponsiveDialog({
  alert = false,
  onOpenChange,
  disablePointerDismissal,
  ...props
}: ResponsiveDialogProps): ReactElement {
  const mobile = useIsMobile();
  return (
    <AlertContext value={alert}>
      <Drawer.Root
        {...props}
        swipeDirection='down'
        disablePointerDismissal={alert || disablePointerDismissal}
        onOpenChange={(open, details) => {
          if (details.reason === 'swipe' && (!mobile || alert)) {
            details.cancel();
            return;
          }
          onOpenChange?.(open, details);
        }}
      />
    </AlertContext>
  );
}

export interface ResponsiveDialogContentProps extends Drawer.Popup.Props {
  showCloseButton?: boolean;
  presentation?: 'dialog' | 'sheet';
  contentLayout?: 'scroll' | 'fixed';
}

export function ResponsiveDialogContent({
  children,
  className,
  showCloseButton = true,
  presentation = 'dialog',
  contentLayout = 'scroll',
  initialFocus,
  ...props
}: ResponsiveDialogContentProps): ReactElement {
  const mobile = useIsMobile();
  const alert = useContext(AlertContext);
  return (
    <Drawer.VirtualKeyboardProvider>
      <Drawer.Portal>
        <Drawer.Backdrop
          data-crm-dialog-backdrop
          className='fixed inset-0 isolate z-50 bg-black/10 supports-backdrop-filter:backdrop-blur-xs'
        />
        <Drawer.Viewport
          data-crm-drawer-viewport
          className='pointer-events-none fixed inset-0 z-50'
        >
          <Drawer.Popup
            data-slot={alert ? 'alert-dialog-content' : 'dialog-content'}
            data-crm-responsive-overlay
            data-crm-dialog={presentation === 'dialog' ? '' : undefined}
            data-crm-alert-dialog={alert ? '' : undefined}
            data-base-ui-swipe-ignore={!mobile || alert ? '' : undefined}
            role={alert ? 'alertdialog' : 'dialog'}
            initialFocus={initialFocus ?? (mobile ? undefined : true)}
            className={cn('pointer-events-auto', className)}
            {...props}
          >
            <div data-crm-drawer-handle aria-hidden='true' />
            <Drawer.Content
              className='contents'
              data-crm-drawer-scroll-content={contentLayout === 'scroll' ? '' : undefined}
            >
              {children}
            </Drawer.Content>
            {showCloseButton && (
              <Drawer.Close
                render={
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon-sm'
                    className='absolute top-2 right-2'
                  />
                }
              >
                <Icons.close aria-hidden />
                <span className='sr-only'>Закрити діалог</span>
              </Drawer.Close>
            )}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.VirtualKeyboardProvider>
  );
}
