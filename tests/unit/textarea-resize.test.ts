import { describe, expect, it } from 'vitest';
import { resizeTextarea } from '@/utils/textarea';

describe('resizeTextarea helper', () => {
  it('sets height to scrollHeight when below the maximum cap', () => {
    const textarea = document.createElement('textarea');
    Object.defineProperty(textarea, 'scrollHeight', { value: 96, configurable: true });

    resizeTextarea(textarea);

    expect(textarea.style.height).toBe('96px');
  });

  it('clamps height to the maximum cap when content overflows', () => {
    const textarea = document.createElement('textarea');
    Object.defineProperty(textarea, 'scrollHeight', { value: 420, configurable: true });

    resizeTextarea(textarea, 192);

    expect(textarea.style.height).toBe('192px');
  });
});
