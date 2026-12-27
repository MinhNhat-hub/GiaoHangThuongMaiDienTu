import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '@/server/auth';
import { closeServer, startServer } from '@/server/index';
import {
  AppStorage,
  defaultStorage,
  getNormalizedCodePointLength,
} from '@/server/storage';
import type { UserProfile } from '@/types/api';

const NFC_O_CIRCUMFLEX_DOT = '\u1ed9';
const NFD_O_CIRCUMFLEX_DOT = 'o\u0302\u0323';
const EMOJI = '\u{1F600}';

const adminActor: UserProfile = {
  id: 'usr_admin_1',
  email: 'admin@store.vn',
  fullName: 'Store Administrator',
  role: 'Admin',
};

const customerActor: UserProfile = {
  id: 'usr_cust_1',
  email: 'customer@example.com',
  fullName: 'Tran Thi Khach',
  role: 'Customer',
};

let server: http.Server;
let baseUrl: string;

async function postJson(path: string, body: unknown, token?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  const json = await res.json();
  return { status: res.status, json };
}

async function registerAndGetCustomerToken(): Promise<string> {
  const { status, json } = await postJson('/auth/register', {
    email: 'order.unicode.customer@example.com',
    password: 'Password123',
    fullName: 'Order Customer',
    phoneNumber: '0912345678',
  });
  expect(status).toBe(201);
  return json.data.token as string;
}

