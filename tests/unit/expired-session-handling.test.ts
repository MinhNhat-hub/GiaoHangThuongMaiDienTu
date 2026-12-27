import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_CHANGE_EVENT, apiClient } from '@/api/client';
import { realtimeClient } from '@/realtime/event-client';
import type { UserProfile } from '@/types/api';

const sampleUser: UserProfile = {
  id: 'usr_1',
  email: 'cust@example.com',
  fullName: 'Le Thi Khach',
  role: 'Customer',
};

class FakeEventSource {
  static instances: FakeEventSource[] = [];
  onopen: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onmessage: ((event: MessageEvent<string>) => void) | null = null;
  closed = false;

  constructor(_url: string, _init?: EventSourceInit) {
    FakeEventSource.instances.push(this);
  }

  addEventListener(_type: string, _listener: EventListener): void {}

  close(): void {
    this.closed = true;
  }
}

describe('Expired session cleanup and realtime error throttling', () => {
  afterEach(() => {
    realtimeClient.disconnect();
    apiClient.clearToken();
    FakeEventSource.instances = [];
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  // SRS: SEC-1
  it('test_clears_session_and_emits_auth_change_when_protected_request_returns_401', async () => {
    apiClient.setToken('expired_token');
    apiClient.setUser(sampleUser);
    const authChangeSpy = vi.fn();
    window.addEventListener(AUTH_CHANGE_EVENT, authChangeSpy);

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: { code: 'UNAUTHORIZED', message: 'Phiên đăng nhập đã hết hạn.' },
          trace_id: 'trace_401',
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    );

    await expect(apiClient.listOrders()).rejects.toThrow();
    expect(apiClient.getToken()).toBeNull();
    expect(apiClient.getUser()).toBeNull();
    expect(authChangeSpy).toHaveBeenCalledTimes(1);

    window.removeEventListener(AUTH_CHANGE_EVENT, authChangeSpy);
  });

  // SRS: none, technical test
  it('test_does_not_clear_existing_session_when_login_or_register_returns_401', async () => {
    apiClient.setToken('active_token');
    apiClient.setUser(sampleUser);

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: { code: 'INVALID_CREDENTIALS', message: 'Sai thông tin.' },
          trace_id: 'trace_auth',
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    );

    await expect(apiClient.login({ email: 'a@b.com', password: 'wrong' })).rejects.toThrow();
    expect(apiClient.getToken()).toBe('active_token');

    await expect(
      apiClient.register({
        fullName: 'User',
        email: 'a@b.com',
        password: 'Password123',
        phoneNumber: '0912345678',
      })
    ).rejects.toThrow();
    expect(apiClient.getToken()).toBe('active_token');
  });

  // SRS: none, technical test
  it('test_preserves_newer_session_when_stale_401_or_slow_logout_completes_later', async () => {
    apiClient.setToken('old_token');
    apiClient.setUser(sampleUser);

    let resolveStale!: (value: Response) => void;
    const stalePromise = new Promise<Response>((resolve) => {
      resolveStale = resolve;
    });
    vi.spyOn(globalThis, 'fetch').mockReturnValueOnce(stalePromise);

    const pendingOrderReq = apiClient.listOrders().catch(() => undefined);
    apiClient.setToken('fresh_token');
    apiClient.setUser(sampleUser);

    resolveStale(
      new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: { code: 'UNAUTHORIZED', message: 'Expired' },
          trace_id: 'trace_stale',
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    );
    await pendingOrderReq;

    expect(apiClient.getToken()).toBe('fresh_token');
  });

  // SRS: none, technical test
  it('test_throttles_session_checks_on_repeated_sse_errors_and_resets_on_disconnect', async () => {
    vi.stubGlobal('EventSource', FakeEventSource);
    apiClient.setToken('sse_token');
    apiClient.setUser(sampleUser);

    const checkSpy = vi.spyOn(apiClient, 'checkSession').mockResolvedValue();

    const unsubscribeFirst = realtimeClient.subscribe('order.status_changed', () => undefined);
    expect(FakeEventSource.instances).toHaveLength(1);
    const source = FakeEventSource.instances[0];

    source.onerror?.();
    await Promise.resolve();
    source.onerror?.();
    await Promise.resolve();

    expect(checkSpy).toHaveBeenCalledTimes(1);

    unsubscribeFirst();
    realtimeClient.disconnect();
    const unsubscribeSecond = realtimeClient.subscribe('order.status_changed', () => undefined);
    FakeEventSource.instances[1].onerror?.();
    await Promise.resolve();

    expect(checkSpy).toHaveBeenCalledTimes(2);
    unsubscribeSecond();
  });
});
