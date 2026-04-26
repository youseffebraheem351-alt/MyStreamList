import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ToastService } from './toast.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isBrowser = typeof window !== 'undefined';
  private toast = inject(ToastService);
  
  // Signal to track if user is logged in
  currentUser = signal<any>(null);
  isLoggedIn = computed(() => !!this.currentUser());

  constructor(private router: Router) {
    if (this.isBrowser) {
      const savedUser = localStorage.getItem('loggedUser');
      const registeredUser = localStorage.getItem('registeredUser');

      if (savedUser && registeredUser) {
        try {
          const logged = JSON.parse(savedUser);
          const registered = JSON.parse(registeredUser);
          const ok =
            logged?.email &&
            registered?.email &&
            logged.email === registered.email &&
            logged.password === registered.password;
          if (ok) this.currentUser.set(logged);
          else localStorage.removeItem('loggedUser');
        } catch {
          localStorage.removeItem('loggedUser');
        }
      } else if (savedUser && !registeredUser) {
        // Prevent stale sessions from bypassing auth when no registered account exists
        localStorage.removeItem('loggedUser');
      }
    }
  }

  register(userData: any) {
    if (this.isBrowser) {
      localStorage.setItem('registeredUser', JSON.stringify(userData));
      this.toast.show('Account created successfully!', 'success');
      return true;
    }
    return false;
  }

  login(credentials: any) {
    if (this.isBrowser) {
      const registeredUser = localStorage.getItem('registeredUser');
      if (registeredUser) {
        const user = JSON.parse(registeredUser);
        if (user.email === credentials.email && user.password === credentials.password) {
          localStorage.setItem('loggedUser', JSON.stringify(user));
          this.currentUser.set(user);
          this.toast.show(`Welcome back, ${user.email.split('@')[0]}!`, 'success');
          return true;
        }
      }
    }
    this.toast.show('Invalid credentials. Please try again.', 'error');
    return false;
  }

  logout() {
    if (this.isBrowser) {
      localStorage.removeItem('loggedUser');
      this.currentUser.set(null);
      this.toast.show('Logged out successfully', 'info');
      this.router.navigate(['/Login']);
    }
  }
}
