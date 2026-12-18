export const UPCOMING_MENU_WIDTH = 220;
const ESTIMATED_MENU_HEIGHT = 136;
const VIEWPORT_PADDING = 12;

export function computeUpcomingMenuPosition(rect: DOMRect): { top: number; left: number } {
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 900;

  const left = Math.min(
    viewportWidth - UPCOMING_MENU_WIDTH - VIEWPORT_PADDING,
    Math.max(VIEWPORT_PADDING, rect.right - UPCOMING_MENU_WIDTH),
  );

  const spaceBelow = viewportHeight - rect.bottom - VIEWPORT_PADDING;
  const openAbove = spaceBelow < ESTIMATED_MENU_HEIGHT && rect.top > spaceBelow;

  const top = openAbove
    ? Math.max(VIEWPORT_PADDING, rect.top - ESTIMATED_MENU_HEIGHT - 6)
    : Math.min(viewportHeight - ESTIMATED_MENU_HEIGHT - VIEWPORT_PADDING, rect.bottom + 6);

  return { top, left };
}
