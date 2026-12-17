import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

const THEME_KEY = 'mm_theme';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private isDarkSubject = new BehaviorSubject<boolean>(false);
  readonly isDark$ = this.isDarkSubject.asObservable();

  constructor() {
    this.initTheme();
  }

  get isDark(): boolean {
    return this.isDarkSubject.value;
  }

  private initTheme(): void {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      this.applyTheme(saved === 'dark');
    } else {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.applyTheme(prefersDark);
    }
  }

  toggle(): void {
    this.applyTheme(!this.isDark);
  }

  setDark(dark: boolean): void {
    this.applyTheme(dark);
  }

  private applyTheme(dark: boolean): void {
    this.isDarkSubject.next(dark);
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('ion-palette-dark', dark);
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    }
  }
}
