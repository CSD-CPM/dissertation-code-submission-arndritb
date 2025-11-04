import { Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-error',
  imports: [NgIf],
  template: `<div class="err" *ngIf="msg">\u26A0\uFE0F {{msg}}</div>`,
  styles: [`.err{background:#fef3f2;color:#b42318;border:1px solid #fecdca;border-radius:10px;padding:10px}`]
})
export class ErrorBannerComponent {
  @Input() msg = '';
}
