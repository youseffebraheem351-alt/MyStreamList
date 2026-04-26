import { Component, inject, signal, OnInit } from '@angular/core';
import { TestService } from '../../servies/test.service';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FavoriteService } from '../../servies/favorite.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-page',
  standalone: true,
  imports: [RouterLink, DatePipe, FormsModule],
  templateUrl: './search-page.component.html',
  styleUrl: './search-page.component.css'
})
export class SearchPageComponent implements OnInit {
  searchQuery = '';
  searchResults = signal<any[]>([]);
  isSearching = signal(false);
  imgPrefix: string = 'https://image.tmdb.org/t/p/w500';

  private _TestService = inject(TestService);
  private route = inject(ActivatedRoute);
  favService = inject(FavoriteService);

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['q']) {
        this.searchQuery = params['q'];
        this.search();
      }
    });
  }

  search() {
    if (this.searchQuery.trim().length > 0) {
      this.isSearching.set(true);
      this._TestService.searchMulti(this.searchQuery).subscribe({
        next: (data) => {
          this.searchResults.set(data.results.filter((i: any) => i.media_type !== 'person'));
          this.isSearching.set(false);
        },
        error: () => this.isSearching.set(false)
      });
    } else {
      this.searchResults.set([]);
    }
  }

  toggleFav(event: Event, item: any) {
    event.stopPropagation();
    if (this.favService.isFavorite(item.id)) {
      this.favService.removeFromFavorites(item.id);
    } else {
      this.favService.addToFavorites(item);
    }
  }
}
