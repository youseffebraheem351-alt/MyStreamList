import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FavoriteService } from '../../servies/favorite.service';
import { AuthService } from '../../servies/auth.service';
import { TestService } from '../../servies/test.service';
import { ThemeService } from '../../servies/theme.service';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, debounceTime, distinctUntilChanged, filter, of, switchMap } from 'rxjs';
import { NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, FormsModule, DatePipe],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {
  private isBrowser = typeof document !== 'undefined';
  favService = inject(FavoriteService);
  authService = inject(AuthService);
  themeService = inject(ThemeService);
  private testService = inject(TestService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  
  isMenuOpen = false;

  searchQuery = signal('');
  searchResults = signal<any[]>([]);
  showResults = signal(false);
  imgPrefix = 'https://image.tmdb.org/t/p/w92';
  private search$ = new Subject<string>();

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.setMenuOpen(false);
        this.showResults.set(false);
      });

    this.search$
      .pipe(
        debounceTime(250),
        distinctUntilChanged(),
        switchMap((q) => {
          const query = q.trim();
          if (!query) return of(null);
          return this.testService.searchMulti(query).pipe(catchError(() => of(null)));
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res: any) => {
        if (!res) {
          this.searchResults.set([]);
          this.showResults.set(false);
          return;
        }
        this.searchResults.set(res.results.filter((i: any) => i.media_type !== 'person').slice(0, 5));
        this.showResults.set(true);
      });
  }

  setMenuOpen(open: boolean) {
    this.isMenuOpen = open;
    if (this.isBrowser) {
      document.body.style.overflow = open ? 'hidden' : '';
    }
  }

  toggleMenu() {
    this.setMenuOpen(!this.isMenuOpen);
  }

  onSearch() {
    this.search$.next(this.searchQuery());
  }

  goToDetails(item: any) {
    const type = item.media_type || (item.title ? 'movie' : 'tv');
    this.router.navigate(['/DetailsPage', type, item.id]);
    this.showResults.set(false);
    this.searchQuery.set('');
    this.setMenuOpen(false);
  }
}