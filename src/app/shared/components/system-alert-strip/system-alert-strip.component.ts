import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';

export type SystemAlertType =
  | 'stock'
  | 'license'
  | 'expense'
  | 'update'
  | 'ad'
  | 'info'
  | 'warning'
  | 'danger'
  | 'success';

export interface SystemAlertItem {
  id: string;
  type: SystemAlertType;
  title: string;
  subtitle?: string;
  icon?: string;
  image?: string;
  route?: string;
  actionLabel?: string;
  priority?: number;
  dismissible?: boolean;
  payload?: any;
}

@Component({
  selector: 'app-system-alert-strip',
  templateUrl: './system-alert-strip.component.html',
  styleUrls: ['./system-alert-strip.component.scss'],
})
export class SystemAlertStripComponent implements OnInit, OnDestroy {
  @Input() alerts: SystemAlertItem[] = [];
  @Input() intervalMs = 6500;
  @Input() autoPlay = true;
  @Input() showIndicators = true;

  @Output() alertClick = new EventEmitter<SystemAlertItem>();
  @Output() alertDismiss = new EventEmitter<SystemAlertItem>();

  activeIndex = 0;
  private timer: any = null;
  private paused = false;

  ngOnInit() {
    this.startRotation();
  }

  ngOnDestroy() {
    this.stopRotation();
  }

  get visibleAlerts(): SystemAlertItem[] {
    return [...(this.alerts || [])]
      .filter((item) => !!item)
      .sort((a, b) => (a.priority || 99) - (b.priority || 99));
  }

  get activeAlert(): SystemAlertItem | null {
    if (!this.visibleAlerts.length) return null;

    if (this.activeIndex >= this.visibleAlerts.length) {
      this.activeIndex = 0;
    }

    return this.visibleAlerts[this.activeIndex];
  }

  startRotation() {
    this.stopRotation();

    if (!this.autoPlay || this.visibleAlerts.length <= 1) return;

    this.timer = setInterval(() => {
      if (!this.paused) {
        this.next();
      }
    }, this.intervalMs);
  }

  stopRotation() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  next() {
    if (!this.visibleAlerts.length) return;
    this.activeIndex = (this.activeIndex + 1) % this.visibleAlerts.length;
  }

  previous() {
    if (!this.visibleAlerts.length) return;
    this.activeIndex =
      this.activeIndex === 0
        ? this.visibleAlerts.length - 1
        : this.activeIndex - 1;
  }

  goTo(index: number) {
    this.activeIndex = index;
  }

  onClick() {
    const alert = this.activeAlert;
    if (!alert) return;

    this.alertClick.emit(alert);
  }

  dismiss(event: Event) {
    event.stopPropagation();

    const alert = this.activeAlert;
    if (!alert) return;

    this.alertDismiss.emit(alert);
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
  }

  getTypeClass(alert: SystemAlertItem | null): string {
    return alert?.type || 'info';
  }

  getDefaultIcon(alert: SystemAlertItem | null): string {
    switch (alert?.type) {
      case 'stock':
        return 'cube-outline';
      case 'license':
        return 'key-outline';
      case 'expense':
        return 'wallet-outline';
      case 'update':
        return 'cloud-download-outline';
      case 'ad':
        return 'megaphone-outline';
      case 'success':
        return 'checkmark-circle-outline';
      case 'warning':
        return 'warning-outline';
      case 'danger':
        return 'alert-circle-outline';
      default:
        return 'notifications-outline';
    }
  }
}