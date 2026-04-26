import { Component, OnInit, inject } from '@angular/core';
import { TestService } from '../../servies/test.service';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FavoriteService } from '../../servies/favorite.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  trendingItems: any[] = [];
  imgPrefix: string = 'https://image.tmdb.org/t/p/w500';
  

  private _TestService = inject(TestService);
  favService = inject(FavoriteService);

  ngOnInit(): void {
    this._TestService.getTrending().subscribe({
      next: (data) => {
        this.trendingItems = data.results;
        console.log('Trending Data:', data);
      },
      error: (err) => {
        console.error('Error fetching trending data:', err);
      }
    });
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
