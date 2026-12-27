import { EventEmitter } from 'node:events';
import http from 'node:http';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { sseManager } from '@/server/events';
import { createHttpServer } from '@/server/index';
import { createSession } from '@/server/router';
import { defaultStorage } from '@/server/storage';

function mockResponse() {
  const response = Object.assign(new EventEmitter(), {
    writableEnded: false,
    write: vi.fn(() => true),
    end: vi.fn(() => { response.writableEnded = true; response.emit('close'); }),
  });
  return response as unknown as http.ServerResponse;
}

describe('authenticated event stream lifetime', () => {
  let server: http.Server;
  let baseUrl: string;
  const requests: http.ClientRequest[] = [];

  beforeAll(async () => {
    server = createHttpServer();
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address() as { port: number };
    baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
  });

  afterEach(() => {
    sseManager.closeAll();
    requests.splice(0).forEach((request) => request.destroy());
    vi.useRealTimers();
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  async function openStream(token: string, cookieToken = token, withBearer = false) {
    return new Promise<http.IncomingMessage>((resolve, reject) => {
      const request = http.get(`${baseUrl}/events`, {
        headers: {
          Cookie: `events_token=${cookieToken}`,
          ...(withBearer ? { Authorization: `Bearer ${token}` } : {}),
        },
      }, (response) => {
        response.once('data', () => resolve(response));
        response.resume();
      });
      request.once('error', reject);
      requests.push(request);
    });
  }

  // SRS: SEC-9
  it('closes every stream for the logged-out token and keeps another session of the same user', async () => {
    const user = defaultStorage.findUserById('usr_customer_1')!;
    const token = createSession(user);
    const otherToken = createSession(user);
    const [first, second, other] = await Promise.all([
      openStream(token, otherToken, true), openStream(token), openStream(otherToken),
    ]);
    const response = await fetch(`${baseUrl}/auth/logout`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}` },
    });
    expect(response.status).toBe(200);
    await expect.poll(() => first.readableEnded && second.readableEnded).toBe(true);
    expect(other.readableEnded).toBe(false);
    expect(sseManager.getClientCount()).toBe(1);
    const oldSession = await fetch(`${baseUrl}/orders`, { headers: { Authorization: `Bearer ${token}` } });
    const activeSession = await fetch(`${baseUrl}/orders`, { headers: { Authorization: `Bearer ${otherToken}` } });
    const reconnect = await fetch(`${baseUrl}/events`, { headers: { Cookie: `events_token=${token}` } });
    expect(oldSession.status).toBe(401);
    expect(activeSession.status).toBe(200);
    expect(reconnect.status).toBe(401);
  });

  // SRS: SEC-1
  it('expires a stream after only the remaining session lifetime', () => {
    vi.useFakeTimers();
    const response = mockResponse();
    const other = mockResponse();
    const user = defaultStorage.findUserById('usr_customer_1')!;
    sseManager.addClient(response, user, { token: 'expired-session', expiresAt: Date.now() + 200 });
    sseManager.addClient(other, user, { token: 'active-session', expiresAt: Date.now() + 2_000 });
    vi.advanceTimersByTime(199);
    expect(response.end).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(response.end).toHaveBeenCalledTimes(1);
    expect(other.end).not.toHaveBeenCalled();
    expect(sseManager.getClientCount()).toBe(1);
  });

  // SRS: SEC-1
  it('does not write to an expired session when the expiry callback has not run yet', () => {
    vi.useFakeTimers();
    const response = mockResponse();
    const user = defaultStorage.findUserById('usr_customer_1')!;
    sseManager.addClient(response, user, { token: 'late-expiry', expiresAt: Date.now() + 200 });
    vi.setSystemTime(Date.now() + 201);
    sseManager.broadcast('order.status_changed', { orderId: 'ord_1' }, user.id);
    expect(response.write).toHaveBeenCalledTimes(1);
    expect(response.end).toHaveBeenCalledTimes(1);
    expect(sseManager.getClientCount()).toBe(0);
  });

  // SRS: none, technical test
  it('clears expiry callbacks when a stream disconnects or all streams close', () => {
    vi.useFakeTimers();
    const response = mockResponse();
    const other = mockResponse();
    const user = defaultStorage.findUserById('usr_customer_1')!;
    sseManager.addClient(response, user, { token: 'disconnected', expiresAt: Date.now() + 200 });
    sseManager.addClient(other, user, { token: 'closing', expiresAt: Date.now() + 200 });
    expect(vi.getTimerCount()).toBe(2);
    response.emit('close');
    expect(vi.getTimerCount()).toBe(1);
    sseManager.closeAll();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(200);
    expect(response.end).not.toHaveBeenCalled();
    expect(other.end).toHaveBeenCalledTimes(1);
  });

  // SRS: none, technical test
  it('clears the expiry callback when writing to a stream fails', () => {
    vi.useFakeTimers();
    const response = mockResponse();
    const user = defaultStorage.findUserById('usr_customer_1')!;
    sseManager.addClient(response, user, { token: 'failed-stream', expiresAt: Date.now() + 200 });
    vi.mocked(response.write).mockImplementationOnce(() => { throw new Error('Connection closed'); });
    sseManager.broadcast('order.status_changed', { orderId: 'ord_1' }, user.id);
    expect(sseManager.getClientCount()).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});