describe('Server Unicode code-point length validation', () => {
  beforeAll(async () => {
    server = await startServer(0);
    const addr = server.address();
    if (addr && typeof addr !== 'string') {
      baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
    }
  });

  afterAll(async () => {
    await closeServer(server);
  });

  beforeEach(() => {
    defaultStorage.reset();
  });

  // SRS: DI-2, section 4.2
  it('counts NFC, NFD, and surrogate-pair emoji by Unicode code points', () => {
    expect(getNormalizedCodePointLength(NFC_O_CIRCUMFLEX_DOT)).toBe(1);
    expect(getNormalizedCodePointLength(NFD_O_CIRCUMFLEX_DOT)).toBe(1);
    expect(getNormalizedCodePointLength(EMOJI)).toBe(1);
    expect(getNormalizedCodePointLength(NFD_O_CIRCUMFLEX_DOT.repeat(100))).toBe(100);
    expect(getNormalizedCodePointLength(EMOJI.repeat(100))).toBe(100);
  });

  // SRS: DI-2, section 4.2
  it('validates registration fullName with NFC, NFD, emoji, and outer whitespace via HTTP', async () => {
    const acceptedCases = [
      { email: 'reg-nfc@example.com', fullName: NFC_O_CIRCUMFLEX_DOT.repeat(100) },
      { email: 'reg-nfd@example.com', fullName: NFD_O_CIRCUMFLEX_DOT.repeat(100) },
      { email: 'reg-emoji@example.com', fullName: EMOJI.repeat(100) },
      { email: 'reg-padded@example.com', fullName: `  ${'a'.repeat(100)}  ` },
    ];

    for (const testCase of acceptedCases) {
      const { status } = await postJson('/auth/register', {
        email: testCase.email,
        password: 'Password123',
        fullName: testCase.fullName,
        phoneNumber: '0912345678',
      });
      expect(status).toBe(201);
    }

    const rejectedCases = [
      { email: 'reg-overflow-ascii@example.com', fullName: 'a'.repeat(101) },
      { email: 'reg-overflow-nfd@example.com', fullName: NFD_O_CIRCUMFLEX_DOT.repeat(101) },
      { email: 'reg-overflow-emoji@example.com', fullName: EMOJI.repeat(101) },
    ];

    for (const testCase of rejectedCases) {
      const { status, json } = await postJson('/auth/register', {
        email: testCase.email,
        password: 'Password123',
        fullName: testCase.fullName,
        phoneNumber: '0912345678',
      });
      expect(status).toBe(400);
      expect(json.error.code).toBe('VALIDATION_FAILED');
    }
  });

  // SRS: FR-55, section 4.2
  it('preserves password whitespace and counts NFC code points during registration', async () => {
    const acceptedPasswords = [
      { email: 'pw-spaces-min@example.com', password: '  abcd  ' },
      { email: 'pw-emoji-min@example.com', password: EMOJI.repeat(8) },
      { email: 'pw-emoji-max@example.com', password: EMOJI.repeat(64) },
      { email: 'pw-nfd-min@example.com', password: NFD_O_CIRCUMFLEX_DOT.repeat(8) },
      { email: 'pw-nfd-max@example.com', password: NFD_O_CIRCUMFLEX_DOT.repeat(64) },
    ];

    for (const testCase of acceptedPasswords) {
      const { status } = await postJson('/auth/register', {
        email: testCase.email,
        password: testCase.password,
        fullName: 'Nguyen Van A',
        phoneNumber: '0912345678',
      });
      expect(status).toBe(201);
    }

    const loginNfdMinWithNfc = await postJson('/auth/login', {
      email: 'pw-nfd-min@example.com',
      password: NFC_O_CIRCUMFLEX_DOT.repeat(8),
    });
    expect(loginNfdMinWithNfc.status).toBe(200);

    const loginNfdMaxWithNfc = await postJson('/auth/login', {
      email: 'pw-nfd-max@example.com',
      password: NFC_O_CIRCUMFLEX_DOT.repeat(64),
    });
    expect(loginNfdMaxWithNfc.status).toBe(200);

    const rejectedPasswords = [
      { email: 'pw-spaces-short@example.com', password: '  abc  ' },
      { email: 'pw-spaces-only@example.com', password: '        ' },
      { email: 'pw-emoji-short@example.com', password: EMOJI.repeat(7) },
      { email: 'pw-emoji-long@example.com', password: EMOJI.repeat(65) },
      { email: 'pw-nfd-short@example.com', password: NFD_O_CIRCUMFLEX_DOT.repeat(7) },
      { email: 'pw-nfd-long@example.com', password: NFD_O_CIRCUMFLEX_DOT.repeat(65) },
      { email: 'pw-spaces-overflow@example.com', password: `  ${'a'.repeat(63)}` },
    ];

    for (const testCase of rejectedPasswords) {
      const { status, json } = await postJson('/auth/register', {
        email: testCase.email,
        password: testCase.password,
        fullName: 'Nguyen Van A',
        phoneNumber: '0912345678',
      });
      expect(status).toBe(400);
      expect(json.error.code).toBe('VALIDATION_FAILED');
    }
  });

  // SRS: SEC-10
  it('normalizes passwords to NFC when hashing and verifying across NFC and NFD forms', () => {
    const nfcPassword = 'M\u1eadtkh\u1ea9u123';
    const nfdPassword = 'Ma\u0302\u0323tkha\u0302\u0309u123';
    expect(nfcPassword).not.toBe(nfdPassword);

    const hashFromNfc = hashPassword(nfcPassword);
    expect(verifyPassword(nfcPassword, hashFromNfc)).toBe(true);
    expect(verifyPassword(nfdPassword, hashFromNfc)).toBe(true);
    expect(verifyPassword('WrongPassword1', hashFromNfc)).toBe(false);

    const hashFromNfd = hashPassword(nfdPassword);
    expect(verifyPassword(nfdPassword, hashFromNfd)).toBe(true);
    expect(verifyPassword(nfcPassword, hashFromNfd)).toBe(true);

    expect(verifyPassword(null as unknown as string, hashFromNfc)).toBe(false);
    expect(verifyPassword(12345 as unknown as string, hashFromNfc)).toBe(false);
  });

  // SRS: DI-2, section 4.2
  it('validates order recipientName and deliveryAddress by trimmed NFC code points via HTTP', async () => {
    const token = await registerAndGetCustomerToken();
    const items = [{ productId: 'prd_1', quantity: 1 }];

    const okRes = await postJson(
      '/orders',
      {
        recipientName: `  ${NFD_O_CIRCUMFLEX_DOT.repeat(50)}${EMOJI.repeat(50)}  `,
        recipientPhone: '0912345678',
        deliveryAddress: `  ${NFD_O_CIRCUMFLEX_DOT.repeat(127)}${EMOJI.repeat(128)}  `,
        items,
      },
      token
    );
    expect(okRes.status).toBe(201);

    const badName = await postJson(
      '/orders',
      {
        recipientName: EMOJI.repeat(101),
        recipientPhone: '0912345678',
        deliveryAddress: '123 Le Loi',
        items,
      },
      token
    );
    expect(badName.status).toBe(400);

    const badAddress = await postJson(
      '/orders',
      {
        recipientName: 'Nguyen Van B',
        recipientPhone: '0912345678',
        deliveryAddress: EMOJI.repeat(256),
        items,
      },
      token
    );
    expect(badAddress.status).toBe(400);
  });

  // SRS: FR-32, FR-37, FR-50, DI-2, section 4.2
  it('validates storage free-text fields for issue resolution, return notes, and rejection reason', () => {
    const storage = new AppStorage();
    const ok500 = `  ${NFD_O_CIRCUMFLEX_DOT.repeat(250)}${EMOJI.repeat(250)}  `;
    const bad501 = `${NFD_O_CIRCUMFLEX_DOT.repeat(250)}${EMOJI.repeat(251)}`;

    const unresolved = storage.listIssues({ resolved: false }).items[0];
    expect(unresolved).toBeDefined();
    expect(() =>
      storage.resolveIssue(unresolved.id, { resolutionNotes: bad501 }, adminActor)
    ).toThrow();
    expect(
      storage.resolveIssue(unresolved.id, { resolutionNotes: ok500 }, adminActor).resolved
    ).toBe(true);

    const order = storage.createOrder(
      {
        recipientName: EMOJI.repeat(100),
        recipientPhone: '0912345678',
        deliveryAddress: EMOJI.repeat(255),
        items: [{ productId: 'prd_1', quantity: 1 }],
      },
      customerActor
    );
    const deliveredAt = new Date().toISOString();
    order.status = 'DELIVERED';
    order.history = [
      ...(order.history ?? []),
      {
        id: 'hist_delivered_unicode',
        oldStatus: 'DELIVERING',
        newStatus: 'DELIVERED',
        changedBy: adminActor.id,
        changedByName: adminActor.fullName,
        changedByEmail: adminActor.email,
        changedAt: deliveredAt,
      },
    ];

    expect(() =>
      storage.submitReturn(
        { orderId: order.id, reason: 'OTHER', notes: bad501 },
        customerActor
      )
    ).toThrow();

    const createdReturn = storage.submitReturn(
      { orderId: order.id, reason: 'OTHER', notes: ok500 },
      customerActor
    );
    expect(createdReturn.status).toBe('PENDING_APPROVAL');

    expect(() =>
      storage.reviewReturn(
        createdReturn.id,
        { action: 'REJECT', rejectionReason: bad501 },
        adminActor
      )
    ).toThrow();

    const rejected = storage.reviewReturn(
      createdReturn.id,
      { action: 'REJECT', rejectionReason: ok500 },
      adminActor
    );
    expect(rejected.status).toBe('REJECTED');
  });
});
