import { Injectable, inject, signal } from '@angular/core';
import { RedeemMethod, RedeemRequest } from './models';
import { PlayerService } from './player.service';
import { NotificationService } from './notification.service';
import { DemoStorage, isNonNegativeNumber, isRecord, isString } from './demo-storage.service';

/** Everything the Redeem page needs to know about one payment method. */
export interface PaymentMethod {
  id: RedeemMethod;
  icon: string;
  description: string;
  /** Label and placeholder for the details field. */
  fieldLabel: string;
  placeholder: string;
  inputType: 'tel' | 'text' | 'email';
  /** Money paid for every 100 points. */
  ratePer100: number;
  currency: string;
  /** Checks the details the player typed. */
  isValid: (value: string) => boolean;
}

export const MIN_REDEEM_POINTS = 100;
export const REDEEM_AMOUNTS = [100, 500, 1000];

/**
 * What each request status means, shown next to the history.
 * In the demo every request stays Pending: nobody reviews it and no payment
 * provider is connected, so the other three statuses never occur.
 */
export const REDEEM_STATUS_HELP: Record<RedeemRequest['status'], string> = {
  Pending: 'Waiting for review. In the demo every request stays here, because nothing is reviewed or paid.',
  Approved: 'Would mean: checked and queued for payment. Not used in the demo.',
  Rejected: 'Would mean: could not be paid and the points are returned. Not used in the demo.',
  Paid: 'Would mean: payment sent. Not used in the demo; no real payment has ever been made.',
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'Paytm',
    icon: '📱',
    description: 'Paid to your Paytm wallet.',
    fieldLabel: 'Paytm mobile number',
    placeholder: '10-digit mobile number',
    inputType: 'tel',
    ratePer100: 10,
    currency: '₹',
    isValid: (v) => /^[6-9]\d{9}$/.test(v.trim()),
  },
  {
    id: 'UPI',
    icon: '🏦',
    description: 'Transfer to any UPI app.',
    fieldLabel: 'UPI ID',
    placeholder: 'name@bank',
    inputType: 'text',
    ratePer100: 10,
    currency: '₹',
    isValid: (v) => /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(v.trim()),
  },
  {
    id: 'PayPal',
    icon: '💳',
    description: 'Sent to your PayPal account.',
    fieldLabel: 'PayPal email address',
    placeholder: 'you@example.com',
    inputType: 'email',
    ratePer100: 0.1,
    currency: '$',
    isValid: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  },
];

/** Hides most of a mobile number, UPI id or email, e.g. "98******10", "ne***@upi". Masking twice gives the same result. */
export function maskDestination(value: string): string {
  const v = value.trim();
  const at = v.indexOf('@');
  if (at > 0) {
    const name = v.slice(0, at);
    return `${name.slice(0, 2)}${'*'.repeat(Math.max(1, name.length - 2))}${v.slice(at)}`;
  }
  return v.length > 4 ? `${v.slice(0, 2)}${'*'.repeat(v.length - 4)}${v.slice(-2)}` : v;
}

const REDEEM_METHODS: readonly string[] = ['Paytm', 'UPI', 'PayPal'];
const REDEEM_STATUSES: readonly string[] = ['Pending', 'Approved', 'Rejected', 'Paid'];

/**
 * Checks requests loaded from the browser's storage. A destination is only
 * accepted in its masked form, so a full number or address can never come
 * back in through storage either.
 */
function isRedeemRequestList(value: unknown): value is RedeemRequest[] {
  return (
    Array.isArray(value) &&
    value.every(
      (r) =>
        isRecord(r) &&
        isString(r['id']) &&
        isString(r['method']) &&
        REDEEM_METHODS.includes(r['method']) &&
        isNonNegativeNumber(r['points']) &&
        isString(r['value']) &&
        isString(r['destination']) &&
        r['destination'] === maskDestination(r['destination']) &&
        isString(r['status']) &&
        REDEEM_STATUSES.includes(r['status']) &&
        isString(r['date']),
    )
  );
}

/**
 * Handles point redemption requests.
 * DEMO: no payment provider is connected. Requests are kept in this browser
 * only (with a masked destination), stay "Pending" and no real money is transferred.
 * The history starts empty: there are no sample requests and no sample payments.
 */
@Injectable({ providedIn: 'root' })
export class RedeemService {
  private readonly playerService = inject(PlayerService);
  private readonly notifications = inject(NotificationService);
  private readonly storage = inject(DemoStorage);

  readonly methods = PAYMENT_METHODS;
  readonly requests = signal<RedeemRequest[]>([]);

  constructor() {
    this.storage.persist('redeemRequests', this.requests, isRedeemRequestList, () => []);
  }

  /** Money value of a number of points for the given method, e.g. "₹50.00". */
  formatValue(method: PaymentMethod, points: number): string {
    return `${method.currency}${((points / 100) * method.ratePer100).toFixed(2)}`;
  }

  /**
   * Deducts the points (through the existing player logic) and records a
   * pending request. Returns the request, or `null` when the player cannot afford it.
   */
  submit(method: PaymentMethod, points: number, destination: string): RedeemRequest | null {
    const value = this.formatValue(method, points);
    const ok = this.playerService.redeemReward({
      id: `redeem-${Date.now()}`,
      title: `Redeem request: ${value} via ${method.id}`,
      description: `Demo redeem request to ${maskDestination(destination)}`,
      icon: method.icon,
      category: 'Gift Card',
      cost: points,
      stock: null,
    });
    if (!ok) return null;

    const request: RedeemRequest = {
      id: `R-${1001 + this.requests().length}`,
      method: method.id,
      points,
      value,
      // Only the masked form is kept, so the full number or address is never stored.
      destination: maskDestination(destination),
      status: 'Pending',
      date: new Date().toISOString(),
    };
    this.requests.update((list) => [request, ...list]);
    // Replace the generic "Redeemed" toast with an honest one: nothing has been paid yet.
    this.notifications.show(`✅ Request ${request.id} submitted. Status: Pending.`);
    return request;
  }
}
