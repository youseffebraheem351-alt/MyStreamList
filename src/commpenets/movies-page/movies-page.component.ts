import { Component, OnInit, inject, signal } from '@angular/core';
import { TestService } from '../../servies/test.service';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FavoriteService } from '../../servies/favorite.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-movies-page',
  standalone: true,
  imports: [RouterLink, DatePipe, FormsModule],
  templateUrl: './movies-page.component.html',
  styleUrl: './movies-page.component.css'
})
export class MoviesPageComponent implements OnInit {
  private isBrowser = typeof window !== 'undefined';
  popularMovies: any[] = [];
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
    this.loadMovies();
  }

  loadGenres() {
    this._TestService.getGenres('movie').subscribe(res => {
      this.genres = res.genres;
    });
  }

  loadMovies(page: number = 1) {
    this.isLoading.set(true);
    const obs = (this.selectedGenre() || this.selectedYear()) 
      ? this._TestService.discover('movie', page, this.selectedGenre(), this.selectedYear())
      : this._TestService.getPopular(page);

    obs.subscribe({
      next: (data) => {
        this.popularMovies = data.results;
        this.totalPages.set(data.total_pages > 500 ? 500 : data.total_pages);
        this.currentPage.set(page);
        this.isLoading.set(false);
        if (this.isBrowser) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
      error: (err) => {
        console.error('Error fetching movies:', err);
        this.isLoading.set(false);
      }
    });
  }

  onFilterChange() {
    this.loadMovies(1);
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.loadMovies(this.currentPage() + 1);
    }
  }

  prevPage() {
    if (this.currentPage() > 1) {
      this.loadMovies(this.currentPage() - 1);
    }
  }

  toggleFav(event: Event, movie: any) {
    event.stopPropagation();
    if (this.favService.isFavorite(movie.id)) {
      this.favService.removeFromFavorites(movie.id);
    } else {
      this.favService.addToFavorites(movie);
    }
  }
}
