import { Component, OnInit, inject, signal } from '@angular/core';
import { TestService } from '../../servies/test.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FavoriteService } from '../../servies/favorite.service';
import { ToastService } from '../../servies/toast.service';
import { ThemeService } from '../../servies/theme.service';

@Component({
  selector: 'app-details-page',
  standalone: true,
  imports: [DatePipe, CurrencyPipe],
  templateUrl: './details-page.component.html',
  styleUrl: './details-page.component.css'
})
export class DetailsPageComponent implements OnInit {
  private isBrowser = typeof window !== 'undefined';
  movieDetails: any = null;
  imgPrefix: string = 'https://image.tmdb.org/t/p/original';
  posterPrefix: string = 'https://image.tmdb.org/t/p/w500';
  
  trailerUrl = signal<SafeResourceUrl | null>(null);
  showTrailer = signal(false);
  
  currentServer = signal(1);
  mediaId = signal<number | null>(null);
  imdbId = signal<string | null>(null);
  mediaType = signal<'movie' | 'tv'>('movie');

  private _TestService = inject(TestService);
  private _ActivatedRoute = inject(ActivatedRoute);
  private _Router = inject(Router);
  private _sanitizer = inject(DomSanitizer);
  private toast = inject(ToastService);
  favService = inject(FavoriteService);
  themeService = inject(ThemeService);

  ngOnInit(): void {
    const id = this._ActivatedRoute.snapshot.params['id'];
    const type = this._ActivatedRoute.snapshot.params['type'];
    
    if (id && type) {
      this.mediaId.set(id);
      this.mediaType.set(type);
      this.loadDetails(id, type);
    }
  }

  loadDetails(id: number, type: 'movie' | 'tv') {
    if (type === 'movie') {
      this._TestService.getMovieDetails(id).subscribe({
        next: (data) => {
          if (data?.adult === true) {
            this.toast.show('This content is not available.', 'error');
            this._Router.navigate(['/Home']);
            return;
          }
          this.movieDetails = data;
          this.imdbId.set(data.imdb_id);
          this.updatePlayerUrl();
        }
      });
    } else {
      this._TestService.getTVDetails(id).subscribe({
        next: (data) => {
          if (data?.adult === true) {
            this.toast.show('This content is not available.', 'error');
            this._Router.navigate(['/Home']);
            return;
          }
          this.movieDetails = data;
          // For TV shows, we might need another call for IMDB ID if server 4 is needed
          this.updatePlayerUrl();
        }
      });
    }
  }

  updatePlayerUrl() {
    const id = this.mediaId();
    const imdb = this.imdbId();
    const type = this.mediaType();
    const server = this.currentServer();
    
    let url = '';
    switch(server) {
      case 1: url = `https://vidsrc.to/embed/${type}/${id}`; break;
      case 2: url = `https://vidsrc.me/embed/${type}?tmdb=${id}`; break;
      case 3: url = `https://vidsrc.cc/v2/embed/${type}/${id}`; break;
      case 4: url = imdb ? `https://2embed.cc/embed/${imdb}` : `https://2embed.cc/embed/${id}`; break;
      case 5: url = `https://vidsrc.xyz/embed/${type}/${id}`; break;
      case 6: url = `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1`; break;
      case 7: url = `https://embed.su/embed/${type}/${id}`; break;
      case 8: url = `https://autoembed.to/${type}/tmdb/${id}`; break;
      case 9: url = `https://vidjoy.pro/embed/${type}/${id}`; break;
      default: url = `https://vidsrc.to/embed/${type}/${id}`;
    }
    
    this.trailerUrl.set(this._sanitizer.bypassSecurityTrustResourceUrl(url));
  }

  switchServer(serverNum: number) {
    this.currentServer.set(serverNum);
    this.updatePlayerUrl();
    this.toast.show(`Switched to Server ${serverNum}`, 'info');
  }

  watchNow() {
    this.showTrailer.set(true);
    if (this.isBrowser) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  toggleFav() {
    if (this.favService.isFavorite(this.movieDetails.id)) {
      this.favService.removeFromFavorites(this.movieDetails.id);
    } else {
      this.favService.addToFavorites(this.movieDetails);
    }
  }
}
