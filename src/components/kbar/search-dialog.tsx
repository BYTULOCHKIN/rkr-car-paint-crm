'use client';

import { KBarSearch, useKBar, VisualState } from 'kbar';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription
} from '@/components/animated-dialog';
import { Kbd } from '@/components/ui/kbd';
import RenderResults from './render-result';

/** Share responsive focus, dismissal and drawer gestures with the rest of the CRM. */
export function SearchDialog() {
  const { visualState, query } = useKBar((state) => ({ visualState: state.visualState }));
  const open = visualState === VisualState.animatingIn || visualState === VisualState.showing;
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) query.setVisualState(VisualState.animatingOut);
      }}
    >
      <DialogContent
        showCloseButton={false}
        contentLayout='fixed'
        onKeyDown={(event) => {
          // KBar handles result navigation on window; let these keys bubble past the popup.
          if (event.key === 'ArrowUp' || event.key === 'ArrowDown') event.preventBaseUIHandler();
        }}
        className='flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[600px]'
      >
        <DialogTitle className='sr-only'>Пошук розділу</DialogTitle>
        <DialogDescription className='sr-only'>Знайдіть розділ CRM або дію.</DialogDescription>
        <div className='shrink-0 border-b'>
          <KBarSearch
            aria-label='Пошук розділу'
            defaultPlaceholder='Пошук розділу…'
            className='placeholder:text-muted-foreground w-full border-none bg-transparent px-4 py-3.5 text-sm outline-hidden focus:ring-0 focus:outline-hidden'
          />
        </div>
        <div className='h-[400px] min-h-0 overflow-y-auto'>
          <RenderResults />
        </div>
        <div className='text-muted-foreground flex shrink-0 items-center gap-3 border-t px-3 py-2 text-xs'>
          <span className='flex items-center gap-1'>
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> переміщення
          </span>
          <span className='flex items-center gap-1'>
            <Kbd>↵</Kbd> відкрити
          </span>
          <span className='flex items-center gap-1'>
            <Kbd>esc</Kbd> закрити
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
