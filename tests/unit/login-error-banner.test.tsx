import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoginPage } from '@/features/auth/LoginPage';
import { TEST_IDS } from '@/constants/test-ids';

describe('login error banner behavior', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // SRS: FR-59
  it('test_shows_error_banner_when_password_is_empty_or_whitespace_with_email_present', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByTestId(TEST_IDS.AUTH.LOGIN_EMAIL_INPUT), 'cust@example.com');
    await user.click(screen.getByTestId(TEST_IDS.AUTH.LOGIN_SUBMIT_BUTTON));

    expect(screen.getByTestId(TEST_IDS.AUTH.LOGIN_PASSWORD_ERROR)).toBeVisible();
    expect(screen.getByTestId(TEST_IDS.COMMON.ERROR_BANNER)).toBeVisible();

    await user.type(screen.getByTestId(TEST_IDS.AUTH.LOGIN_PASSWORD_INPUT), '        ');
    await user.click(screen.getByTestId(TEST_IDS.AUTH.LOGIN_SUBMIT_BUTTON));

    expect(screen.getByTestId(TEST_IDS.AUTH.LOGIN_PASSWORD_ERROR)).toBeVisible();
    expect(screen.getByTestId(TEST_IDS.COMMON.ERROR_BANNER)).toBeVisible();
  });

  // SRS: FR-59, SEC-11
  it('test_renders_identical_error_banner_text_across_different_rejected_login_attempts', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: false,
            data: null,
            error: { code: 'INVALID_CREDENTIALS', message: 'Email hoặc mật khẩu không đúng.' },
            trace_id: 'trace_first_111',
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: false,
            data: null,
            error: { code: 'INVALID_CREDENTIALS', message: 'Email hoặc mật khẩu không đúng.' },
            trace_id: 'trace_second_222',
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        )
      );

    render(
      <MemoryRouter initialEntries={['/']}>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByTestId(TEST_IDS.AUTH.LOGIN_EMAIL_INPUT), 'unknown@example.com');
    await user.type(screen.getByTestId(TEST_IDS.AUTH.LOGIN_PASSWORD_INPUT), 'WrongPass123');
    await user.click(screen.getByTestId(TEST_IDS.AUTH.LOGIN_SUBMIT_BUTTON));

    await waitFor(() => {
      expect(screen.getByTestId(TEST_IDS.COMMON.ERROR_BANNER)).toBeVisible();
    });
    const firstBannerText = screen.getByTestId(TEST_IDS.COMMON.ERROR_BANNER).textContent;

    await user.clear(screen.getByTestId(TEST_IDS.AUTH.LOGIN_EMAIL_INPUT));
    await user.type(screen.getByTestId(TEST_IDS.AUTH.LOGIN_EMAIL_INPUT), 'cust@example.com');
    await user.click(screen.getByTestId(TEST_IDS.AUTH.LOGIN_SUBMIT_BUTTON));

    await waitFor(() => {
      expect(screen.getByTestId(TEST_IDS.COMMON.ERROR_BANNER)).toBeVisible();
    });
    const secondBannerText = screen.getByTestId(TEST_IDS.COMMON.ERROR_BANNER).textContent;

    expect(firstBannerText).toBe(secondBannerText);
    expect(firstBannerText).not.toContain('trace_');
  });
});
