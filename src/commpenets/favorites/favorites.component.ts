import { Component, inject } from '@angular/core';
import { FavoriteService } from '../../servies/favorite.service';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.css'
})
export class FavoritesComponent {
  favService = inject(FavoriteService);
  imgPrefix: string = 'https://image.tmdb.org/t/p/w500';

  remove(id: number) {
    this.favService.removeFromFavorites(id);
  }
}
