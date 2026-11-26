'use client';

import { useEffect, useState, type RefObject } from 'react';

// Without CSS anchor positioning, the list is placed above the trigger by hand.
export function useAnchoredPopover(trigger: RefObject<HTMLElement | null>, list: RefObject<HTMLElement | null>) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const popover = list.current;
    const button = trigger.current;
    if (!popover || !button) return;
    const anchored = CSS.supports('position-area', 'block-start');
    const onToggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === 'open';
      setOpen(isOpen);
      if (!isOpen || anchored) return;
      const rect = button.getBoundingClientRect();
      popover.style.right = `${window.innerWidth - rect.right}px`;
      popover.style.bottom = `${window.innerHeight - rect.top + 8}px`;
    };
    popover.addEventListener('toggle', onToggle);
    return () => popover.removeEventListener('toggle', onToggle);
  }, [trigger, list]);

  return open;
}
