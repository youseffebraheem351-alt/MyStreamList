import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private isBrowser = typeof window !== 'undefined';
  
  // Signal to track theme state: true for dark, false for light
  darkMode = signal<boolean>(true);

  constructor() {
    if (this.isBrowser) {
      const savedTheme = localStorage.getItem('theme');
      // Default to dark if no preference is saved
      this.darkMode.set(savedTheme !== 'light');
      
      // Effect to apply the theme class to <html> and save to localStorage
      effect(() => {
        const isDark = this.darkMode();
        if (isDark) {
          document.documentElement.classList.add('dark');
          localStorage.setItem('theme', 'dark');
        } else {
          document.documentElement.classList.remove('dark');
          localStorage.setItem('theme', 'light');
        }
      });
    }
  }

  toggleTheme() {
    this.darkMode.update(dark => !dark);
  }
}
