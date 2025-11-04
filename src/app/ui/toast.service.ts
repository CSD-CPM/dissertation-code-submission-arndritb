import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  msg = signal('');
  clickable = signal(false);

  private action: (() => void) | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;

  show(durationMs = 1600, text = 'Copied!', onClick?: () => void) {
    if (this.timer) {
      clearTimeout(this.timer);
    }

    this.msg.set(text);
    this.action = onClick ?? null;
    this.clickable.set(!!onClick);

    this.timer = setTimeout(() => this.reset(), durationMs);
  }

  trigger() {
    const action = this.action;
    this.reset();
    if (action) {
      action();
    }
  }

  private reset() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.msg.set('');
    this.clickable.set(false);
    this.action = null;
  }
}
