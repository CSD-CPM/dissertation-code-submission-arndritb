import { Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-empty',
  imports: [NgIf],
  template: `<div class="box"><div class="icon">\u{1F5C2}\uFE0F</div><div class="t">{{title}}</div><div class="s" *ngIf="subtitle">{{subtitle}}</div><ng-content></ng-content></div>`,
  styles: [`.box{border:1px dashed #e5e7eb;border-radius:12px;padding:16px;text-align:center;color:#667085}.icon{font-size:28px}.t{font-weight:600;margin-top:6px}.s{font-size:.9rem}`]
})
export class EmptyStateComponent {
  @Input() title = 'Nothing here';
  @Input() subtitle = '';
}
