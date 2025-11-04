import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { LoadingService } from './loading.service';

@Component({
  standalone: true,
  selector: 'app-loading-overlay',
  imports: [NgIf],
  template: `<div class="ov" *ngIf="L.visible()"><div class="spin"></div></div>`,
  styles: [
    `.ov{position:fixed;inset:0;background:rgba(255,255,255,.6);display:flex;align-items:center;justify-content:center;z-index:9998}
  .spin{width:42px;height:42px;border:5px solid #e5e7eb;border-top-color:#6366f1;border-radius:50%;animation:spin 1s linear infinite}
  @keyframes spin{to{transform:rotate(360deg)}}`
  ]
})
export class LoadingOverlayComponent {
  L = inject(LoadingService);
}
