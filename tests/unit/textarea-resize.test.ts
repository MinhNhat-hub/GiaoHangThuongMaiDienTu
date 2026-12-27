import { describe, expect, it } from 'vitest';
import { resizeTextarea } from '@/utils/textarea';

describe('resizeTextarea helper', () => {
  // SRS: none, technical test
  it('sets height to scrollHeight when below the maximum cap', () => {
    const textarea = document.createElement('textarea');
    Object.defineProperty(textarea, 'scrollHeight', { value: 96, configurable: true });

    resizeTextarea(textarea);

    expect(textarea.style.height).toBe('96px');
  });

  // SRS: none, technical test
  it('includes vertical border height for border-box textareas', () => {
    const textarea = document.createElement('textarea');
    Object.defineProperty(textarea, 'scrollHeight', { value: 96, configurable: true });
    Object.defineProperty(textarea, 'offsetHeight', { value: 42, configurable: true });
    Object.defineProperty(textarea, 'clientHeight', { value: 40, configurable: true });

    resizeTextarea(textarea);

    expect(textarea.style.height).toBe('98px');
  });

  // SRS: none, technical test
  it('clamps height to the maximum cap when content overflows', () => {
    const textarea = document.createElement('textarea');
    Object.defineProperty(textarea, 'scrollHeight', { value: 420, configurable: true });

    resizeTextarea(textarea, 192);

    expect(textarea.style.height).toBe('192px');
  });

  // SRS: none, technical test
  it('shrinks height back when content becomes shorter', () => {
    const textarea = document.createElement('textarea');
    Object.defineProperty(textarea, 'scrollHeight', { value: 180, configurable: true });
    resizeTextarea(textarea);
    expect(textarea.style.height).toBe('180px');

    Object.defineProperty(textarea, 'scrollHeight', { value: 40, configurable: true });
    resizeTextarea(textarea);
    expect(textarea.style.height).toBe('40px');
  });

  // SRS: none, technical test
  it('keeps height as auto when scrollHeight is zero', () => {
    const textarea = document.createElement('textarea');
    Object.defineProperty(textarea, 'scrollHeight', { value: 0, configurable: true });

    resizeTextarea(textarea);

    expect(textarea.style.height).toBe('auto');
  });
});
