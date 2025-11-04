import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private c = 0;
  visible = signal(false);
  private showTimer: ReturnType<typeof setTimeout> | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  show() {
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }

    if (this.c === 0 && !this.visible()) {
      if (!this.showTimer) {
        this.showTimer = setTimeout(() => {
          this.showTimer = null;
          this.visible.set(true);
        });
      }
    }

    this.c++;
  }

  hide() {
    if (this.c === 0) {
      return;
    }
    this.c--;
    if (this.c === 0) {
      if (this.showTimer) {
        clearTimeout(this.showTimer);
        this.showTimer = null;
      }
      if (!this.hideTimer) {
        this.hideTimer = setTimeout(() => {
          this.hideTimer = null;
          this.visible.set(false);
        });
      }
    }
  }

  reset() {
    this.c = 0;
    if (this.showTimer) {
      clearTimeout(this.showTimer);
      this.showTimer = null;
    }
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
    this.visible.set(false);
  }
}
