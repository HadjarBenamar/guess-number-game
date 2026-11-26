/**
 * Lightweight touch drag & drop support for mobile browsers.
 * Enables dragging digits from keypad and history rows into the 4 guess slots.
 */

let activeDigit: string | null = null;
let touchBadge: HTMLDivElement | null = null;

export function initTouchDrag(): () => void {
  const handleTouchStart = (e: TouchEvent) => {
    const target = (e.target as HTMLElement)?.closest('[data-drag-digit]') as HTMLElement | null;
    if (!target) return;

    const digit = target.getAttribute('data-drag-digit');
    if (!digit || !/^[0-9]$/.test(digit)) return;

    activeDigit = digit;
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!activeDigit) return;
    const touch = e.touches[0];
    if (!touch) return;

    // Create or update touch drag indicator badge
    if (!touchBadge) {
      touchBadge = document.createElement('div');
      touchBadge.className =
        'fixed pointer-events-none z-[9999] w-10 h-10 rounded-lg bg-ink text-paper border-2 border-ink flex items-center justify-center font-black text-xl shadow-hard-3 transform -translate-x-1/2 -translate-y-1/2 scale-110 opacity-90';
      document.body.appendChild(touchBadge);
    }

    touchBadge.textContent = activeDigit;
    touchBadge.style.left = `${touch.clientX}px`;
    touchBadge.style.top = `${touch.clientY}px`;
  };

  const cleanupBadge = () => {
    activeDigit = null;
    if (touchBadge) {
      touchBadge.remove();
      touchBadge = null;
    }
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (!activeDigit) {
      cleanupBadge();
      return;
    }

    const touch = e.changedTouches[0];
    const digit = activeDigit;
    cleanupBadge();

    if (!touch) return;

    // Check if touch ended over a guess slot
    const element = document.elementFromPoint(touch.clientX, touch.clientY);
    const slotEl = element?.closest('[data-guess-slot]') as HTMLElement | null;

    if (slotEl) {
      const slotIndexStr = slotEl.getAttribute('data-guess-slot');
      if (slotIndexStr !== null) {
        const slotIndex = parseInt(slotIndexStr, 10);
        if (!isNaN(slotIndex) && slotIndex >= 0 && slotIndex <= 3) {
          window.dispatchEvent(
            new CustomEvent('gtn-digit-drop', {
              detail: { digit, slotIndex },
            }),
          );
        }
      }
    }
  };

  window.addEventListener('touchstart', handleTouchStart, { passive: true });
  window.addEventListener('touchmove', handleTouchMove, { passive: true });
  window.addEventListener('touchend', handleTouchEnd, { passive: true });
  window.addEventListener('touchcancel', cleanupBadge, { passive: true });

  return () => {
    window.removeEventListener('touchstart', handleTouchStart);
    window.removeEventListener('touchmove', handleTouchMove);
    window.removeEventListener('touchend', handleTouchEnd);
    window.removeEventListener('touchcancel', cleanupBadge);
    cleanupBadge();
  };
}
