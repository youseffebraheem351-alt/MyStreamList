import { Component, OnInit, inject, signal } from '@angular/core';
import { TestService } from '../../servies/test.service';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FavoriteService } from '../../servies/favorite.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-tvshows-page',
  standalone: true,
  imports: [RouterLink, DatePipe, FormsModule],
  templateUrl: './tvshows-page.component.html',
  styleUrl: './tvshows-page.component.css'
})
export class TVShowsPageComponent implements OnInit {
  private isBrowser = typeof window !== 'undefined';
  tvShows: any[] = [];
  genres: any[] = [];
  selectedGenre = signal('');
  selectedYear = signal('');
  imgPrefix: string = 'https://image.tmdb.org/t/p/w500';
  
  currentPage = signal(1);
  totalPages = signal(1);
  isLoading = signal(true);

  private _TestService = inject(TestService);
  favService = inject(FavoriteService);

  ngOnInit(): void {
    this.loadGenres();
    this.loadTVShows();
  }

  loadGenres() {
    this._TestService.getGenres('tv').subscribe(res => {
      this.genres = res.genres;
    });
  }

  loadTVShows(page: number = 1) {
    this.isLoading.set(true);
    const obs = (this.selectedGenre() || this.selectedYear()) 
      ? this._TestService.discover('tv', page, this.selectedGenre(), this.selectedYear())
      : this._TestService.getTVShows(page);

    obs.subscribe({
      next: (data) => {
        this.tvShows = data.results;
        this.totalPages.set(data.total_pages > 500 ? 500 : data.total_pages);
        this.currentPage.set(page);
        this.isLoading.set(false);
        if (this.isBrowser) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
      error: (err) => {
        console.error('Error fetching TV shows:', err);
        this.isLoading.set(false);
      }
    });
  }

  onFilterChange() {
    this.loadTVShows(1);
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.loadTVShows(this.currentPage() + 1);
    }
  }

  prevPage() {
    if (this.currentPage() > 1) {
      this.loadTVShows(this.currentPage() - 1);
    }
  }

  toggleFav(event: Event, tv: any) {
    event.stopPropagation();
    if (this.favService.isFavorite(tv.id)) {
      this.favService.removeFromFavorites(tv.id);
    } else {
      this.favService.addToFavorites(tv);
    }
  }
}
