import { Component, HostListener } from '@angular/core';
import {
  NavigationStart,
  Router,
  Event as RouterEvent,
  RouterLink,
} from '@angular/router';
import {
  CommonService,
  routes,
  SidebarService,
} from '../../../core/core.index';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../../store/auth/auth.actions';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  imports: [FormsModule, RouterLink, CommonModule],
})
export class HeaderComponent {
  routes = routes;
  inputValue = '';
  activePath = '';
  showSearch = false;
  public changeLayout = '1';
  public darkTheme = false;
  public logoPath = '';
  public miniSidebar = false;
  elem = document.documentElement;
  public addClass = false;
  base = '';
  page = '';
  last = '';

  /** Page zoom (browser-like). Stored as percentage, e.g. 100 = 100%. */
  zoomLevel = 100;
  readonly ZOOM_MIN = 50;
  readonly ZOOM_MAX = 200;
  readonly ZOOM_STEP = 10;
  private readonly ZOOM_STORAGE_KEY = 'app-zoom-level';

  constructor(
    private Router: Router,
    private common: CommonService,
    private sidebar: SidebarService,
    private store: Store,
  ) {
    this.activePath = this.Router.url.split('/')[2];
    this.Router.events.subscribe((data: RouterEvent) => {
      if (data instanceof NavigationStart) {
        this.activePath = data.url.split('/')[2];
      }
    });
    this.sidebar.sideBarPosition.subscribe((res: string) => {
      if (res == 'true') {
        this.miniSidebar = true;
      } else {
        this.miniSidebar = false;
      }
    });
    this.common.base.subscribe((base: string) => {
      this.base = base;
    });
    this.common.page.subscribe((page: string) => {
      this.page = page;
    });
    this.common.last.subscribe((last: string) => {
      this.last = last;
    });
    this.initZoom();
  }

  private initZoom(): void {
    const stored = localStorage.getItem(this.ZOOM_STORAGE_KEY);
    if (stored != null) {
      const value = parseInt(stored, 10);
      if (!isNaN(value)) {
        this.zoomLevel = Math.max(this.ZOOM_MIN, Math.min(this.ZOOM_MAX, value));
        this.applyZoom();
      }
    }
  }

  private applyZoom(): void {
    (document.body as HTMLElement & { style: { zoom?: string } }).style.zoom =
      this.zoomLevel + '%';
    localStorage.setItem(this.ZOOM_STORAGE_KEY, String(this.zoomLevel));
  }

  zoomIn(): void {
    if (this.zoomLevel < this.ZOOM_MAX) {
      this.zoomLevel = Math.min(this.ZOOM_MAX, this.zoomLevel + this.ZOOM_STEP);
      this.applyZoom();
    }
  }

  zoomOut(): void {
    if (this.zoomLevel > this.ZOOM_MIN) {
      this.zoomLevel = Math.max(this.ZOOM_MIN, this.zoomLevel - this.ZOOM_STEP);
      this.applyZoom();
    }
  }

  resetZoom(): void {
    this.zoomLevel = 100;
    this.applyZoom();
  }

  get canZoomIn(): boolean {
    return this.zoomLevel < this.ZOOM_MAX;
  }

  get canZoomOut(): boolean {
    return this.zoomLevel > this.ZOOM_MIN;
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!event.ctrlKey && !event.metaKey) return;
    if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      this.zoomIn();
    } else if (event.key === '-') {
      event.preventDefault();
      this.zoomOut();
    } else if (event.key === '0') {
      event.preventDefault();
      this.resetZoom();
    }
  }

  public toggleSidebar(): void {
    this.sidebar.switchSideMenuPosition();
  }

  public togglesMobileSideBar(): void {
    this.sidebar.switchMobileSideBarPosition();
  }

  public miniSideBarMouseHover(position: string): void {
    if (position == 'over') {
      this.sidebar.expandSideBar.next(true);
    } else {
      this.sidebar.expandSideBar.next(false);
    }
  }

  fullscreen() {
    if (!document.fullscreenElement) {
      this.elem.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }

  evaluate(expression: string): string {
    try {
      return new Function('return ' + expression)();
    } catch {
      return 'Error';
    }
  }

  clearCal(): string {
    return '';
  }

  backspacemain(value: string): string {
    return value.slice(0, -1);
  }
  onKeyPress(event: KeyboardEvent) {
    const validKeys = /[0-9+\-*/%.]/;

    if (validKeys.test(event.key)) {
      this.inputValue += event.key;
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      this.inputValue = this.backspacemain(this.inputValue);
    } else if (event.key === 'Enter') {
      this.solve();
    } else if (event.key.toLowerCase() === 'c') {
      this.clear();
    }
  }

  solve(): void {
    this.inputValue = this.evaluate(this.inputValue);
  }

  clear(): void {
    this.inputValue = this.clearCal();
  }

  backspace(): void {
    this.inputValue = this.backspacemain(this.inputValue);
  }

  addValue(val: string): void {
    this.inputValue += val;
  }

  onLogout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}
