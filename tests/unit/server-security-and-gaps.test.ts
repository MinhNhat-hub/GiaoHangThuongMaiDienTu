import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '@/server/auth';
import { sseManager } from '@/server/events';
import { createHttpServer } from '@/server/index';
import { createSession, initializeSessionTokens } from '@/server/router';
import { defaultStorage } from '@/server/storage';

async function loginAs(baseUrl: string, email: string, password: string): Promise<string> {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json();
  return body.data.token as string;
}

function createMockSseResponse() {
  const chunks: string[] = [];
  const handlers: Record<string, Array<() => void>> = {};
  let ended = false;
  const res = {
    get writableEnded() {
      return ended;
    },
    write: (chunk: string) => {
      chunks.push(chunk);
      return true;
    },
    on: (event: string, cb: () => void) => {
      handlers[event] = handlers[event] || [];
      handlers[event].push(cb);
      return res;
    },
    end: () => {
      ended = true;
    },
  } as unknown as http.ServerResponse;
  return { res, chunks };
}

describe('server security, validation, realtime filtering, and lifecycle gaps', () => {
  let server: http.Server;
  let baseUrl: string;

  beforeAll(async () => {
    server = createHttpServer();
    await new Promise<void>((resolve) => {
      server.listen(0, () => resolve());
    });
    const addr = server.address();
    const port = typeof addr === 'object' && addr ? addr.port : 3000;
    baseUrl = `http://localhost:${port}/api/v1`;
  });

  afterAll(async () => {
    sseManager.closeAll();
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  });

  beforeEach(() => {
    defaultStorage.reset();
    initializeSessionTokens();
    sseManager.closeAll();
  });

  // SRS: SEC-10
  it('test_hashes_and_verifies_passwords_using_adaptive_scrypt', () => {
    const hashed = hashPassword('StrongPass123!');
    expect(hashed).toContain(':');
    expect(hashed).not.toContain('StrongPass123!');
    expect(verifyPassword('StrongPass123!', hashed)).toBe(true);
    expect(verifyPassword('WrongPass123!', hashed)).toBe(false);
    expect(verifyPassword('StrongPass123!', 'malformed_hash')).toBe(false);
  });

  // SRS: SEC-9
  it('test_issues_unpredictable_tokens_and_invalidates_token_after_logout', async () => {
    const token = await loginAs(baseUrl, 'cust@example.com', 'Password123!');
    expect(token).not.toContain('usr_customer_1');

    const beforeLogout = await fetch(`${baseUrl}/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(beforeLogout.status).toBe(200);

    const logoutRes = await fetch(`${baseUrl}/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(logoutRes.status).toBe(200);

    const afterLogout = await fetch(`${baseUrl}/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(afterLogout.status).toBe(401);
  });

  // SRS: FR-52, FR-53, FR-54, FR-55, FR-56, FR-58
  it('test_validates_registration_fields_and_rejects_case_insensitive_duplicate_email', async () => {
    const missingRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: '   ', password: '   ', fullName: '  ', phoneNumber: '' }),
    });
    expect(missingRes.status).toBe(400);

    const invalidFormatRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'not-an-email',
        password: 'short',
        fullName: 'Nguyen Van Test',
        phoneNumber: '12345',
      }),
    });
    expect(invalidFormatRes.status).toBe(400);

    const longPasswordRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'valid_long@example.com',
        password: 'a'.repeat(65),
        fullName: 'Nguyen Van Test',
        phoneNumber: '0901234567',
      }),
    });
    expect(longPasswordRes.status).toBe(400);

    const dupRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: '  CUST@EXAMPLE.COM ',
        password: 'Password123!',
        fullName: 'Duplicate Customer',
        phoneNumber: '0901234567',
      }),
    });
    expect(dupRes.status).toBe(409);

    const caseLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: '  CUST@EXAMPLE.COM ', password: 'Password123!' }),
    });
    expect(caseLoginRes.status).toBe(200);
  });

  // SRS: SEC-2, SEC-4, SEC-5, SEC-6, SEC-7, SEC-8, FR-23
  it('test_enforces_role_and_ownership_boundaries_across_orders_shipments_returns_and_issues', async () => {
    const custToken = 'Bearer token_usr_customer_1';
    const shipperToken = 'Bearer token_shp_1';
    const otherShipperToken = 'Bearer token_shp_2';
    const adminToken = 'Bearer token_usr_admin_1';

    const otherCustomer = defaultStorage.createUser({
      email: 'cust_other@example.com',
      passwordHash: 'hash',
      fullName: 'Other Customer',
      phoneNumber: '0911223344',
      role: 'Customer',
    });
    const otherCustToken = `Bearer ${createSession(otherCustomer)}`;

    const otherOrderView = await fetch(`${baseUrl}/orders/ord_1`, {
      headers: { Authorization: otherCustToken },
    });
    expect(otherOrderView.status).toBe(403);

    const shipperUnassignedOrder = await fetch(`${baseUrl}/orders/ord_1`, {
      headers: { Authorization: shipperToken },
    });
    expect(shipperUnassignedOrder.status).toBe(403);

    const shipperCreateShipment = await fetch(`${baseUrl}/shipments`, {
      method: 'POST',
      headers: { Authorization: shipperToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 'ord_1', shipperId: 'shp_1' }),
    });
    expect(shipperCreateShipment.status).toBe(403);

    const otherShipperUpdate = await fetch(`${baseUrl}/shipments/shp_sum_2/status`, {
      method: 'PATCH',
      headers: { Authorization: otherShipperToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'START_DELIVERY' }),
    });
    expect(otherShipperUpdate.status).toBe(403);

    const otherShipperIssue = await fetch(`${baseUrl}/issues`, {
      method: 'POST',
      headers: { Authorization: otherShipperToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 'ord_3', issueType: 'FAILED_DELIVERY' }),
    });
    expect(otherShipperIssue.status).toBe(403);

    const custReviewReturn = await fetch(`${baseUrl}/returns/ret_1/review`, {
      method: 'PATCH',
      headers: { Authorization: custToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'APPROVE' }),
    });
    expect(custReviewReturn.status).toBe(403);

    const shipperCompleteReturn = await fetch(`${baseUrl}/returns/ret_1/complete`, {
      method: 'PATCH',
      headers: { Authorization: shipperToken },
    });
    expect(shipperCompleteReturn.status).toBe(403);

    const custMoveReturning = await fetch(`${baseUrl}/shipments/ord_6/return`, {
      method: 'POST',
      headers: { Authorization: custToken },
    });
    expect(custMoveReturning.status).toBe(403);

    const shipperConfirmReturned = await fetch(`${baseUrl}/shipments/ord_6/confirm-returned`, {
      method: 'POST',
      headers: { Authorization: shipperToken },
    });
    expect(shipperConfirmReturned.status).toBe(403);

    const custResolveIssue = await fetch(`${baseUrl}/issues/iss_1/resolve`, {
      method: 'PATCH',
      headers: { Authorization: custToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ resolutionNotes: 'Attempt' }),
    });
    expect(custResolveIssue.status).toBe(403);

    const nonReturningConfirm = await fetch(`${baseUrl}/shipments/ord_1/confirm-returned`, {
      method: 'POST',
      headers: { Authorization: adminToken },
    });
    expect(nonReturningConfirm.status).toBe(409);
  });

  // SRS: FR-23, FR-32, FR-40, BR-04, 2.0.E1, 5.0.E3, 6.0.E1
  it('test_rejects_invalid_shipment_actions_duplicate_shipments_and_invalid_return_transitions', async () => {
    const adminToken = 'Bearer token_usr_admin_1';
    const shipperToken = 'Bearer token_shp_1';
    const custToken = 'Bearer token_usr_customer_1';

    const invalidActionRes = await fetch(`${baseUrl}/shipments/shp_sum_2/status`, {
      method: 'PATCH',
      headers: { Authorization: shipperToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'UNKNOWN_ACTION' }),
    });
    expect(invalidActionRes.status).toBe(409);

    const nonPendingShipment = await fetch(`${baseUrl}/shipments`, {
      method: 'POST',
      headers: { Authorization: adminToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 'ord_2', shipperId: 'shp_1' }),
    });
    expect(nonPendingShipment.status).toBe(400);

    const invalidReasonReturn = await fetch(`${baseUrl}/returns`, {
      method: 'POST',
      headers: { Authorization: custToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 'ord_4', reason: 'CHANGED_MIND' }),
    });
    expect(invalidReasonReturn.status).toBe(400);

    const missingOtherNotes = await fetch(`${baseUrl}/returns`, {
      method: 'POST',
      headers: { Authorization: custToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 'ord_4', reason: 'OTHER', notes: '   ' }),
    });
    expect(missingOtherNotes.status).toBe(400);

    const completePendingReturn = await fetch(`${baseUrl}/returns/ret_1/complete`, {
      method: 'PATCH',
      headers: { Authorization: adminToken },
    });
    expect(completePendingReturn.status).toBe(400);

    const approveReturn = await fetch(`${baseUrl}/returns/ret_1/review`, {
      method: 'PATCH',
      headers: { Authorization: adminToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'APPROVE' }),
    });
    expect(approveReturn.status).toBe(200);

    const reReviewReturn = await fetch(`${baseUrl}/returns/ret_1/review`, {
      method: 'PATCH',
      headers: { Authorization: adminToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'REJECT', rejectionReason: 'Late' }),
    });
    expect(reReviewReturn.status).toBe(400);
  });

  // SRS: FR-47, FR-48, FR-49, SEC-2, RT-1, RT-2 (T10)
  it('test_filters_sse_events_by_admin_role_and_target_user_and_confirms_admin_lost_order', async () => {
    const adminUser = defaultStorage.findUserById('usr_admin_1')!;
    const orderOwner = defaultStorage.findUserById('usr_customer_2')!;
    const otherCustomer = defaultStorage.findUserById('usr_customer_1')!;

    const adminSse = createMockSseResponse();
    const customerSse = createMockSseResponse();
    const otherSse = createMockSseResponse();
    sseManager.addClient(adminSse.res, adminUser);
    sseManager.addClient(customerSse.res, orderOwner);
    sseManager.addClient(otherSse.res, otherCustomer);

    const adminLostRes = await fetch(`${baseUrl}/issues`, {
      method: 'POST',
      headers: { Authorization: 'Bearer token_usr_admin_1', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: 'ord_3',
        issueType: 'LOST',
        notes: 'Xác nhận mất hàng từ kho trung chuyển',
      }),
    });
    expect(adminLostRes.status).toBe(201);
    const lostBody = await adminLostRes.json();
    expect(lostBody.data.reportedBy).toBe('usr_admin_1');

    const updatedOrder = defaultStorage.findOrderById('ord_3');
    expect(updatedOrder?.status).toBe('LOST');

    sseManager.broadcast(
      'order.status_changed',
      { orderId: 'ord_3', newStatus: 'LOST' },
      orderOwner.id
    );

    const adminPayload = adminSse.chunks.join('');
    const customerPayload = customerSse.chunks.join('');
    const otherPayload = otherSse.chunks.join('');

    expect(adminPayload).toContain('event: issue.reported');
    expect(customerPayload).not.toContain('event: issue.reported');
    expect(customerPayload).toContain('event: order.status_changed');
    expect(otherPayload).not.toContain('event: order.status_changed');
  });
});
