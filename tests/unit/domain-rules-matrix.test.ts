import type http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { OrderStatusCode } from '@/constants/status-map';
import { closeServer, createHttpServer } from '@/server/index';
import { AppStorage, defaultStorage } from '@/server/storage';
import type { Order, ReturnRequest, StatusHistoryEntry, UserProfile } from '@/types/api';
import { formatDateTimeVi, isWithinReturnWindow } from '@/utils/date';
import { sortStatusHistoryAsc } from '@/utils/order';
import {
  validateFreeText,
  validateOrderLines,
  validateOrderRecipient,
  validateRegisterInput,
} from '@/utils/validation';

// Builds a base registration input with valid defaults for targeted field overrides.
function validRegister(overrides: Partial<Parameters<typeof validateRegisterInput>[0]> = {}) {
  return {
    fullName: 'Nguyen Van A',
    email: 'an@gmail.com',
    password: 'Password1!',
    phoneNumber: '0912345678',
    ...overrides,
  };
}

// Builds a base recipient input with valid defaults for targeted field overrides.
function validRecipient(overrides: Partial<Parameters<typeof validateOrderRecipient>[0]> = {}) {
  return {
    recipientName: 'Nguyen Van A',
    recipientPhone: '0912345678',
    deliveryAddress: '123 Nguyen Hue',
    ...overrides,
  };
}

// Creates an order and advances it to DELIVERING with the given shipper.
function prepareDeliveringOrder(
  storage: AppStorage,
  customer: UserProfile,
  admin: UserProfile,
  shipper: UserProfile
): Order {
  const order = storage.createOrder(
    {
      recipientName: 'Nguyen Van A',
      recipientPhone: '0912345678',
      deliveryAddress: '123 Nguyen Hue',
      items: [{ productId: 'prod_1', quantity: 1 }],
    },
    customer
  );
  storage.createShipment(order.id, shipper.id, admin);
  return storage.updateShipmentStatus(order.id, 'START_DELIVERY', shipper);
}

// Advances a delivering order through N failed delivery attempts and returns the order and last issue.
function prepareFailedDeliveries(
  storage: AppStorage,
  customer: UserProfile,
  admin: UserProfile,
  shipper: UserProfile,
  attempts: number
): { order: Order; lastIssueId: string } {
  const order = prepareDeliveringOrder(storage, customer, admin, shipper);
  let lastIssueId = '';
  for (let i = 0; i < attempts; i += 1) {
    if (i > 0) {
      storage.updateShipmentStatus(order.id, 'START_DELIVERY', shipper);
    }
    const issue = storage.reportIssue(order.id, { issueType: 'FAILED_DELIVERY', notes: `Attempt ${i + 1}` }, shipper);
    lastIssueId = issue.id;
  }
  return { order: storage.findOrderById(order.id)!, lastIssueId };
}

// Logs in over HTTP and returns the issued bearer token.
async function loginViaHttp(baseUrl: string, email: string, password = 'Password123!'): Promise<string> {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  expect(res.status).toBe(200);
  const json = (await res.json()) as { data: { token: string } };
  return json.data.token;
}

