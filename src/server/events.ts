import type { ServerResponse } from 'node:http';
import type { UserProfile } from '@/types/api';

export interface SseClient {
  id: string;
  res: ServerResponse;
  user?: UserProfile;
  session?: { token: string; expiresAt: number };
  expiryTimer?: ReturnType<typeof setTimeout>;
}

export interface BroadcastOptions {
  targetUserId?: string;
  adminOnly?: boolean;
}

class SseEventManager {
  private clients: Set<SseClient> = new Set();

  // Registers a new Server-Sent Events client connection
  addClient(res: ServerResponse, user?: UserProfile, session?: SseClient['session']): SseClient {
    const client: SseClient = {
      id: `sse_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      res,
      user,
      session,
    };
    this.clients.add(client);

    if (session) {
      client.expiryTimer = setTimeout(() => {
        this.removeClient(client);
        res.end();
      }, Math.max(0, session.expiresAt - Date.now()));
      client.expiryTimer.unref?.();
    }

    res.write(': connected\n\n');

    res.on('close', () => {
      this.removeClient(client);
    });

    return client;
  }

  // Removes a client from active subscribers
  removeClient(client: SseClient): void {
    clearTimeout(client.expiryTimer);
    this.clients.delete(client);
  }

  // Closes every stream authenticated by the revoked session.
  closeSession(token: string): void {
    for (const client of this.clients) {
      if (client.session?.token === token) {
        this.removeClient(client);
        client.res.end();
      }
    }
  }

  // Number of active SSE connections
  getClientCount(): number {
    return this.clients.size;
  }

  // Redacts actor identity and shipper email fields from order status change events sent to Customer subscribers.
  private formatPayloadForClient(eventName: string, payload: unknown, client: SseClient): unknown {
    if (
      eventName === 'order.status_changed' &&
      client.user?.role === 'Customer' &&
      payload &&
      typeof payload === 'object'
    ) {
      const sanitized = { ...(payload as Record<string, unknown>) };
      delete sanitized.changedBy;
      delete sanitized.changedByName;
      delete sanitized.changedByEmail;
      if (sanitized.shipment && typeof sanitized.shipment === 'object') {
        const sanitizedShipment = { ...(sanitized.shipment as Record<string, unknown>) };
        delete sanitizedShipment.shipperEmail;
        sanitized.shipment = sanitizedShipment;
      }
      return sanitized;
    }
    return payload;
  }

  // Dispatches an event to targeted user, role, or broadcasts to subscribers
  broadcast(
    eventName: string,
    payload: unknown,
    options?: BroadcastOptions | string
  ): void {
    const targetUserId = typeof options === 'string' ? options : options?.targetUserId;
    const adminOnly = typeof options === 'object' ? Boolean(options?.adminOnly) : false;

    for (const client of this.clients) {
      if (client.res.writableEnded) {
        this.removeClient(client);
        continue;
      }
      if (client.session && client.session.expiresAt <= Date.now()) {
        this.removeClient(client);
        client.res.end();
        continue;
      }

      if (adminOnly) {
        if (client.user?.role !== 'Admin') {
          continue;
        }
      } else if (targetUserId && client.user) {
        if (client.user.role !== 'Admin' && client.user.id !== targetUserId) {
          continue;
        }
      }

      const clientPayload = this.formatPayloadForClient(eventName, payload, client);
      const rawData = `event: ${eventName}\ndata: ${JSON.stringify(clientPayload)}\n\n`;

      try {
        client.res.write(rawData);
      } catch {
        this.removeClient(client);
      }
    }
  }

  // Closes all client connections
  closeAll(): void {
    for (const client of this.clients) {
      this.removeClient(client);
      try {
        client.res.end();
      } catch {
        void 0;
      }
    }
    this.clients.clear();
  }
}

export const sseManager = new SseEventManager();
