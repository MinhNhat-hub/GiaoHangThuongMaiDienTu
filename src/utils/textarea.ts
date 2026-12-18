const DEFAULT_MAX_TEXTAREA_HEIGHT_PX = 192;

// Expands a textarea vertically to fit its content up to a fixed pixel cap.
export function resizeTextarea(
  element: HTMLTextAreaElement,
  maxHeightPx: number = DEFAULT_MAX_TEXTAREA_HEIGHT_PX
): void {
  element.style.height = 'auto';
  element.style.height = `${Math.min(element.scrollHeight, maxHeightPx)}px`;
}