describe('Domain validation and formatting rules', () => {
  // SRS: FR-4, FR-56
  it('validates Vietnamese 10-digit phone numbers starting with zero', () => {
    expect(validateOrderRecipient(validRecipient({ recipientPhone: '0123456789' })).recipientPhone).toBeUndefined();
    expect(validateOrderRecipient(validRecipient({ recipientPhone: '0912345678' })).recipientPhone).toBeUndefined();
    expect(validateOrderRecipient(validRecipient({ recipientPhone: '012345678' })).recipientPhone).toBeDefined();
    expect(validateOrderRecipient(validRecipient({ recipientPhone: '01234567890' })).recipientPhone).toBeDefined();
    expect(validateOrderRecipient(validRecipient({ recipientPhone: '1912345678' })).recipientPhone).toBeDefined();
    expect(validateOrderRecipient(validRecipient({ recipientPhone: '09123a5678' })).recipientPhone).toBeDefined();
    expect(validateOrderRecipient(validRecipient({ recipientPhone: '' })).recipientPhone).toBeDefined();
  });

  // SRS: FR-2
  it('validates positive integer item quantities with no upper bound', () => {
    expect(validateOrderLines([{ productId: 'prod_1', quantity: '1' }]).quantityError).toBeUndefined();
    expect(validateOrderLines([{ productId: 'prod_1', quantity: '2' }]).quantityError).toBeUndefined();
    expect(validateOrderLines([{ productId: 'prod_1', quantity: '1000' }]).quantityError).toBeUndefined();
    expect(validateOrderLines([{ productId: 'prod_1', quantity: '0' }]).quantityError).toBeDefined();
    expect(validateOrderLines([{ productId: 'prod_1', quantity: '-1' }]).quantityError).toBeDefined();
    expect(validateOrderLines([{ productId: 'prod_1', quantity: '1.5' }]).quantityError).toBeDefined();
    expect(validateOrderLines([{ productId: 'prod_1', quantity: 'abc' }]).quantityError).toBeDefined();
    expect(validateOrderLines([{ productId: 'prod_1', quantity: '' }]).quantityError).toBeDefined();
  });

  // SRS: FR-6, FR-52
  it('treats empty and whitespace-only required text fields as missing', () => {
    expect(validateOrderRecipient(validRecipient({ recipientName: 'a' })).recipientName).toBeUndefined();
    expect(validateOrderRecipient(validRecipient({ recipientName: '' })).recipientName).toBeDefined();
    expect(validateOrderRecipient(validRecipient({ recipientName: '   ' })).recipientName).toBeDefined();
  });

  // SRS: FR-1, FR-6
  it('validates non-empty order product lines without duplicate products', () => {
    expect(validateOrderLines([{ productId: 'prod_1', quantity: '1' }]).productError).toBeUndefined();
    expect(
      validateOrderLines([
        { productId: 'prod_1', quantity: '1' },
        { productId: 'prod_2', quantity: '2' },
      ]).productError
    ).toBeUndefined();
    expect(validateOrderLines([]).productError).toBeDefined();
    expect(
      validateOrderLines([
        { productId: 'prod_1', quantity: '1' },
        { productId: 'prod_1', quantity: '2' },
      ]).productError
    ).toBeDefined();
  });

  // SRS: DI-2, section 4.2
  it('enforces maximum character lengths for name, email, address, and free-text notes', () => {
    expect(validateRegisterInput(validRegister({ fullName: 'a'.repeat(100) })).fullName).toBeUndefined();
    expect(validateRegisterInput(validRegister({ fullName: 'a'.repeat(101) })).fullName).toBeDefined();

    const email254 = `${'a'.repeat(244)}@gmail.com`;
    const email255 = `${'a'.repeat(245)}@gmail.com`;
    expect(email254.length).toBe(254);
    expect(email255.length).toBe(255);
    expect(validateRegisterInput(validRegister({ email: email254 })).email).toBeUndefined();
    expect(validateRegisterInput(validRegister({ email: email255 })).email).toBeDefined();

    expect(validateOrderRecipient(validRecipient({ deliveryAddress: 'a'.repeat(255) })).deliveryAddress).toBeUndefined();
    expect(validateOrderRecipient(validRecipient({ deliveryAddress: 'a'.repeat(256) })).deliveryAddress).toBeDefined();

    expect(
      validateFreeText('a'.repeat(500), {
        required: true,
        requiredMessage: 'Required',
        fieldLabel: 'Description',
      })
    ).toBeUndefined();
    expect(
      validateFreeText('a'.repeat(501), {
        required: true,
        requiredMessage: 'Required',
        fieldLabel: 'Description',
      })
    ).toBeDefined();
  });

  // SRS: FR-53
  it('validates email addresses using standard HTML email syntax', () => {
    expect(validateRegisterInput(validRegister({ email: 'an@gmail.com' })).email).toBeUndefined();
    expect(validateRegisterInput(validRegister({ email: 'an@localhost' })).email).toBeUndefined();
    expect(validateRegisterInput(validRegister({ email: 'angmail.com' })).email).toBeDefined();
    expect(validateRegisterInput(validRegister({ email: 'an@' })).email).toBeDefined();
    expect(validateRegisterInput(validRegister({ email: 'an @gmail.com' })).email).toBeDefined();
  });

  // SRS: FR-54, FR-58
  it('matches account emails case-insensitively after trimming surrounding whitespace', () => {
    const storage = new AppStorage();
    storage.reset();
    storage.createUser({
      fullName: 'An Nguyen',
      email: 'an@gmail.com',
      phoneNumber: '0912345678',
      passwordHash: 'hash',
      role: 'Customer',
    });

    expect(storage.findUserByEmail('  An@Gmail.com ')?.email).toBe('an@gmail.com');
    expect(storage.findUserByEmail('AN@GMAIL.COM')?.email).toBe('an@gmail.com');
    expect(storage.findUserByEmail('an2@gmail.com')).toBeUndefined();
  });

  // SRS: FR-55
  it('validates password length boundaries and allows spaces and special characters', () => {
    expect(validateRegisterInput(validRegister({ password: 'a'.repeat(8) })).password).toBeUndefined();
    expect(validateRegisterInput(validRegister({ password: 'a'.repeat(64) })).password).toBeUndefined();
    expect(validateRegisterInput(validRegister({ password: 'a'.repeat(7) })).password).toBeDefined();
    expect(validateRegisterInput(validRegister({ password: 'a'.repeat(65) })).password).toBeDefined();
    expect(validateRegisterInput(validRegister({ password: 'Ab 1#x!y' })).password).toBeUndefined();
  });

  // SRS: FR-27
  it('sorts status history entries chronologically from oldest to newest', () => {
    const entryA: StatusHistoryEntry = {
      id: 'h1',
      oldStatus: null,
      newStatus: 'PENDING_CONFIRMATION',
      changedBy: 'u1',
      changedAt: '2026-11-13T07:00:00Z',
    };
    const entryB: StatusHistoryEntry = {
      id: 'h2',
      oldStatus: 'PENDING_CONFIRMATION',
      newStatus: 'WAITING_PICKUP',
      changedBy: 'u2',
      changedAt: '2026-11-13T08:00:00Z',
    };
    const entryC: StatusHistoryEntry = {
      id: 'h3',
      oldStatus: 'WAITING_PICKUP',
      newStatus: 'DELIVERING',
      changedBy: 'u3',
      changedAt: '2026-11-13T09:00:00Z',
    };

    expect(sortStatusHistoryAsc([entryC, entryA, entryB]).map((e) => e.id)).toEqual(['h1', 'h2', 'h3']);
    expect(sortStatusHistoryAsc([entryA, entryB, entryC]).map((e) => e.id)).toEqual(['h1', 'h2', 'h3']);
  });

  // SRS: section 4.2
  it('formats UTC timestamps to dd/MM/yyyy HH:mm in Vietnam timezone', () => {
    expect(formatDateTimeVi('2026-11-13T00:30:00Z')).toBe('13/11/2026 07:30');
    expect(formatDateTimeVi('2026-12-31T17:00:00Z')).toBe('01/01/2027 00:00');
    expect(formatDateTimeVi('2026-01-05T03:04:00Z')).toBe('05/01/2026 10:04');
  });
});

