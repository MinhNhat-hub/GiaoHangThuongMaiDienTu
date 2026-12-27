import type { OrderStatusCode } from '@/constants/status-map';
import { AppStorage } from '@/server/storage';
import type { Order, ReturnRequest, UserProfile } from '@/types/api';
import type { OrderRecipientInput, RegisterFormInput } from '@/utils/validation';

export type ReturnReason = 'DAMAGED_OR_DEFECTIVE' | 'ITEM_NOT_RECEIVED' | 'OTHER';
export type IssueType = 'DAMAGED' | 'FAILED_DELIVERY' | 'LOST';

export const VALID_REGISTER: RegisterFormInput = {
  fullName: 'Nguyen Van An',
  email: 'an@gmail.com',
  password: 'Abcd1234',
  phoneNumber: '0912345678',
};

export const VALID_RECIPIENT: OrderRecipientInput = {
  recipientName: 'Nguyen Van An',
  recipientPhone: '0912345678',
  deliveryAddress: '123 Nguyen Hue',
};

// Holds a storage with one account per role and moves orders through their life cycle.
export class Scenario {
  readonly storage: AppStorage;
  readonly admin: UserProfile;
  readonly shipper: UserProfile;
  readonly customer: UserProfile;

  constructor(storage: AppStorage = new AppStorage()) {
    this.storage = storage;
    this.storage.reset();
    this.admin = storage.findUserByEmail('admin@store.vn')!;
    this.shipper = storage.findUserByEmail('shipper@store.vn')!;
    this.customer = storage.findUserByEmail('cust@example.com')!;
  }

  status(orderId: string): OrderStatusCode {
    return this.storage.findOrderById(orderId)!.status;
  }

  pending(): Order {
    return this.storage.createOrder(
      { ...VALID_RECIPIENT, items: [{ productId: 'prod_1', quantity: 1 }] },
      this.customer
    );
  }

  waitingPickup(): Order {
    return this.storage.createShipment(this.pending().id, this.shipper.id, this.admin);
  }

  startDelivery(orderId: string): Order {
    return this.storage.updateShipmentStatus(orderId, 'START_DELIVERY', this.shipper);
  }

  confirmDelivered(orderId: string): Order {
    return this.storage.updateShipmentStatus(orderId, 'CONFIRM_DELIVERED', this.shipper);
  }

  delivering(): Order {
    return this.startDelivery(this.waitingPickup().id);
  }

  delivered(): Order {
    return this.confirmDelivered(this.delivering().id);
  }

  report(orderId: string, issueType: IssueType): string {
    return this.storage.reportIssue(orderId, { issueType, notes: 'Lab 3' }, this.shipper).id;
  }

  // Reports the given number of failed deliveries on one order and returns the last issue.
  failedDelivery(attempts: number): { orderId: string; issueId: string } {
    const orderId = this.delivering().id;
    let issueId = this.report(orderId, 'FAILED_DELIVERY');
    for (let count = 1; count < attempts; count += 1) {
      this.startDelivery(orderId);
      issueId = this.report(orderId, 'FAILED_DELIVERY');
    }
    return { orderId, issueId };
  }

  requestReturn(orderId: string, reason: ReturnReason = 'OTHER', notes = 'Lab 3'): ReturnRequest {
    return this.storage.submitReturn({ orderId, reason, notes }, this.customer);
  }

  approve(requestId: string): ReturnRequest {
    return this.storage.reviewReturn(requestId, { action: 'APPROVE' }, this.admin);
  }

  reject(requestId: string, rejectionReason = 'Không đủ điều kiện'): ReturnRequest {
    return this.storage.reviewReturn(requestId, { action: 'REJECT', rejectionReason }, this.admin);
  }
}
