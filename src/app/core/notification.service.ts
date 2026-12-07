import { Injectable, signal } from '@angular/core';

/** Small pop-up messages ("toasts") shown at the bottom of the screen. */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  /** The message currently on screen, or `null` when nothing is shown. */
  readonly message = signal<string | null>(null);
  readonly kind = signal<'success' | 'error'>('success');

  private timer: ReturnType<typeof setTimeout> | undefined;

  /** Show a message for a few seconds. */
  show(text: string, kind: 'success' | 'error' = 'success'): void {
    this.message.set(text);
    this.kind.set(kind);

    // Clear any previous timer so messages do not disappear too early.
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.message.set(null), 3200);
  }
}