describe('Domain business rules and state transitions', () => {
  let storage: AppStorage;
  let admin: UserProfile;
  let shipper: UserProfile;
  let customer: UserProfile;

  beforeEach(() => {
    storage = new AppStorage();
    storage.reset();
    admin = storage.findUserByEmail('admin@store.vn')!;
    shipper = storage.findUserByEmail('shipper@store.vn')!;
    customer = storage.findUserByEmail('cust@example.com')!;
  });

  // SRS: FR-32, BR-04, 5.0.E3
  it('enforces allowed return reasons and requires non-blank description for other', () => {
    const createDelivered = () => {
      const ord = prepareDeliveringOrder(storage, customer, admin, shipper);
      return storage.updateShipmentStatus(ord.id, 'CONFIRM_DELIVERED', shipper);
    };

    expect(
      storage.submitReturn({ orderId: createDelivered().id, reason: 'DAMAGED_OR_DEFECTIVE' }, customer).status
    ).toBe('PENDING_APPROVAL');
    expect(
      storage.submitReturn({ orderId: createDelivered().id, reason: 'ITEM_NOT_RECEIVED' }, customer).status
    ).toBe('PENDING_APPROVAL');
    expect(
      storage.submitReturn({ orderId: createDelivered().id, reason: 'OTHER', notes: 'a' }, customer).status
    ).toBe('PENDING_APPROVAL');

    expect(() =>
      storage.submitReturn({ orderId: createDelivered().id, reason: 'OTHER', notes: '' }, customer)
    ).toThrow();
    expect(() =>
      storage.submitReturn({ orderId: createDelivered().id, reason: 'OTHER', notes: '   ' }, customer)
    ).toThrow();
    expect(() =>
      storage.submitReturn({ orderId: createDelivered().id, reason: '' as never }, customer)
    ).toThrow();
    expect(() =>
      storage.submitReturn({ orderId: createDelivered().id, reason: 'CHANGE_OF_MIND' as never }, customer)
    ).toThrow();
  });

  // SRS: FR-30, FR-31, BR-02, BR-03, 5.0.E1, 5.0.E2, 5.0.E4
  it('enforces return eligibility by delivery status, 15-day minute boundary, and single-request limit', () => {
    const deliveredAt = new Date('2026-11-01T10:00:00Z');
    const fifteenDaysMs = 15 * 24 * 60 * 60 * 1000;

    expect(isWithinReturnWindow(deliveredAt, new Date(deliveredAt.getTime() + fifteenDaysMs - 60_000))).toBe(true);
    expect(isWithinReturnWindow(deliveredAt, new Date(deliveredAt.getTime() + fifteenDaysMs))).toBe(true);
    expect(isWithinReturnWindow(deliveredAt, new Date(deliveredAt.getTime() + fifteenDaysMs + 60_000))).toBe(false);
    expect(isWithinReturnWindow(deliveredAt, new Date(deliveredAt.getTime() + 60 * 60 * 1000))).toBe(true);

    const deliveredOrder = storage.updateShipmentStatus(
      prepareDeliveringOrder(storage, customer, admin, shipper).id,
      'CONFIRM_DELIVERED',
      shipper
    );
    storage.submitReturn({ orderId: deliveredOrder.id, reason: 'DAMAGED_OR_DEFECTIVE' }, customer);
    expect(() =>
      storage.submitReturn({ orderId: deliveredOrder.id, reason: 'DAMAGED_OR_DEFECTIVE' }, customer)
    ).toThrow();

    const deliveringOrder = prepareDeliveringOrder(storage, customer, admin, shipper);
    expect(() =>
      storage.submitReturn({ orderId: deliveringOrder.id, reason: 'DAMAGED_OR_DEFECTIVE' }, customer)
    ).toThrow();

    const damagedOrder = prepareDeliveringOrder(storage, customer, admin, shipper);
    storage.reportIssue(damagedOrder.id, { issueType: 'DAMAGED', notes: 'Broken' }, shipper);
    expect(() =>
      storage.submitReturn({ orderId: damagedOrder.id, reason: 'DAMAGED_OR_DEFECTIVE' }, customer)
    ).toThrow();
  });

  // SRS: FR-33, FR-36, FR-37, FR-39, FR-40, BR-01 (R1 to R4)
  it('enforces return request status transitions and rejects invalid transitions', () => {
    const makePendingReturn = (): ReturnRequest => {
      const ord = storage.updateShipmentStatus(
        prepareDeliveringOrder(storage, customer, admin, shipper).id,
        'CONFIRM_DELIVERED',
        shipper
      );
      return storage.submitReturn({ orderId: ord.id, reason: 'OTHER', notes: 'Need return' }, customer);
    };

    const reqApprove = makePendingReturn();
    expect(reqApprove.status).toBe('PENDING_APPROVAL');
    expect(storage.reviewReturn(reqApprove.id, { action: 'APPROVE' }, admin).status).toBe('ACCEPTED');
    expect(storage.completeReturn(reqApprove.id).status).toBe('COMPLETED');
    expect(() => storage.reviewReturn(reqApprove.id, { action: 'APPROVE' }, admin)).toThrow();

    const reqReject = makePendingReturn();
    expect(storage.reviewReturn(reqReject.id, { action: 'REJECT', rejectionReason: 'Not eligible' }, admin).status).toBe(
      'REJECTED'
    );
    expect(() => storage.reviewReturn(reqReject.id, { action: 'APPROVE' }, admin)).toThrow();

    const reqSkip = makePendingReturn();
    expect(() => storage.completeReturn(reqSkip.id)).toThrow();
  });

  // SRS: FR-38, BR-05 (T11, T12)
  it('maps approved return reasons to target order statuses', () => {
    const approveWithReason = (
      reason: 'DAMAGED_OR_DEFECTIVE' | 'ITEM_NOT_RECEIVED' | 'OTHER',
      notes?: string
    ): OrderStatusCode => {
      const ord = storage.updateShipmentStatus(
        prepareDeliveringOrder(storage, customer, admin, shipper).id,
        'CONFIRM_DELIVERED',
        shipper
      );
      const req = storage.submitReturn({ orderId: ord.id, reason, notes }, customer);
      storage.reviewReturn(req.id, { action: 'APPROVE' }, admin);
      return storage.findOrderById(ord.id)!.status;
    };

    expect(approveWithReason('DAMAGED_OR_DEFECTIVE')).toBe('DAMAGED');
    expect(approveWithReason('ITEM_NOT_RECEIVED')).toBe('LOST');
    expect(approveWithReason('OTHER', 'Wrong size')).toBe('DELIVERED');
  });

  // SRS: FR-23, FR-41, FR-43
  it('enforces issue reporting only on delivering orders and updates order status accordingly', () => {
    const ordDamaged = prepareDeliveringOrder(storage, customer, admin, shipper);
    storage.reportIssue(ordDamaged.id, { issueType: 'DAMAGED', notes: 'Damaged' }, shipper);
    expect(storage.findOrderById(ordDamaged.id)!.status).toBe('DAMAGED');

    const ordFailed = prepareDeliveringOrder(storage, customer, admin, shipper);
    storage.reportIssue(ordFailed.id, { issueType: 'FAILED_DELIVERY', notes: 'Absent' }, shipper);
    expect(storage.findOrderById(ordFailed.id)!.status).toBe('FAILED_DELIVERY');

    const ordLost = prepareDeliveringOrder(storage, customer, admin, shipper);
    storage.reportIssue(ordLost.id, { issueType: 'LOST', notes: 'Lost' }, shipper);
    expect(storage.findOrderById(ordLost.id)!.status).toBe('LOST');

    const waitingOrder = storage.createOrder(
      {
        recipientName: 'Nguyen Van A',
        recipientPhone: '0912345678',
        deliveryAddress: '123 Nguyen Hue',
        items: [{ productId: 'prod_1', quantity: 1 }],
      },
      customer
    );
    storage.createShipment(waitingOrder.id, shipper.id, admin);
    expect(() =>
      storage.reportIssue(waitingOrder.id, { issueType: 'DAMAGED', notes: 'Too early' }, shipper)
    ).toThrow();

    const deliveredOrder = storage.updateShipmentStatus(
      prepareDeliveringOrder(storage, customer, admin, shipper).id,
      'CONFIRM_DELIVERED',
      shipper
    );
    expect(() =>
      storage.reportIssue(deliveredOrder.id, { issueType: 'LOST', notes: 'Too late' }, shipper)
    ).toThrow();
  });

  // SRS: FR-37, FR-50
  it('requires non-blank text for return rejection reasons and issue resolution notes', () => {
    const ord = storage.updateShipmentStatus(
      prepareDeliveringOrder(storage, customer, admin, shipper).id,
      'CONFIRM_DELIVERED',
      shipper
    );
    const req = storage.submitReturn({ orderId: ord.id, reason: 'OTHER', notes: 'Reason' }, customer);
    expect(() => storage.reviewReturn(req.id, { action: 'REJECT', rejectionReason: '' }, admin)).toThrow();
    expect(() => storage.reviewReturn(req.id, { action: 'REJECT', rejectionReason: '   ' }, admin)).toThrow();
    expect(
      storage.reviewReturn(req.id, { action: 'REJECT', rejectionReason: 'Không đủ điều kiện' }, admin).status
    ).toBe('REJECTED');

    const issueOrd = prepareDeliveringOrder(storage, customer, admin, shipper);
    const issue = storage.reportIssue(issueOrd.id, { issueType: 'DAMAGED', notes: 'Damaged' }, shipper);
    expect(() => storage.resolveIssue(issue.id, { resolutionNotes: '' }, admin)).toThrow();
    expect(() => storage.resolveIssue(issue.id, { resolutionNotes: '   ' }, admin)).toThrow();
    expect(storage.resolveIssue(issue.id, { resolutionNotes: 'Không đủ điều kiện' }, admin).resolved).toBe(true);
  });

  // SRS: FR-50, BR-06
  it('enforces issue resolution eligibility across failed-delivery thresholds and incident types', () => {
    const threeFails = prepareFailedDeliveries(storage, customer, admin, shipper, 3);
    expect(() =>
      storage.resolveIssue(threeFails.lastIssueId, { resolutionNotes: 'Handled too early' }, admin)
    ).toThrow();

    threeFails.order.status = 'RETURNING';
    expect(
      storage.resolveIssue(threeFails.lastIssueId, { resolutionNotes: 'Resolved after returning' }, admin).resolved
    ).toBe(true);

    const twoFails = prepareFailedDeliveries(storage, customer, admin, shipper, 2);
    expect(storage.resolveIssue(twoFails.lastIssueId, { resolutionNotes: 'Retry scheduled' }, admin).resolved).toBe(
      true
    );

    const oneFailRetried = prepareFailedDeliveries(storage, customer, admin, shipper, 1);
    storage.updateShipmentStatus(oneFailRetried.order.id, 'START_DELIVERY', shipper);
    expect(
      storage.resolveIssue(oneFailRetried.lastIssueId, { resolutionNotes: 'Shipper retrying' }, admin).resolved
    ).toBe(true);

    const damagedOrd = prepareDeliveringOrder(storage, customer, admin, shipper);
    const damagedIssue = storage.reportIssue(damagedOrd.id, { issueType: 'DAMAGED', notes: 'Damaged' }, shipper);
    expect(storage.resolveIssue(damagedIssue.id, { resolutionNotes: 'Logged damaged' }, admin).resolved).toBe(true);

    const lostOrd = prepareDeliveringOrder(storage, customer, admin, shipper);
    const lostIssue = storage.reportIssue(lostOrd.id, { issueType: 'LOST', notes: 'Admin confirmed lost' }, admin);
    expect(storage.resolveIssue(lostIssue.id, { resolutionNotes: 'Logged lost' }, admin).resolved).toBe(true);
  });
});

