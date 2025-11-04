import { Component, inject } from '@angular/core';
import { ToastService } from './toast.service';
import { NgIf } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-toast',
  imports: [],
  template: `
    @if (toast.msg(); as message) {
      <div
        class="t"
        [class.t-action]="toast.clickable()"
        (click)="toast.trigger()"
        (keydown.enter)="onKey($event)"
        (keydown.space)="onKey($event)"
        [attr.role]="toast.clickable() ? 'button' : 'status'"
        [attr.tabindex]="toast.clickable() ? 0 : null"
        aria-live="polite"
      >
        {{ message }}
      </div>
    }
  `,
  styles: [
    `.t{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#111827;color:#fff;padding:8px 12px;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.2);z-index:9999;outline:none}`,
    `.t:focus{outline:2px solid #6366f1;outline-offset:2px}`,
    `.t.t-action{cursor:pointer}`
  ]
})
export class ToastComponent {
  toast = inject(ToastService);

  onKey(event: Event) {
    if (!this.toast.clickable()) {
      return;
    }
    if ('preventDefault' in event && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }
    this.toast.trigger();
  }
}
