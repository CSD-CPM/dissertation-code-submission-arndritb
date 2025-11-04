import { Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-spinner',
  imports: [NgIf],
  template: `<div class="sp" *ngIf="show"><div class="dot"></div></div>`,
  styles: [`.sp{display:flex;justify-content:center;padding:12px}.dot{width:18px;height:18px;border:3px solid #e5e7eb;border-top-color:#6366f1;border-radius:50%;animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`]
})
export class LoadingSpinnerComponent {
  @Input() show = false;
}