describe('HTTP order transitions, failed delivery thresholds, and role permissions', () => {
  let server: http.Server;
  let baseUrl: string;
  let adminToken: string;
  let shipper1Token: string;
  let shipper2Token: string;
  let customer1Token: string;
  let customer2Token: string;

  beforeAll(async () => {
    server = createHttpServer();
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
  });

  afterAll(async () => {
    await closeServer(server);
  });

  beforeEach(async () => {
    defaultStorage.reset();
    adminToken = await loginViaHttp(baseUrl, 'admin@store.vn');
    shipper1Token = await loginViaHttp(baseUrl, 'shipper@store.vn');
    shipper2Token = await loginViaHttp(baseUrl, 'shipper2@store.vn');
    customer1Token = await loginViaHttp(baseUrl, 'cust@example.com');
    customer2Token = await loginViaHttp(baseUrl, 'cust2@example.com');
  });

  // SRS: FR-23, BR-01 (T1 to T8, T10)
  it('verifies all allowed order transitions and rejects invalid transitions over storage and HTTP', async () => {
    const admin = defaultStorage.findUserByEmail('admin@store.vn')!;
    const shipper = defaultStorage.findUserByEmail('shipper@store.vn')!;
    const customer = defaultStorage.findUserByEmail('cust@example.com')!;

    const order1 = defaultStorage.createOrder(
      {
        recipientName: 'Customer',
        recipientPhone: '0912345678',
        deliveryAddress: '123 Main',
        items: [{ productId: 'prod_1', quantity: 1 }],
      },
      customer
    );
    expect(order1.status).toBe('PENDING_CONFIRMATION');
    expect(() => defaultStorage.updateShipmentStatus(order1.id, 'START_DELIVERY', shipper)).toThrow();

    defaultStorage.createShipment(order1.id, shipper.id, admin);
    expect(defaultStorage.findOrderById(order1.id)!.status).toBe('WAITING_PICKUP');
    expect(() =>
      defaultStorage.reportIssue(order1.id, { issueType: 'FAILED_DELIVERY', notes: 'Early' }, shipper)
    ).toThrow();

    defaultStorage.updateShipmentStatus(order1.id, 'START_DELIVERY', shipper);
    expect(defaultStorage.findOrderById(order1.id)!.status).toBe('DELIVERING');

    defaultStorage.updateShipmentStatus(order1.id, 'CONFIRM_DELIVERED', shipper);
    expect(defaultStorage.findOrderById(order1.id)!.status).toBe('DELIVERED');
    expect(() => defaultStorage.updateShipmentStatus(order1.id, 'START_DELIVERY', shipper)).toThrow();

    const fail3 = prepareFailedDeliveries(defaultStorage, customer, admin, shipper, 3);
    expect(fail3.order.status).toBe('FAILED_DELIVERY');
    const moveReturning = await fetch(`${baseUrl}/shipments/${fail3.order.id}/return`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(moveReturning.status).toBe(200);
    expect(defaultStorage.findOrderById(fail3.order.id)!.status).toBe('RETURNING');

    const confirmReturned = await fetch(`${baseUrl}/shipments/${fail3.order.id}/confirm-returned`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(confirmReturned.status).toBe(200);
    expect(defaultStorage.findOrderById(fail3.order.id)!.status).toBe('RETURNED_TO_SELLER');

    const lostOrder = prepareDeliveringOrder(defaultStorage, customer, admin, shipper);
    defaultStorage.reportIssue(lostOrder.id, { issueType: 'LOST', notes: 'Missing' }, shipper);
    expect(defaultStorage.findOrderById(lostOrder.id)!.status).toBe('LOST');
    expect(() => defaultStorage.updateShipmentStatus(lostOrder.id, 'CONFIRM_DELIVERED', shipper)).toThrow();
  });

  // SRS: FR-22, FR-45, BR-06, 7.0.E1 (T6, T7)
  it('enforces the three-attempt threshold for redelivery versus return-to-seller', async () => {
    const admin = defaultStorage.findUserByEmail('admin@store.vn')!;
    const shipper = defaultStorage.findUserByEmail('shipper@store.vn')!;
    const customer = defaultStorage.findUserByEmail('cust@example.com')!;

    const oneFail = prepareFailedDeliveries(defaultStorage, customer, admin, shipper, 1);
    const earlyReturn1 = await fetch(`${baseUrl}/shipments/${oneFail.order.id}/return`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(earlyReturn1.status).toBe(409);
    expect(defaultStorage.updateShipmentStatus(oneFail.order.id, 'START_DELIVERY', shipper).status).toBe('DELIVERING');

    const twoFails = prepareFailedDeliveries(defaultStorage, customer, admin, shipper, 2);
    const earlyReturn2 = await fetch(`${baseUrl}/shipments/${twoFails.order.id}/return`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(earlyReturn2.status).toBe(409);
    expect(defaultStorage.updateShipmentStatus(twoFails.order.id, 'START_DELIVERY', shipper).status).toBe('DELIVERING');

    const threeFails = prepareFailedDeliveries(defaultStorage, customer, admin, shipper, 3);
    expect(() => defaultStorage.updateShipmentStatus(threeFails.order.id, 'START_DELIVERY', shipper)).toThrow();
    const validReturn = await fetch(`${baseUrl}/shipments/${threeFails.order.id}/return`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(validReturn.status).toBe(200);
  });

  // SRS: SEC-2, SEC-3, SEC-4, SEC-5, SEC-6, SEC-7, SEC-8
  it('enforces role and ownership permissions across orders, shipments, returns, and issues', async () => {
    const ownOrderRes = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${customer1Token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipientName: 'Le Thi Khach',
        recipientPhone: '0934567890',
        deliveryAddress: '123 Nguyen Hue',
        items: [{ productId: 'prod_1', quantity: 1 }],
      }),
    });
    expect(ownOrderRes.status).toBe(201);
    const ownOrder = ((await ownOrderRes.json()) as { data: Order }).data;
    expect(ownOrder.customerId).toBe('usr_customer_1');

    const spoofedOrderRes = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${customer1Token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerId: 'usr_customer_2',
        recipientName: 'Pham Van Khach',
        recipientPhone: '0945678901',
        deliveryAddress: '456 Le Loi',
        items: [{ productId: 'prod_1', quantity: 1 }],
      }),
    });
    expect(spoofedOrderRes.status).toBe(201);
    const spoofedOrder = ((await spoofedOrderRes.json()) as { data: Order }).data;
    expect(spoofedOrder.customerId).toBe('usr_customer_1');

    const shipperAssignDenied = await fetch(`${baseUrl}/shipments`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${shipper1Token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: ownOrder.id, shipperId: 'shp_1' }),
    });
    expect(shipperAssignDenied.status).toBe(403);

    const adminAssignOk = await fetch(`${baseUrl}/shipments`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: ownOrder.id, shipperId: 'shp_1' }),
    });
    expect(adminAssignOk.status).toBe(201);

    const shipper1View = await fetch(`${baseUrl}/orders/${ownOrder.id}`, {
      headers: { Authorization: `Bearer ${shipper1Token}` },
    });
    expect(shipper1View.status).toBe(200);

    const shipper2View = await fetch(`${baseUrl}/orders/${ownOrder.id}`, {
      headers: { Authorization: `Bearer ${shipper2Token}` },
    });
    expect(shipper2View.status).toBe(403);

    const shipper2Update = await fetch(`${baseUrl}/shipments/${ownOrder.id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${shipper2Token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'START_DELIVERY' }),
    });
    expect(shipper2Update.status).toBe(403);

    const shipper1Start = await fetch(`${baseUrl}/shipments/${ownOrder.id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${shipper1Token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'START_DELIVERY' }),
    });
    expect(shipper1Start.status).toBe(200);

    const shipper1Deliver = await fetch(`${baseUrl}/shipments/${ownOrder.id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${shipper1Token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'CONFIRM_DELIVERED' }),
    });
    expect(shipper1Deliver.status).toBe(200);

    const otherCustomerReturn = await fetch(`${baseUrl}/returns`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${customer2Token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: ownOrder.id, reason: 'DAMAGED_OR_DEFECTIVE' }),
    });
    expect([400, 403]).toContain(otherCustomerReturn.status);

    const ownCustomerReturn = await fetch(`${baseUrl}/returns`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${customer1Token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: ownOrder.id, reason: 'OTHER', notes: 'Return check' }),
    });
    expect(ownCustomerReturn.status).toBe(201);
    const createdReturn = ((await ownCustomerReturn.json()) as { data: ReturnRequest }).data;

    const customerReviewDenied = await fetch(`${baseUrl}/returns/${createdReturn.id}/review`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${customer1Token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'APPROVE' }),
    });
    expect(customerReviewDenied.status).toBe(403);

    const adminReviewOk = await fetch(`${baseUrl}/returns/${createdReturn.id}/review`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'APPROVE' }),
    });
    expect(adminReviewOk.status).toBe(200);

    const issueRes = await fetch(`${baseUrl}/issues`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${shipper1Token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 'ord_3', issueType: 'DAMAGED', notes: 'Damaged box' }),
    });
    expect(issueRes.status).toBe(201);
    const issueId = ((await issueRes.json()) as { data: { id: string } }).data.id;

    const shipperResolveDenied = await fetch(`${baseUrl}/issues/${issueId}/resolve`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${shipper1Token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ resolutionNotes: 'Shipper cannot resolve' }),
    });
    expect(shipperResolveDenied.status).toBe(403);

    const adminResolveOk = await fetch(`${baseUrl}/issues/${issueId}/resolve`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ resolutionNotes: 'Admin resolved issue' }),
    });
    expect(adminResolveOk.status).toBe(200);
  });
});
