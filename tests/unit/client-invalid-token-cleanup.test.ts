import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_CHANGE_EVENT, apiClient } from '@/api/client';
import type { UserProfile } from '@/types/api';

const sampleUser: UserProfile = {
  id: 'usr_1',
  email: 'cust@example.com',
  fullName: 'Le Thi Khach',
  role: 'Customer',
};

describe('Client invalid stored token cleanup', () => {
  afterEach(() => {
    apiClient.clearToken();
    vi.restoreAllMocks();
  });

  // SRS: SEC-1
  it('clears session without throwing when stored token contains non-ASCII characters', async () => {
    localStorage.setItem('auth_token', 'token_tiếng_việt');
    apiClient.setUser(sampleUser);
    const authChangeSpy = vi.fn();
    window.addEventListener(AUTH_CHANGE_EVENT, authChangeSpy);

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: { code: 'UNAUTHORIZED', message: 'Chưa đăng nhập.' },
          trace_id: 'trace_non_ascii',
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    );

    await expect(apiClient.listOrders()).rejects.toThrow();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const sentHeaders = fetchSpy.mock.calls[0][1]?.headers as Headers;
    expect(sentHeaders.has('Authorization')).toBe(false);
    expect(localStorage.getItem('auth_token')).toBeNull();
    expect(apiClient.getUser()).toBeNull();
    expect(authChangeSpy).toHaveBeenCalledTimes(1);

    window.removeEventListener(AUTH_CHANGE_EVENT, authChangeSpy);
  });

  // SRS: SEC-1
  it('clears session when stored token is empty string and server responds 401', async () => {
    localStorage.setItem('auth_token', '');
    apiClient.setUser(sampleUser);
    const authChangeSpy = vi.fn();
    window.addEventListener(AUTH_CHANGE_EVENT, authChangeSpy);

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: { code: 'UNAUTHORIZED', message: 'Chưa đăng nhập.' },
          trace_id: 'trace_empty',
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    );

    await expect(apiClient.listOrders()).rejects.toThrow();
    expect(localStorage.getItem('auth_token')).toBeNull();
    expect(apiClient.getUser()).toBeNull();
    expect(authChangeSpy).toHaveBeenCalledTimes(1);

    window.removeEventListener(AUTH_CHANGE_EVENT, authChangeSpy);
  });
});
