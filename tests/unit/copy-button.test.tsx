import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CopyButton } from '@/components/common/CopyButton';

describe('CopyButton component', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  // SRS: none, technical test
  it('test_copies_text_updates_label_and_stops_click_propagation', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const parentClick = vi.fn();

    render(
      <div onClick={parentClick}>
        <CopyButton text="ORD-20261120-0001" label="Sao chép mã" />
      </div>
    );

    const button = screen.getByRole('button', { name: 'Sao chép mã' });
    await act(async () => {
      fireEvent.click(button);
      await Promise.resolve();
    });

    expect(writeText).toHaveBeenCalledWith('ORD-20261120-0001');
    expect(parentClick).not.toHaveBeenCalled();
    expect(button).toHaveTextContent('Đã chép');

    act(() => {
      vi.advanceTimersByTime(1800);
    });
    expect(button).toHaveTextContent('Sao chép mã');
  });

  // SRS: none, technical test
  it('test_ignores_empty_text_and_handles_clipboard_rejection_gracefully', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Clipboard blocked'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const { rerender } = render(<CopyButton text="" label="Sao chép" />);
    const button = screen.getByRole('button', { name: 'Sao chép' });

    await act(async () => {
      fireEvent.click(button);
      await Promise.resolve();
    });
    expect(writeText).not.toHaveBeenCalled();
    expect(button).toHaveTextContent('Sao chép');

    rerender(<CopyButton text="TRK-20261120-0002" label="Sao chép" />);
    await act(async () => {
      fireEvent.click(button);
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith('TRK-20261120-0002');
    expect(button).toHaveTextContent('Sao chép');
  });
});
